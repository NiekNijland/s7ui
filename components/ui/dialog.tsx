"use client"

import { Dialog as DialogPrimitive } from "radix-ui"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { TitleBar, TitleBarBox, titleBarTitleBwClass } from "@/components/ui/title-bar-box"
import { isEditableTarget, rememberOpener, returnToOpener } from "@/lib/keyboard"
import { cn } from "@/lib/utils"

/*
 * System 7 dialogs.
 *
 * - "modal" (default): the modal frame (1px black, 1px white, 2px black)
 *   with no shadow and no title bar.
 * - "movable": a movable modal dialog: a window frame with a striped
 *   title bar (no close box unless you ask for one). Drag the title bar
 *   to move it (Esc while dragging puts it back), or press Alt+Arrow keys.
 *
 * Both sit a third of the way down the screen (the space above is half
 * the space below). The overlay is transparent, as System 7 did not dim
 * the screen, but Radix still traps focus, blocks the page and closes on
 * Esc.
 */

function Dialog(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(props: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn("fixed inset-0 z-50 bg-transparent", className)}
      {...props}
    />
  )
}

/** The close box: the window's TitleBarBox, wired to close the dialog. */
function CloseBox({ label, className }: { label: string; className?: string }) {
  return (
    <DialogPrimitive.Close {...{ asChild: true }}>
      <TitleBarBox data-slot="dialog-close" label={label} side="left" className={className} />
    </DialogPrimitive.Close>
  )
}

type Offset = { x: number; y: number }

type Drag = {
  pointerId: number
  target: HTMLElement
  x: number
  y: number
  start: Offset
  bounds: DOMRect
  menubar: number
}

const KEYBOARD_STEP = 8

function menubarHeight() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--s7-menubar-height")) || 0
}

/** Keeps 64px of the frame and the whole title bar on screen, below the menu bar. */
function clampDelta(bounds: DOMRect, menubar: number, dx: number, dy: number): Offset {
  return {
    x: Math.max(64 - bounds.right, Math.min(window.innerWidth - 64 - bounds.left, dx)),
    y: Math.max(menubar - bounds.top, Math.min(window.innerHeight - 19 - bounds.top, dy)),
  }
}

/**
 * Moving a movable dialog: drag the title bar; Esc while dragging puts it
 * back. Keyboard alternative: Alt+Arrow keys move it 8px at a time (except
 * inside text fields, where those keys move the insertion point).
 */
function useMovable() {
  const [offset, setOffset] = React.useState<Offset>({ x: 0, y: 0 })
  const drag = React.useRef<Drag | null>(null)

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button, a")) return
    const frame = event.currentTarget.closest<HTMLElement>("[data-slot=dialog-content]")
    if (!frame) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      target: event.currentTarget,
      x: event.clientX,
      y: event.clientY,
      start: offset,
      bounds: frame.getBoundingClientRect(),
      menubar: menubarHeight(),
    }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current
    if (!current || event.pointerId !== current.pointerId) return
    const delta = clampDelta(current.bounds, current.menubar, event.clientX - current.x, event.clientY - current.y)
    setOffset({ x: Math.round(current.start.x + delta.x), y: Math.round(current.start.y + delta.y) })
  }

  const endDrag = () => {
    const current = drag.current
    if (current?.target.hasPointerCapture(current.pointerId)) current.target.releasePointerCapture(current.pointerId)
    drag.current = null
  }

  /** Esc while dragging: put the dialog back and keep it open. Returns true if a drag was cancelled. */
  const cancelDrag = () => {
    const current = drag.current
    if (!current) return false
    setOffset(current.start)
    endDrag()
    return true
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || isEditableTarget(event.target)) return
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (!step) return
    event.preventDefault()
    const delta = clampDelta(
      event.currentTarget.getBoundingClientRect(),
      menubarHeight(),
      step[0] * KEYBOARD_STEP,
      step[1] * KEYBOARD_STEP,
    )
    setOffset((previous) => ({ x: previous.x + delta.x, y: previous.y + delta.y }))
  }

  return {
    offset,
    cancelDrag,
    onKeyDown,
    titleBarHandlers: { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag },
  }
}

type DialogContentProps = Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "title"> & {
  variant?: "modal" | "movable"
  /** Title bar text of a movable dialog; it becomes the dialog's title. */
  title?: React.ReactNode
  /**
   * Draw a close box. System 7 dialogs had none (Esc and the buttons close
   * them), so it is off by default.
   */
  showCloseButton?: boolean
  /** Accessible name of the close box. */
  closeLabel?: string
}

function DialogContent({
  className,
  children,
  variant = "modal",
  title,
  showCloseButton = false,
  closeLabel = "Close",
  style,
  onEscapeKeyDown,
  onKeyDown,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: DialogContentProps) {
  const { offset, cancelDrag, onKeyDown: onMoveKeyDown, titleBarHandlers } = useMovable()
  const opener = React.useRef<HTMLElement | null>(null)
  const movable = variant === "movable"

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-variant={variant}
        className={cn(
          "fixed top-[round(down,33.333dvh,1px)] left-[round(down,50%,1px)] z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md translate-x-[round(down,-50%,1px)] translate-y-[round(down,-33.333%,1px)] flex-col text-ink focus-visible:outline-hidden",
          movable ? "s7-frame" : "s7-modal-frame",
          className,
        )}
        style={{ transform: offset.x || offset.y ? `translate(${offset.x}px, ${offset.y}px)` : undefined, ...style }}
        onEscapeKeyDown={(event) => {
          if (cancelDrag()) {
            event.preventDefault()
            return
          }
          onEscapeKeyDown?.(event)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (movable && !event.defaultPrevented) onMoveKeyDown(event)
        }}
        onOpenAutoFocus={(event) => {
          rememberOpener(opener)
          onOpenAutoFocus?.(event)
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event)
          returnToOpener(opener, event)
        }}
        {...props}
      >
        {movable && (
          // Movable modal dialogs keep the 1-bit title bar in both appearances.
          <TitleBar data-slot="dialog-titlebar" appearance="bw" {...titleBarHandlers} className="touch-none">
            {showCloseButton && <CloseBox label={closeLabel} />}
            {title != null && (
              <DialogPrimitive.Title className={cn(titleBarTitleBwClass, "px-2")}>
                {title}
                <PixelSnap />
              </DialogPrimitive.Title>
            )}
          </TitleBar>
        )}
        <div
          data-slot="dialog-body"
          className={cn(
            "relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4",
            !movable && "border-2 border-ink",
          )}
        >
          {!movable && showCloseButton && <CloseBox label={closeLabel} className="top-2" />}
          {children}
        </div>
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-2", className)} {...props} />
}

function DialogFooter({
  className,
  showCloseButton = false,
  closeLabel = "Close",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
  /** Text of the close button. */
  closeLabel?: React.ReactNode
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-wrap items-center justify-end gap-4 pt-1", className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close {...{ asChild: true }}>
          <Button variant="default">{closeLabel}</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title data-slot="dialog-title" className={cn("font-chrome type-chrome", className)} {...props} />
  )
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("font-chrome type-chrome text-ink", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
}
