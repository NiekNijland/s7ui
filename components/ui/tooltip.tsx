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

/*
 * The tail: a long Balloon Help wedge, drawn pointing down. Its top row
 * covers the balloon's frame and its second row the balloon's shadow, and
 * `s` continues that 1px shadow down the slanted edge. The shadow only
 * makes sense below the balloon, so a balloon on another side hides it
 * with --s7-balloon-tail-shadow: transparent.
 */
const TAIL = [
  "#oooooooo#..",
  "#ooooooo#s..",
  "#ooooooo#s..",
  "#oooooo#s...",
  "#oooooo#s...",
  "#ooooo#s....",
  "#ooooo#s....",
  "#oooo#s.....",
  "#oooo#s.....",
  "#ooo#s......",
  "#ooo#s......",
  "#oo#s.......",
  "#oo#s.......",
  "#o#s........",
  "##s.........",
  "#s..........",
]

const TAIL_PALETTE = { s: "var(--s7-balloon-tail-shadow, var(--s7-black, #000))" }

const BALLOON_TAIL = { width: 12, height: 16 } as const

/** Hides the tail's shadow when the balloon is not above its target. */
const tailShadowBySide =
  "data-[side=bottom]:[--s7-balloon-tail-shadow:transparent] data-[side=left]:[--s7-balloon-tail-shadow:transparent] data-[side=right]:[--s7-balloon-tail-shadow:transparent]"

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
      width={BALLOON_TAIL.width}
      height={BALLOON_TAIL.height}
      viewBox={`0 0 ${BALLOON_TAIL.width} ${BALLOON_TAIL.height}`}
      className={cn("shrink-0", className)}
    >
      <Bitmap rows={TAIL} palette={TAIL_PALETTE} />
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
  sideOffset = BALLOON_TAIL.height,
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
        className={cn(balloonClass, tailShadowBySide, className)}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow {...{ asChild: true }} width={BALLOON_TAIL.width} height={BALLOON_TAIL.height}>
          <BalloonTail />
        </TooltipPrimitive.Arrow>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { BALLOON_TAIL, BalloonTail, tailShadowBySide, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
