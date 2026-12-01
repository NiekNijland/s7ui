import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { CautionIcon, NoteIcon, StopIcon } from "@/components/retro/alert-icons"
import { Bitmap } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * Inline alert (a callout in the page, not a dialog), with shadcn/ui's
 * API and slots: Alert, AlertTitle, AlertDescription, AlertAction.
 *
 *   <Alert variant="warning">
 *     <AlertTitle>The disk is almost full.</AlertTitle>
 *     <AlertDescription>Empty the Trash to make room.</AlertDescription>
 *   </Alert>
 *
 * A framed white box with the alert icon top-left, like the alert boxes
 * of the era: `info` shows the note balloon, `warning` the caution
 * triangle, `destructive` the stop sign and the heavy alert frame
 * (1px black, 1px white, 2px black). `size="sm"` uses 16px icons.
 * Pass `icon` to draw your own (any svg), or `icon={null}` for none; an
 * <svg> passed as the first child works too, as in shadcn/ui.
 */

const alertVariants = cva(
  [
    "group/alert relative grid w-full items-start bg-paper text-left font-text type-ui text-ink",
    "has-[>svg]:grid-cols-[auto_1fr] [&>svg]:row-span-2",
    "has-data-[slot=alert-action]:pr-24",
  ],
  {
    variants: {
      variant: {
        default: "border border-ink shadow-s7",
        info: "border border-ink shadow-s7",
        warning: "border border-ink shadow-s7",
        /* The alert frame: 1px black, 1px white, 2px black. */
        destructive:
          "border border-ink shadow-[inset_0_0_0_1px_var(--s7-white,#fff),inset_0_0_0_3px_var(--s7-black,#000)]",
      },
      size: {
        default: "gap-x-4 gap-y-1 px-4 py-3 data-[variant=destructive]:px-5 data-[variant=destructive]:py-4",
        sm: "gap-x-2 gap-y-0.5 px-2 py-1.5 data-[variant=destructive]:px-3 data-[variant=destructive]:py-2.5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

// Original 16×16 drawings, the small siblings of the 32px alert icons.
const STOP_16 = [
  "....########....",
  "...#oooooooo#...",
  "..#o########o#..",
  ".#o##########o#.",
  "#o############o#",
  "#o############o#",
  "#o##oooooooo##o#",
  "#o##oooooooo##o#",
  "#o##oooooooo##o#",
  "#o############o#",
  "#o############o#",
  ".#o##########o#.",
  "..#o########o#..",
  "...#oooooooo#...",
  "....########....",
  "................",
]

const NOTE_16 = [
  "..############..",
  ".#oooooooooooo#.",
  "#oooooo##oooooo#",
  "#oooooooooooooo#",
  "#ooooo###oooooo#",
  "#oooooo##oooooo#",
  "#oooooo##oooooo#",
  "#oooooo##oooooo#",
  "#ooooo####ooooo#",
  ".#oooooooooooo#.",
  "..###oo#######..",
  ".....#o#........",
  "....#o#.........",
  "....##..........",
  "................",
  "................",
]

const CAUTION_16 = [
  "................",
  ".......##.......",
  "......#oo#......",
  "......#oo#......",
  ".....#oooo#.....",
  ".....#o##o#.....",
  "....#oo##oo#....",
  "....#oo##oo#....",
  "...#ooo##ooo#...",
  "...#ooo##ooo#...",
  "..#oooooooooo#..",
  "..#oooo##oooo#..",
  ".#ooooo##ooooo#.",
  ".#oooooooooooo#.",
  "################",
  "................",
]

type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>

function VariantIcon({ variant, size }: { variant: AlertVariant; size: "default" | "sm" }) {
  if (size === "sm") {
    const rows = variant === "destructive" ? STOP_16 : variant === "warning" ? CAUTION_16 : NOTE_16
    return <Bitmap rows={rows} className="mt-px" />
  }
  if (variant === "destructive") return <StopIcon />
  if (variant === "warning") return <CautionIcon />
  return <NoteIcon />
}

type AlertProps = React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /**
     * The icon, top-left. Defaults to the variant's alert icon (none for
     * `default`); `null` draws none.
     */
    icon?: React.ReactNode
  }

function Alert({ className, variant, size, icon, children, ...props }: AlertProps) {
  const resolvedVariant = variant ?? "default"
  const resolvedSize = size ?? "default"
  const shown =
    icon !== undefined ? (
      icon
    ) : resolvedVariant === "default" ? null : (
      <VariantIcon variant={resolvedVariant} size={resolvedSize} />
    )

  return (
    <div
      data-slot="alert"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      role="alert"
      className={cn(alertVariants({ variant, size }), className)}
      {...props}
    >
      {shown}
      {children}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "min-h-4 font-chrome type-chrome group-has-[>svg]/alert:col-start-2",
        "group-data-[size=default]/alert:group-has-[>svg]/alert:pt-px",
        "[&_a]:underline [&_a]:underline-offset-2",
        className,
      )}
      {...props}
    />
  )
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "grid justify-items-start gap-2 font-text type-ui text-ink group-has-[>svg]/alert:col-start-2",
        "[&_a]:underline [&_a]:underline-offset-2",
        className,
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "absolute top-3 right-3 group-data-[size=sm]/alert:top-1.5 group-data-[size=sm]/alert:right-2",
        className,
      )}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction, alertVariants, type AlertProps }
