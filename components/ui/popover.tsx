"use client"

import { Popover as PopoverPrimitive } from "radix-ui"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * A popover drawn as a floating palette window: white, 1px frame, 1px
 * hard shadow, square corners, no tail. `titleBar` adds the short striped
 * bar of a palette (a tool palette's drag strip) with a tiny close box;
 * like a window's title bar it follows the colour appearance.
 * It appears and disappears at once, as windows did.
 *
 * Radix handles focus, Esc, clicking outside and collision with the
 * viewport edges.
 */

function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

/** The 7×7 close box of a palette's title bar, and its pressed state. */
const PALETTE_CLOSE = ["#######", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#######"]
const PALETTE_CLOSE_PRESSED = ["#######", "#.....#", "#.#.#.#", "#..#..#", "#.#.#.#", "#.....#", "#######"]

function PaletteCloseBox({ label }: { label: string }) {
  return (
    <PopoverPrimitive.Close
      data-slot="popover-close"
      aria-label={label}
      className={cn(
        "group/close absolute top-[1px] left-[6px] z-10 grid size-[7px] shrink-0 cursor-default place-items-center border-0 bg-paper p-0 text-ink",
        "shadow-[-1px_0_0_var(--s7-titlebar-face,#fff),1px_0_0_var(--s7-titlebar-face,#fff)]",
        "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "focus-visible:outline-1 focus-visible:outline-offset-1",
      )}
    >
      <Bitmap rows={PALETTE_CLOSE} className="group-active/close:hidden" />
      <Bitmap rows={PALETTE_CLOSE_PRESSED} className="hidden group-active/close:block" />
    </PopoverPrimitive.Close>
  )
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  titleBar = false,
  showCloseButton = true,
  closeLabel = "Close",
  children,
  onOpenAutoFocus,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & {
  /** Draw a palette's short striped title bar across the top. */
  titleBar?: boolean
  /** Put a close box in the title bar (only with `titleBar`). */
  showCloseButton?: boolean
  /** Accessible name of the close box. */
  closeLabel?: string
}) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        data-title-bar={titleBar || undefined}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 flex w-72 max-w-(--radix-popover-content-available-width) flex-col gap-2 s7-frame p-3 font-text type-ui text-ink focus-visible:outline-hidden",
          "origin-(--radix-popover-content-transform-origin)",
          titleBar && "gap-0 p-0",
          className,
        )}
        onOpenAutoFocus={(event) => {
          onOpenAutoFocus?.(event)
          if (event.defaultPrevented || !titleBar) return
          // The close box comes first in the DOM: focus the content's first control instead of it.
          const first = (event.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>(
            '[data-slot="popover-body"] :is(input, select, textarea, button, a[href], [tabindex]):not([tabindex="-1"]):not(:disabled)',
          )
          if (first) {
            event.preventDefault()
            first.focus()
          }
        }}
        {...props}
      >
        {titleBar ? (
          <>
            <div
              data-slot="popover-title-bar"
              className="relative h-[10px] shrink-0 border-b border-ink s7-titlebar select-none"
            >
              <div aria-hidden="true" className="absolute inset-x-[1px] top-[1px] h-[7px] s7-titlebar-stripes" />
              {showCloseButton && <PaletteCloseBox label={closeLabel} />}
            </div>
            <div data-slot="popover-body" className="flex flex-col gap-2 p-3">
              {children}
            </div>
          </>
        ) : (
          children
        )}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverClose(props: React.ComponentProps<typeof PopoverPrimitive.Close>) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 data-slot="popover-title" className={cn("m-0 font-chrome type-chrome text-ink", className)} {...props} />
}

function PopoverDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="popover-description" className={cn("m-0 font-text type-ui text-ink", className)} {...props} />
}

export {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
