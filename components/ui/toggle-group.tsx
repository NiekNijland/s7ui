"use client"

import { type VariantProps } from "class-variance-authority"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"
import * as React from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { toggleVariants } from "@/components/ui/toggle"
import { cn } from "@/lib/utils"

/*
 * A row (or column) of toggles. With the default `spacing={0}` the
 * buttons are joined into one strip: neighbours share their 1px border
 * and only the outer corners are rounded, like the segmented tool strips
 * of period paint programs. A larger `spacing` (in Tailwind spacing
 * units) sets them apart.
 *
 * type="single" items are radios (aria-checked) and type="multiple" items
 * are toggles (aria-pressed); the "on" items stay inverted, and turn
 * Highlight in forced colors either way.
 */

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & {
  spacing?: number
  orientation?: "horizontal" | "vertical"
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: "default",
  variant: "default",
  spacing: 0,
  orientation: "horizontal",
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 0,
  orientation = "horizontal",
  children,
  style,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & ToggleGroupContextValue) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      orientation={orientation}
      style={{ "--gap": spacing, ...style } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))]",
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        // A joined strip of square tools carries one shadow for the whole strip.
        "data-[spacing=0]:data-[variant=outline]:shadow-s7",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing, orientation }}>
        {children}
        <PixelSnap />
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)
  const joined = context.spacing === 0

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        toggleVariants({ variant: context.variant || variant, size: context.size || size }),
        "focus-visible:z-10",
        "forced-colors:data-[state=on]:bg-[Highlight] forced-colors:data-[state=on]:text-[HighlightText] forced-colors:data-[state=on]:forced-color-adjust-none",
        joined && "shadow-none",
        joined &&
          (context.orientation === "vertical"
            ? "not-first:-mt-px not-first:rounded-t-none not-last:rounded-b-none"
            : "not-first:-ml-px not-first:rounded-l-none not-last:rounded-r-none"),
        className,
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
