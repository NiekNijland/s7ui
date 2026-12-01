"use client"

import { Switch as SwitchPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * On/off switch. System 7 had none (it used check boxes), so this is
 * drawn the way the era drew its controls: a small rounded track with a
 * 1px frame and a square white knob. Off: the knob sits left on a white
 * track. On: the knob jumps right and the track fills with the 50%
 * checkerboard of scroll bars (a sparser one while disabled); a 1px white
 * gap keeps the knob crisp against it. The knob jumps (no slide), so there is no
 * motion to reduce, and it inverts while pressed.
 *
 * The drawing stays small (32×16, or 24×12 with size="sm"); a transparent
 * `before:` area makes it a `--s7-target-size` target. In forced colors
 * the "on" track turns Highlight, and the knob position still tells.
 */
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-default items-center rounded-[4px] border border-ink bg-paper p-0",
        "data-[size=default]:h-4 data-[size=default]:w-8 data-[size=sm]:h-3 data-[size=sm]:w-6 data-[size=sm]:rounded-[3px]",
        "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-(--s7-target-size) before:min-w-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "data-[state=checked]:s7-checker",
        "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
        "disabled:pointer-events-none disabled:border-gray-mid disabled:data-[state=checked]:bg-(image:--s7-pattern-light)",
        "aria-invalid:border-sys-red",
        // Forced colours: the "on" track is Highlight; its frame (un-forced ink) must be forced back to
        // CanvasText, and a disabled "on" track is GrayText, not Highlight.
        "forced-colors:data-[state=checked]:border-[CanvasText] forced-colors:data-[state=checked]:bg-[Highlight] forced-colors:data-[state=checked]:forced-color-adjust-none",
        "forced-colors:disabled:data-[state=checked]:border-[GrayText] forced-colors:disabled:data-[state=checked]:bg-[GrayText]",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none absolute top-px left-px block border border-ink bg-paper shadow-[0_0_0_1px_var(--s7-white,#fff)]",
          "group-data-[size=default]/switch:size-3 group-data-[size=sm]/switch:size-2",
          "data-[state=checked]:right-px data-[state=checked]:left-auto",
          "group-active/switch:bg-ink",
          "group-disabled/switch:border-gray-mid",
          "forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:forced-color-adjust-none",
          "forced-colors:group-disabled/switch:border-[GrayText]",
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
