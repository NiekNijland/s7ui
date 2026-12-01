"use client"

import { OTPInput, OTPInputContext } from "input-otp"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * One-time code field: a row of boxed character slots, joined like the
 * cells of a form, one character each in the chrome face. The slot that
 * takes the next character gets a double frame and a thin insertion
 * point that blinks on and off (no fade), as the classic caret did; it
 * holds still under prefers-reduced-motion.
 *
 * Built on input-otp: one real (invisible) <input> carries the value,
 * paste, autofill and the accessible name; the slots are drawing only.
 */
function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn("group/otp flex items-center gap-2", containerClassName)}
      spellCheck={false}
      className={cn("disabled:cursor-default", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex items-center", className)} {...props} />
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex h-[calc(var(--s7-control-height)+8px)] w-[calc(var(--s7-control-height)+2px)] items-center justify-center",
        "border-y border-r border-ink bg-paper font-chrome type-chrome text-ink first:border-l",
        "group-has-disabled/otp:border-gray-mid group-has-disabled/otp:text-gray-mid",
        "group-has-aria-invalid/otp:border-sys-red",
        "data-[active=true]:z-10 data-[active=true]:shadow-[inset_0_0_0_1px_var(--s7-black,#000)]",
        "group-has-aria-invalid/otp:data-[active=true]:shadow-[inset_0_0_0_1px_var(--s7-red,#dd0806)]",
        // Shadows vanish in forced colors: outline the active slot there.
        "forced-colors:data-[active=true]:outline-2 forced-colors:data-[active=true]:-outline-offset-2",
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-3 w-px animate-caret-blink bg-ink [animation-timing-function:step-end] motion-reduce:animate-none forced-colors:bg-[CanvasText]" />
        </div>
      )}
    </div>
  )
}

// A short dash, drawn on the pixel grid.
const DASH = ["######"]

function InputOTPSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      role="separator"
      className={cn("flex items-center text-ink group-has-disabled/otp:text-gray-mid", className)}
      {...props}
    >
      <Bitmap rows={DASH} />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot }
