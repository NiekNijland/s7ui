import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Skeleton: a placeholder drawn as the 50% checker (the 1-bit "gray"),
 * with a lighter band that marches across it one pixel per step. Under
 * prefers-reduced-motion the band is gone and the checker stands still.
 * Same API as shadcn/ui: size and shape it with classes.
 *
 *   <Skeleton className="h-4 w-48" />
 */

const PERIOD = 320
const BAND = 40
const STEP_MS = 10

const SKELETON_CSS = `[data-slot=skeleton]::after{content:"";position:absolute;inset:0;pointer-events:none;background-color:var(--s7-white,#fff);background-image:var(--s7-pattern-light);background-size:8px 8px;image-rendering:pixelated;-webkit-mask-image:linear-gradient(90deg,transparent ${PERIOD - BAND}px,#000 ${PERIOD - BAND}px);mask-image:linear-gradient(90deg,transparent ${PERIOD - BAND}px,#000 ${PERIOD - BAND}px);-webkit-mask-size:${PERIOD}px 100%;mask-size:${PERIOD}px 100%;-webkit-mask-repeat:repeat-x;mask-repeat:repeat-x;animation:s7-skeleton-march ${(PERIOD * STEP_MS) / 1000}s steps(${PERIOD}) infinite}@keyframes s7-skeleton-march{from{-webkit-mask-position:0 0;mask-position:0 0}to{-webkit-mask-position:${PERIOD}px 0;mask-position:${PERIOD}px 0}}@media (prefers-reduced-motion:reduce){[data-slot=skeleton]::after{display:none}}`

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <>
      <style href="s7ui-skeleton" precedence="default">
        {SKELETON_CSS}
      </style>
      <div data-slot="skeleton" className={cn("relative overflow-hidden s7-checker", className)} {...props} />
    </>
  )
}

export { Skeleton }
