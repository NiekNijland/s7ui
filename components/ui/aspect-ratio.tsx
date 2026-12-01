"use client"

import { AspectRatio as AspectRatioPrimitive } from "radix-ui"
import * as React from "react"

/*
 * Keeps its content at a fixed width-to-height ratio (Radix AspectRatio),
 * with shadcn/ui's API. It draws nothing itself: frame the content, e.g.
 * with `border border-ink` or `s7-frame`, and fill it with a dithered
 * image or a 50% checker while it loads.
 *
 *   <AspectRatio ratio={4 / 3} className="s7-checker">…</AspectRatio>
 */
function AspectRatio({ ...props }: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />
}

export { AspectRatio }
