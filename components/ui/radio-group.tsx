"use client"

import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { RadioDotGlyph } from "@/components/ui/pixel-glyphs"
import { cn } from "@/lib/utils"

/*
 * System 7 radio button: a 12px circle drawn on the pixel grid (a stepped
 * path, never border-radius) with a 6px black dot when selected. The ring
 * doubles while pressed. A transparent `before:` area makes the drawing a
 * `--s7-target-size` target (24px, 44px on coarse pointers); pair it with a <Label> for a
 * larger one.
 */

const RING = [
  "....####....",
  "..##oooo##..",
  ".#oooooooo#.",
  ".#oooooooo#.",
  "#oooooooooo#",
  "#oooooooooo#",
  "#oooooooooo#",
  "#oooooooooo#",
  ".#oooooooo#.",
  ".#oooooooo#.",
  "..##oooo##..",
  "....####....",
]

const RING_PRESSED = [
  "....####....",
  "..########..",
  ".###oooo###.",
  ".##oooooo##.",
  "##oooooooo##",
  "##oooooooo##",
  "##oooooooo##",
  "##oooooooo##",
  ".##oooooo##.",
  ".###oooo###.",
  "..########..",
  "....####....",
]

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-1", className)} {...props} />
}

function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "group/radio peer relative size-3 shrink-0 cursor-default border-0 bg-transparent p-0 text-ink",
        "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "focus-visible:outline-offset-1",
        "disabled:pointer-events-none disabled:text-gray-mid",
        "aria-invalid:text-sys-red",
        className,
      )}
      {...props}
    >
      <Bitmap rows={RING} data-glyph="" className="absolute inset-0 group-active/radio:hidden" />
      <Bitmap rows={RING_PRESSED} data-glyph="" className="absolute inset-0 hidden group-active/radio:block" />
      <RadioGroupPrimitive.Indicator data-slot="radio-group-indicator" className="absolute inset-[3px]">
        <RadioDotGlyph />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem }
