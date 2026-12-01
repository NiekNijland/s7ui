"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Progress as ProgressPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * System 7 progress bar: a 1px black frame around a white well that fills
 * from the left, in dark gray (or Mac blue). No easing: the bar jumps, as
 * it did. `indeterminate` draws a "barber pole" of 1-pixel-stepped
 * diagonal stripes that crawls one pixel per frame; it stands still when
 * the user prefers reduced motion.
 */

const STRIPES = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' shape-rendering='crispEdges'%3E%3Cpath d='M0 0h4v1h-4zM1 1h4v1h-4zM2 2h4v1h-4zM3 3h4v1h-4zM4 4h4v1h-4zM0 5h1v1h-1zM5 5h3v1h-3zM0 6h2v1h-2zM6 6h2v1h-2zM0 7h3v1h-3zM7 7h1v1h-1z'/%3E%3C/svg%3E")`

const BARBER_POLE_CSS = `@keyframes s7-barber-pole{from{mask-position:0 0}to{mask-position:8px 0}}`

// Forced colours drop background fills: draw the fill in CanvasText there.
const indicatorVariants = cva("h-full forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none", {
  variants: {
    variant: {
      default: "bg-(--s7-progress-fill)",
      blue: "bg-sys-blue",
    },
  },
  defaultVariants: { variant: "default" },
})

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> &
  VariantProps<typeof indicatorVariants> & {
    /** Unknown duration: draw the animated barber pole instead of a fill. */
    indeterminate?: boolean
  }

function Progress({ className, value, max = 100, variant, indeterminate = false, ...props }: ProgressProps) {
  const percent = Math.max(0, Math.min(100, ((value ?? 0) / max) * 100))

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={indeterminate ? null : value}
      max={max}
      className={cn("relative h-3 w-full overflow-hidden border border-ink bg-paper", className)}
      {...props}
    >
      {indeterminate && (
        <style href="s7ui-progress-barber-pole" precedence="default">
          {BARBER_POLE_CSS}
        </style>
      )}
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          indicatorVariants({ variant }),
          indeterminate &&
            "w-full animate-[s7-barber-pole_0.8s_steps(8)_infinite] mask-size-[8px_8px] mask-repeat motion-reduce:animate-none",
        )}
        style={indeterminate ? { maskImage: STRIPES } : { width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress, type ProgressProps }
