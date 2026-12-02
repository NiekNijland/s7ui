"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Slot, Toggle as TogglePrimitive } from "radix-ui"
import * as React from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * A two-state button. It looks like a push button (1px frame, rounded
 * corners, the chrome face) and stays inverted while it is on, the way a
 * tool in a palette stays dark. It also inverts while pressed; there is
 * no hover state.
 *
 * - variant "default": the rounded push button.
 * - variant "outline": a square-cornered tool with a 1px shadow.
 *
 * Radix sets aria-pressed, which globals.css maps to Highlight in forced
 * colors. Heights follow `--s7-control-height`; a transparent `before:`
 * area keeps the target at least `--s7-target-size`.
 */
const toggleVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-default items-center justify-center gap-1.5 whitespace-nowrap select-none",
    "border border-ink bg-paper font-chrome type-chrome text-ink",
    "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-(--s7-target-size) before:min-w-(--s7-target-size) before:-translate-1/2 before:content-['']",
    "active:bg-ink active:text-paper data-[state=on]:bg-ink data-[state=on]:text-paper",
    "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
    "data-[state=on]:focus-visible:shadow-[inset_0_0_0_1px_var(--s7-white,#fff)]",
    "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid data-[state=on]:disabled:bg-gray-mid data-[state=on]:disabled:text-paper",
    "aria-invalid:border-sys-red",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "rounded-(--s7-radius-button)",
        outline: "rounded-none shadow-s7 active:shadow-none data-[state=on]:shadow-none",
      },
      size: {
        default: "h-(--s7-control-height) min-w-(--s7-control-height) px-2",
        sm: "h-[calc(var(--s7-control-height)-2px)] min-w-[calc(var(--s7-control-height)-2px)] px-1.5",
        lg: "h-[calc(var(--s7-control-height)+8px)] min-w-[calc(var(--s7-control-height)+8px)] px-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      data-variant={variant}
      data-size={size}
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    >
      {props.asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      <PixelSnap />
    </TogglePrimitive.Root>
  )
}

export { Toggle, toggleVariants }
