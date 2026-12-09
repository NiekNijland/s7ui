import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import type { ComponentProps } from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * Push button: white, 1px black frame, rounded corners, label in the chrome
 * face. No hover state; it inverts while pressed (and while aria-pressed, or
 * while the menu it opens is open). The `default` variant is the dialog's default button: a 3px ring
 * with a 1px white gap. Heights follow --s7-control-height, and a
 * transparent `before:` hit area keeps the target at least 24px (44px on
 * coarse pointers).
 */
const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-default items-center justify-center gap-1.5 whitespace-nowrap select-none",
    "border border-ink bg-paper font-chrome type-chrome text-ink",
    "rounded-(--s7-radius-button)",
    "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-(--s7-target-size) before:min-w-(--s7-target-size) before:-translate-1/2 before:content-['']",
    "active:bg-ink active:text-paper aria-pressed:bg-ink aria-pressed:text-paper",
    /* Only a menu's trigger stays inverted while open; a push button that opens a dialog lets go. */
    "aria-[haspopup=menu]:data-[state=open]:bg-ink aria-[haspopup=menu]:data-[state=open]:text-paper",
    "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
    "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid",
    "aria-disabled:border-gray-mid aria-disabled:text-gray-mid",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        /* The default button: thick ring, kept while focused. */
        /* The ring stands 4px outside the frame; a 4px margin keeps that room,
           so the ring lines up with the edges of what stands around it. */
        default:
          "m-1 outline-3 outline-offset-1 outline-ink outline-solid focus-visible:outline-ink focus-visible:outline-solid disabled:outline-gray-mid",
        secondary: "",
        /* Square-cornered, like a plain rectangle button. */
        outline: "rounded-none",
        ghost: "border-transparent bg-transparent active:border-ink aria-pressed:border-ink",
        destructive:
          "border-(--s7-destructive) text-(--s7-destructive) focus-visible:shadow-[inset_0_0_0_1px_var(--s7-destructive,#000)] active:bg-(--s7-destructive) active:text-paper aria-pressed:bg-(--s7-destructive) aria-pressed:text-paper",
        link: "rounded-none border-transparent bg-transparent font-text type-ui underline underline-offset-2 active:bg-transparent active:text-ink",
      },
      size: {
        xs: "h-[calc(var(--s7-control-height)-2px)] min-w-10 px-2",
        sm: "h-[calc(var(--s7-control-height)-2px)] min-w-12 px-3",
        default: "h-(--s7-control-height) min-w-[60px] px-4",
        lg: "h-[calc(var(--s7-control-height)+8px)] min-w-20 px-6",
        icon: "size-(--s7-control-height) p-0",
        "icon-xs": "size-[calc(var(--s7-control-height)-4px)] p-0",
        "icon-sm": "size-[calc(var(--s7-control-height)-2px)] p-0",
        "icon-lg": "size-[calc(var(--s7-control-height)+8px)] p-0",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "default",
    },
  },
)

function Button({
  className,
  variant = "secondary",
  size = "default",
  asChild = false,
  children,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      {/* Keeps the centred label on whole pixels so the bitmap face stays crisp. */}
      <PixelSnap />
    </Comp>
  )
}

export { Button, buttonVariants }
