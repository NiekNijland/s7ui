import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

/*
 * Push buttons (and fields, pop-ups) joined into one strip: neighbours
 * share their 1px border, so the strip reads as one rounded button with
 * dividers. Only the outer corners stay rounded. Nest groups to get gaps
 * between strips.
 *
 * - <ButtonGroupText>: a label cell in the strip (square, text face).
 * - <ButtonGroupSeparator>: a 1px divider, for buttons without frames.
 *
 * The focused member is lifted above its neighbours so its double frame
 * is never covered.
 */
const buttonGroupVariants = cva(
  [
    "group/button-group flex w-fit items-stretch",
    "*:focus-visible:relative *:focus-visible:z-10 *:data-[state=open]:z-10",
    "has-[>[data-slot=button-group]]:gap-2 has-[>[data-slot=button-group]]:*:m-0",
    "[&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
    // The default button's thick ring does not fit a joined strip.
    "*:data-[variant=default]:outline-0",
    // At comfortable density the shared 1px frame would cut each 24px target to 23px (WCAG 2.5.8): put a 1px gap back.
  ],
  {
    variants: {
      orientation: {
        horizontal:
          "*:not-first:-ml-px *:not-first:rounded-l-none *:not-last:rounded-r-none [[data-s7-density=comfortable]_&]:gap-px",
        vertical:
          "flex-col *:not-first:-mt-px *:not-first:rounded-t-none *:not-last:rounded-b-none [[data-s7-density=comfortable]_&]:gap-px",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
)

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation ?? "horizontal"}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  asChild?: boolean
}) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="button-group-text"
      className={cn(
        "flex min-h-(--s7-control-height) items-center gap-2 border border-ink bg-paper px-2 font-text type-ui text-ink select-none",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative z-10 m-0! self-stretch bg-ink data-[orientation=horizontal]:w-auto data-[orientation=vertical]:h-auto",
        className,
      )}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants }
