"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"

import { TitleBar } from "@/components/ui/title-bar-box"
import { cn } from "@/lib/utils"

/*
 * A drawer is a window pulled up from the bottom edge. Its top is a
 * striped title bar (title bars move windows, and this one is where you
 * drag), with a grip in the middle: a short strip of the 1px checker in
 * a 1px frame. The page behind is dimmed with a sparse dither. vaul's
 * slide runs in hard steps and is off under prefers-reduced-motion;
 * dragging still follows the pointer.
 *
 * Other directions work too (`direction` on Drawer); the grip is drawn
 * on top and bottom drawers, which are the ones you drag vertically.
 * vaul (on Radix Dialog) traps focus and closes on Esc.
 */

/* vaul leaves focus on the trigger unless autoFocus is set; a modal drawer must take it (and trap it). */
function Drawer(props: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" autoFocus {...props} />
}

function DrawerTrigger(props: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal(props: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose(props: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "fixed inset-x-0 top-(--s7-sheet-top,0px) bottom-0 z-50 bg-transparent [background-image:var(--s7-pattern-light)] [background-size:8px_8px] [image-rendering:pixelated]",
        // A dither cannot fade; it appears and goes at once.
        "[animation-name:none]!",
        "forced-colors:[background-image:none]",
        className,
      )}
      {...props}
    />
  )
}

function DrawerContent({ className, children, ...props }: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content fixed z-50 flex h-auto flex-col bg-paper text-ink focus-visible:outline-hidden",
          // vaul's slide, in five hard steps; none under reduced motion.
          "[animation-duration:240ms]! [animation-timing-function:steps(5,end)]! motion-reduce:[animation-name:none]!",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80dvh] data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=bottom]:border-ink",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80dvh] data-[vaul-drawer-direction=top]:border-b data-[vaul-drawer-direction=top]:border-ink",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:border-ink data-[vaul-drawer-direction=left]:sm:max-w-sm",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:border-ink data-[vaul-drawer-direction=right]:sm:max-w-sm",
          className,
        )}
        {...props}
      >
        <TitleBar
          data-slot="drawer-titlebar"
          aria-hidden="true"
          className="group-data-[vaul-drawer-direction=top]/drawer-content:order-last group-data-[vaul-drawer-direction=top]/drawer-content:border-t group-data-[vaul-drawer-direction=top]/drawer-content:border-b-0"
        >
          {/* 7px grip, 5px from the top of the 18px bar: whole pixels, not centred at 5.5. */}
          <div
            data-slot="drawer-grip"
            className="relative mt-[5px] hidden self-start bg-(--s7-titlebar-face) px-2 group-data-[vaul-drawer-direction=bottom]/drawer-content:block group-data-[vaul-drawer-direction=top]/drawer-content:block"
          >
            <div className="h-[7px] w-12 border border-ink s7-checker bg-paper" />
          </div>
        </TitleBar>
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-1.5 p-4",
        "group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:text-left",
        className,
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-3 p-4 sm:flex-row sm:justify-end sm:gap-4", className)}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("m-0 font-chrome type-chrome text-ink", className)}
      {...props}
    />
  )
}

function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("m-0 font-text type-ui text-ink", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
