"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Separator as SeparatorPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * A 1px line: solid black, or the gray dotted line of System 7 menus
 * (variant="dotted"). Works in both orientations.
 */
const separatorVariants = cva(
  "shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
  {
    variants: {
      variant: {
        solid: "bg-ink",
        dotted: [
          "data-[orientation=horizontal]:s7-dotted",
          "data-[orientation=vertical]:bg-[repeating-linear-gradient(180deg,var(--s7-gray,#808080)_0_1px,transparent_1px_2px)]",
        ],
      },
    },
    defaultVariants: { variant: "solid" },
  },
)

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  variant,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & VariantProps<typeof separatorVariants>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      data-variant={variant ?? "solid"}
      decorative={decorative}
      orientation={orientation}
      className={cn(separatorVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Separator, separatorVariants }
