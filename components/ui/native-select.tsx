import * as React from "react"

import { PopupTriangleGlyph } from "@/components/ui/pixel-glyphs"
import { cn } from "@/lib/utils"

/*
 * The System 7 pop-up menu look on a native <select> (appearance: none),
 * for plain forms and server components. Only the closed box is drawn,
 * `--s7-control-height` tall; the open list is the browser's own. Where
 * the browser supports `:open`, the box inverts while the list is open.
 *
 * Put the title to the left of the box, as System 7 did:
 *
 *   <div className="flex items-center gap-2">
 *     <Label htmlFor="view">View:</Label>
 *     <NativeSelect id="view">…</NativeSelect>
 *   </div>
 */

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default"
}

function NativeSelect({ className, size = "default", ...props }: NativeSelectProps) {
  return (
    <div
      data-slot="native-select-wrapper"
      data-size={size}
      className={cn(
        "group/native-select relative w-fit text-ink has-[select:disabled]:text-gray-mid",
        "has-[select:open]:text-highlight-foreground",
        className,
      )}
    >
      <select
        data-slot="native-select"
        data-size={size}
        className={cn(
          "block w-full min-w-36 cursor-default appearance-none rounded-none border border-ink bg-paper pr-7 pl-2 font-chrome type-chrome text-current shadow-s7 select-none",
          "data-[size=default]:h-(--s7-control-height) data-[size=sm]:h-[calc(var(--s7-control-height)-2px)]",
          "open:bg-highlight open:text-highlight-foreground",
          // A double frame shows focus; outline-hidden turns into a real outline in forced colors.
          "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000),1px_1px_0_0_var(--s7-black,#000)] focus-visible:outline-hidden",
          "disabled:pointer-events-none disabled:border-gray-mid disabled:shadow-[1px_1px_0_0_var(--s7-gray,#808080)]",
          "aria-invalid:border-sys-red",
        )}
        {...props}
      />
      <PopupTriangleGlyph
        data-slot="native-select-icon"
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
      />
    </div>
  )
}

function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" className={cn("bg-paper text-ink", className)} {...props} />
}

function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" className={cn("bg-paper text-ink", className)} {...props} />
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption, type NativeSelectProps }
