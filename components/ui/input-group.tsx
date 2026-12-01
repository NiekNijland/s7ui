"use client"

import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/*
 * A text field with addons inside its frame: a unit, a prefix, a glyph,
 * a small button. The group draws the one 1px frame (doubled while the
 * field inside has focus, red when it is invalid); the field itself goes
 * frameless.
 *
 * Addons sit "inline-start"/"inline-end" (on the line) or
 * "block-start"/"block-end" (a row above or below, e.g. a toolbar over a
 * text area). Clicking an addon's text focuses the field.
 */
function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group relative flex h-(--s7-control-height) w-full min-w-0 items-stretch border border-ink bg-paper text-ink",
        "has-[[data-slot=input-group-control]:focus-visible]:shadow-[inset_0_0_0_1px_var(--s7-black,#000)]",
        "has-[[data-slot][aria-invalid=true]]:border-sys-red has-[[data-slot][aria-invalid=true]]:shadow-none",
        "has-[[data-slot][aria-invalid=true]]:has-[[data-slot=input-group-control]:focus-visible]:shadow-[inset_0_0_0_1px_var(--s7-red,#dd0806)]",
        "has-disabled:border-gray-mid has-disabled:text-gray-mid",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col",
        "has-[>textarea]:h-auto",
        "has-[>[data-align=inline-end]]:[&>input]:pr-1 has-[>[data-align=inline-start]]:[&>input]:pl-1",
        className,
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  [
    "flex h-auto cursor-text items-center justify-center gap-1.5 font-text type-ui text-gray-dark select-none",
    "group-has-disabled/input-group:text-gray-mid",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Key caps shrink to fit inside the field's frame.
    "[&>kbd]:pointer-events-none [&>kbd]:h-[calc(var(--s7-control-height)-6px)] [&>kbd]:min-w-0 [&>kbd]:leading-none",
  ],
  {
    variants: {
      align: {
        "inline-start": "order-first pl-2 has-[>button]:pl-0.5 has-[>kbd]:pl-1",
        "inline-end": "order-last pr-2 has-[>button]:pr-0.5 has-[>kbd]:pr-1.5",
        "block-start": "order-first w-full justify-start px-2 pt-1 [.border-b]:border-ink [.border-b]:pb-1",
        "block-end": "order-last w-full justify-start px-2 pb-1 [.border-t]:border-ink [.border-t]:pt-1",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
)

function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || (event.target as HTMLElement).closest("button")) return
        event.currentTarget.parentElement?.querySelector<HTMLElement>("[data-slot=input-group-control]")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva("flex items-center gap-1.5", {
  variants: {
    size: {
      xs: "h-[calc(var(--s7-control-height)-6px)] min-w-0 px-1.5",
      sm: "h-[calc(var(--s7-control-height)-4px)] min-w-0 px-2",
      "icon-xs": "size-[calc(var(--s7-control-height)-6px)] min-w-0 p-0",
      "icon-sm": "size-[calc(var(--s7-control-height)-4px)] min-w-0 p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
})

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> & VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), "self-center", className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 font-text type-ui text-gray-dark group-has-disabled/input-group:text-gray-mid [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "h-full flex-1 border-0 bg-transparent shadow-none focus-visible:shadow-none disabled:bg-transparent aria-invalid:focus-visible:shadow-none",
        className,
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none border-0 bg-transparent shadow-none focus-visible:shadow-none disabled:bg-transparent aria-invalid:focus-visible:shadow-none",
        className,
      )}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea }
