"use client"

import { Dialog as SheetPrimitive } from "radix-ui"
import * as React from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { TitleBar, TitleBarBox, titleBarTitleClass } from "@/components/ui/title-bar-box"
import { cn } from "@/lib/utils"

/*
 * A sheet is a window that slides in from an edge of the screen: a 1px
 * frame on its inner side(s), a striped title bar with a close box (it
 * follows the colour appearance, like a window's), and
 * the page behind dimmed with a sparse dither (no gray fill). It slides
 * in a few hard steps, like a zoom-rect animation, and not at all under
 * prefers-reduced-motion.
 *
 * `title` puts the title in the title bar (it becomes the dialog's
 * accessible name); otherwise use SheetHeader + SheetTitle in the body.
 * Radix traps focus, closes on Esc and outside clicks, and restores focus.
 *
 * Nothing covers the menu bar: set `--s7-sheet-top` (e.g. to
 * `calc(var(--s7-menubar-height) + 1px)`) on <html> when a fixed menu bar
 * sits at the top, and sheets and their dither start below it.
 */

/* Keyframes for the stepped slide. A React 19 <style> with href and
 * precedence is hoisted into <head> once, however many sheets there are. */
const SHEET_KEYFRAMES =
  "@keyframes s7-sheet-in{from{transform:var(--s7-sheet-offset)}}@keyframes s7-sheet-out{to{transform:var(--s7-sheet-offset)}}"

function SheetKeyframes() {
  return (
    <style href="s7ui-sheet-keyframes" precedence="default">
      {SHEET_KEYFRAMES}
    </style>
  )
}

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger(props: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose(props: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal(props: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-x-0 top-(--s7-sheet-top,0px) bottom-0 z-50 bg-transparent [background-image:var(--s7-pattern-light)] [background-size:8px_8px] [image-rendering:pixelated]",
        "forced-colors:[background-image:none]",
        className,
      )}
      {...props}
    />
  )
}

type SheetContentProps = Omit<React.ComponentProps<typeof SheetPrimitive.Content>, "title"> & {
  side?: "top" | "right" | "bottom" | "left"
  /** Draw the close box in the title bar. */
  showCloseButton?: boolean
  /** Accessible name of the close box. */
  closeLabel?: string
  /** Title bar text; it becomes the sheet's title. */
  title?: React.ReactNode
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  closeLabel = "Close",
  title,
  ...props
}: SheetContentProps) {
  return (
    <SheetPortal>
      <SheetKeyframes />
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex flex-col bg-paper text-ink focus-visible:outline-hidden",
          // Plain classes per side (as in shadcn), so a consumer's className
          // (e.g. "w-[400px] sm:max-w-[540px]") wins through tailwind-merge.
          side === "right" && "top-(--s7-sheet-top,0px) right-0 bottom-0 w-3/4 border-l border-ink sm:max-w-sm",
          side === "left" &&
            "top-(--s7-sheet-top,0px) bottom-0 left-0 w-3/4 border-r border-ink shadow-[1px_0_0_var(--s7-black,#000)] sm:max-w-sm",
          side === "top" &&
            "inset-x-0 top-(--s7-sheet-top,0px) max-h-[80dvh] border-b border-ink shadow-[0_1px_0_var(--s7-black,#000)]",
          side === "bottom" && "inset-x-0 bottom-0 max-h-[80dvh] border-t border-ink",
          // The stepped slide from (and back to) the edge.
          "data-[side=left]:[--s7-sheet-offset:translateX(-100%)] data-[side=right]:[--s7-sheet-offset:translateX(100%)]",
          "data-[side=bottom]:[--s7-sheet-offset:translateY(100%)] data-[side=top]:[--s7-sheet-offset:translateY(-100%)]",
          "data-[state=closed]:animate-[s7-sheet-out_160ms_steps(4,start)_forwards] data-[state=open]:animate-[s7-sheet-in_200ms_steps(5,end)]",
          "motion-reduce:animate-none motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none",
          className,
        )}
        {...props}
      >
        <TitleBar data-slot="sheet-titlebar">
          {showCloseButton && (
            <SheetPrimitive.Close {...{ asChild: true }}>
              <TitleBarBox data-slot="sheet-close" label={closeLabel} side="left" />
            </SheetPrimitive.Close>
          )}
          {title != null && (
            <SheetPrimitive.Title className={titleBarTitleClass}>
              {title}
              <PixelSnap />
            </SheetPrimitive.Title>
          )}
        </TitleBar>
        <div data-slot="sheet-body" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          {children}
        </div>
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 p-4 pb-0", className)} {...props} />
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-wrap items-center justify-end gap-4 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("m-0 font-chrome type-chrome text-ink", className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("m-0 font-text type-ui text-ink", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
  type SheetContentProps,
}
