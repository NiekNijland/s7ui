"use client"

import { Checkbox as CheckboxPrimitive } from "radix-ui"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { CheckXGlyph } from "@/components/ui/pixel-glyphs"
import { cn } from "@/lib/utils"

/*
 * System 7 check box: a 12×12 white box with a 1px frame. Checked shows an
 * X corner to corner; "indeterminate" (not in System 7, added for shadcn
 * parity) shows a short bar. The frame doubles while pressed, as it did.
 *
 * The drawing stays 12px; a transparent `before:` area makes the box
 * itself a `--s7-target-size` target (24px, 44px on coarse pointers). Pair it with a <Label>
 * for a larger one.
 */

const INDETERMINATE_BAR = ["########", "########"]

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox peer relative grid size-3 shrink-0 cursor-default place-items-center border border-ink bg-paper p-0 text-ink",
        "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "active:shadow-[inset_0_0_0_1px_var(--s7-black,#000)]",
        "focus-visible:outline-offset-1",
        "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid",
        "aria-invalid:border-sys-red",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="grid place-items-center">
        <CheckXGlyph className="group-data-[state=indeterminate]/checkbox:hidden" />
        <Bitmap rows={INDETERMINATE_BAR} className="hidden group-data-[state=indeterminate]/checkbox:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
