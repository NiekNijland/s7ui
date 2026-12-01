"use client"

import { Dialog as SheetPrimitive } from "radix-ui"
import * as React from "react"

import { TitleBarBox } from "@/components/ui/title-bar-box"
import { cn } from "@/lib/utils"

/*
 * A sheet is a window that slides in from an edge of the screen: a 1px
 * frame on its inner side(s), a striped title bar with a close box, and
 * the page behind dimmed with a sparse dither (no gray fill). It slides
 * in a few hard steps, like a zoom-rect animation, and not at all under
 * prefers-reduced-motion.
 *
 * `title` puts the title in the title bar (it becomes the dialog's
 * accessible name); otherwise use SheetHeader + SheetTitle in the body.
 * Radix traps focus, closes on Esc and outside clicks, and restores focus.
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
        "fixed inset-0 z-50 bg-transparent [background-image:var(--s7-pattern-light)] [background-size:8px_8px] [image-rendering:pixelated]",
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
          "fixed z-50 flex flex-col bg-paper text-ink outline-hidden",
          "data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:border-ink data-[side=right]:sm:max-w-sm",
          "data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:border-ink data-[side=left]:shadow-[1px_0_0_var(--s7-black,#000)] data-[side=left]:sm:max-w-sm",
          "data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-[80dvh] data-[side=top]:border-b data-[side=top]:border-ink data-[side=top]:shadow-[0_1px_0_var(--s7-black,#000)]",
          "data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-[80dvh] data-[side=bottom]:border-t data-[side=bottom]:border-ink",
          // The stepped slide from (and back to) the edge.
          "data-[side=left]:[--s7-sheet-offset:translateX(-100%)] data-[side=right]:[--s7-sheet-offset:translateX(100%)]",
          "data-[side=bottom]:[--s7-sheet-offset:translateY(100%)] data-[side=top]:[--s7-sheet-offset:translateY(-100%)]",
          "data-[state=closed]:animate-[s7-sheet-out_160ms_steps(4,start)_forwards] data-[state=open]:animate-[s7-sheet-in_200ms_steps(5,end)]",
          "motion-reduce:animate-none motion-reduce:data-[state=closed]:animate-none motion-reduce:data-[state=open]:animate-none",
          className,
        )}
        {...props}
      >
        <div
          data-slot="sheet-titlebar"
          className="relative flex h-[19px] shrink-0 items-center justify-center border-b border-ink select-none"
        >
          <div aria-hidden="true" className="absolute inset-x-[2px] top-[3px] h-[11px] s7-stripes" />
          {showCloseButton && (
            <SheetPrimitive.Close asChild>
              <TitleBarBox data-slot="sheet-close" label={closeLabel} side="left" />
            </SheetPrimitive.Close>
          )}
          {title != null && (
            <SheetPrimitive.Title className="relative m-0 max-w-[calc(100%-64px)] truncate bg-paper px-1.5 font-chrome type-chrome leading-[18px]">
              {title}
            </SheetPrimitive.Title>
          )}
        </div>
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
