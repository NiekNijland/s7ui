import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Multi-line System 7 text field: same frame as <Input>, 2px while it has
 * focus (an inset shadow, plus a real outline in forced colors). System 7
 * text fields could not be resized by hand, so there is no resize handle;
 * the field grows with its content where `field-sizing` is supported.
 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full min-w-0 resize-none border border-ink bg-paper px-2 py-1 font-text type-ui text-ink caret-ink",
        "placeholder:text-gray-dark",
        "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
        "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid disabled:placeholder:text-gray-mid",
        "aria-invalid:border-sys-red aria-invalid:focus-visible:shadow-[inset_0_0_0_1px_var(--s7-red,#dd0806)]",
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
