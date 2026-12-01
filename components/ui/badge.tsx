import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { FileLabelDot, type FileLabel } from "@/components/retro/file-label"
import { cn } from "@/lib/utils"

/*
 * Badge: a small square tag in the chrome face with a 1px frame, with
 * shadcn/ui's API (`variant`, `asChild`, data-slot="badge").
 *
 *   <Badge>New</Badge>
 *   <Badge variant="outline" label="hot">Urgent</Badge>
 *
 * `default` is inverted (white on black), `secondary` a white tag with a
 * 1px shadow, `outline` a bare frame, `destructive` red. `label` puts a
 * Finder label dot in front of the text, in that label's colour. As a
 * link (`asChild`) it inverts while pressed; there is no hover state.
 */
const badgeVariants = cva(
  [
    "inline-flex h-[18px] w-fit shrink-0 items-center justify-center gap-1 overflow-hidden border px-1 font-chrome type-chrome whitespace-nowrap",
    "focus-visible:outline-offset-1",
    "aria-invalid:border-dashed",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "border-ink bg-ink text-paper [a&]:active:bg-paper [a&]:active:text-ink",
        secondary: "border-ink bg-paper text-ink shadow-s7 [a&]:active:bg-ink [a&]:active:text-paper",
        outline: "border-ink bg-transparent text-ink [a&]:active:bg-ink [a&]:active:text-paper",
        destructive:
          "border-(--s7-destructive) bg-(--s7-destructive) text-paper [a&]:active:bg-paper [a&]:active:text-(--s7-destructive)",
        ghost: "border-transparent bg-transparent text-ink [a&]:active:bg-ink [a&]:active:text-paper",
        link: "border-transparent bg-transparent font-text type-ui text-ink underline underline-offset-2",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    /** A Finder label: draws its coloured dot before the text. */
    label?: FileLabel
  }

function Badge({ className, variant = "default", asChild = false, label, children, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"
  const dot = label && label !== "none" ? <FileLabelDot label={label} aria-hidden className="text-ink" /> : null

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-label={label}
      className={cn(badgeVariants({ variant }), dot && "pl-[3px]", className)}
      {...props}
    >
      {dot}
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
    </Comp>
  )
}

export { Badge, badgeVariants, type BadgeProps }
