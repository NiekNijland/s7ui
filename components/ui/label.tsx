"use client"

import { Label as LabelPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Control label in the chrome face. Disabled controls gray their label:
 * a label that follows the control (`peer`), wraps it, or sits in a
 * disabled group (data-disabled="true") turns gray-mid.
 */
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex cursor-default items-center gap-2 font-chrome type-chrome text-ink select-none",
        "peer-disabled:text-gray-mid has-disabled:text-gray-mid",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:text-gray-mid",
        className,
      )}
      {...props}
    />
  )
}

export { Label }
