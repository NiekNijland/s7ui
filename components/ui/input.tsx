import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * System 7 text field: white, a 1px black frame, square corners, the text
 * face and a thin insertion point, `--s7-control-height` tall. The field
 * that has focus gets a 2px frame (an inset shadow, plus a real outline in
 * forced colors, where shadows are not drawn). Placeholders use gray-dark
 * so they keep their contrast.
 */
const inputBase = [
  "w-full min-w-0 border border-ink bg-paper px-2 text-ink font-text type-ui caret-ink",
  "placeholder:text-[#767676]",
  "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
  "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid disabled:placeholder:text-gray-mid",
  "aria-invalid:border-sys-red aria-invalid:focus-visible:shadow-[inset_0_0_0_1px_var(--s7-red,#dd0806)]",
]

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputBase,
        "h-(--s7-control-height) py-0",
        // The file chooser's button is a small push button: 1px frame, rounded, inverts while pressed.
        "file:mr-2 file:-ml-1 file:h-[calc(var(--s7-control-height)-4px)] file:rounded-(--s7-radius-button) file:border file:border-solid file:border-ink file:bg-paper file:px-2 file:font-chrome file:type-chrome file:text-ink file:active:bg-ink file:active:text-paper",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
