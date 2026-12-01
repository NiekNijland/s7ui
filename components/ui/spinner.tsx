import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * Spinner: eight dots in a ring; a solid dot runs clockwise and its tail
 * fades through two dither steps, in eight 1-bit frames (16×16, original
 * drawing). The frames sit side by side in one bitmap that steps past a
 * 16px window, so it costs no JavaScript and stays crisp. It stands still
 * under prefers-reduced-motion.
 *
 *   <Spinner />                      // 16px, "Loading" for screen readers
 *   <Spinner className="size-8" label="Connecting" />
 *
 * Like shadcn/ui's spinner it is role="status"; the label is visually
 * hidden. Size it in whole multiples of 16px to keep the pixels square.
 */

const SPINNER_CSS = "@keyframes s7-spinner{from{transform:translateX(0)}to{transform:translateX(-100%)}}"

/* Top-left corner of each 3×3 dot, clockwise from twelve o'clock. */
const DOTS: readonly (readonly [number, number])[] = [
  [6, 0],
  [10, 1],
  [11, 5],
  [10, 9],
  [6, 10],
  [2, 9],
  [1, 5],
  [2, 1],
]

/* The head, two dithered tail steps, then a single pixel. */
const SHAPES = [
  ["###", "###", "###"],
  ["#.#", ".#.", "#.#"],
  [".#.", "#.#", ".#."],
  ["...", ".#.", "..."],
]

const SIZE = 16

function drawFrame(head: number): string[] {
  const grid = Array.from({ length: SIZE }, () => Array<string>(SIZE).fill("."))
  DOTS.forEach(([x, y], index) => {
    const age = (head - index + DOTS.length) % DOTS.length
    const shape = SHAPES[Math.min(age, SHAPES.length - 1)]
    shape.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx += 1) if (row[dx] === "#") grid[y + 1 + dy][x + dx] = "#"
    })
  })
  return grid.map((row) => row.join(""))
}

/* All eight frames in one strip, left to right. */
const STRIP = (() => {
  const frames = DOTS.map((_, head) => drawFrame(head))
  return Array.from({ length: SIZE }, (_, y) => frames.map((frame) => frame[y]).join(""))
})()

type SpinnerProps = React.ComponentProps<"span"> & {
  /** Read by screen readers. */
  label?: string
}

function Spinner({ className, label = "Loading", ...props }: SpinnerProps) {
  return (
    <span
      role="status"
      data-slot="spinner"
      className={cn("relative inline-block size-4 shrink-0 overflow-hidden align-middle text-ink", className)}
      {...props}
    >
      <style href="s7ui-spinner" precedence="default">
        {SPINNER_CSS}
      </style>
      <Bitmap
        rows={STRIP}
        className="absolute top-0 left-0 h-full w-[800%] max-w-none animate-[s7-spinner_0.8s_steps(8)_infinite] motion-reduce:animate-none"
      />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export { Spinner, type SpinnerProps }
