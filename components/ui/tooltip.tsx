"use client"

import { Tooltip as TooltipPrimitive } from "radix-ui"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * A small Balloon Help-style tooltip: white, 1px frame, 1px shadow,
 * rounded corners, the text face and a pixel tail pointing at the
 * trigger. Radix keeps it hoverable, open while hovered or focused, and
 * closes it on Esc. It renders no text of its own.
 */

/** The tail, drawn pointing down; its top row covers the balloon's frame. */
const TAIL = ["#oooooo#", "#ooooo#.", "#oooo#..", "#ooo#...", "#oo#....", "#o#.....", "##......", "#......."]

const TAIL_SIZE = 8

/**
 * The balloon's tail. Radix's arrow hands its own viewBox and size to its
 * child; they are overridden here so the bitmap keeps its pixel grid.
 */
function BalloonTail({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="balloon-tail"
      aria-hidden="true"
      {...props}
      width={TAIL_SIZE}
      height={TAIL_SIZE}
      viewBox={`0 0 ${TAIL_SIZE} ${TAIL_SIZE}`}
      className={cn("shrink-0", className)}
    >
      <Bitmap rows={TAIL} />
    </svg>
  )
}

const balloonClass =
  "relative z-50 w-fit max-w-64 rounded-[8px] border border-ink bg-paper px-2.5 py-1 text-ink font-text type-ui shadow-s7"

function TooltipProvider({ delayDuration = 0, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />
}

function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipProvider>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipProvider>
  )
}

function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = TAIL_SIZE,
  arrowPadding = 10,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        arrowPadding={arrowPadding}
        className={cn(balloonClass, className)}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow asChild width={TAIL_SIZE} height={TAIL_SIZE}>
          <BalloonTail />
        </TooltipPrimitive.Arrow>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { BalloonTail, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
