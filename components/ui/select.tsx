"use client"

import { Select as SelectPrimitive } from "radix-ui"
import * as React from "react"

import { MenuCheckGlyph, PopupTriangleGlyph } from "@/components/ui/pixel-glyphs"
import {
  menuContentClass,
  menuIndicatorClass,
  menuItemClass,
  menuLabelClass,
  menuSeparatorClass,
} from "@/lib/menu-styles"
import { cn } from "@/lib/utils"

/*
 * System 7 pop-up menu. The closed control is a white box,
 * `--s7-control-height` tall, with a 1px frame, a 1px shadow and a down
 * triangle at the right; it inverts while its menu is open. By default
 * the menu opens over the box with the chosen item lined up on it
 * ("item-aligned"), as pop-up menus did; pass position="popper" to drop it
 * below instead. The menu itself looks like every other menu (see
 * lib/menu-styles), with a check mark in front of the chosen item.
 *
 * System 7 put the title to the left of the box, on the same line:
 *
 *   <div className="flex items-center gap-2">
 *     <Label htmlFor="colors">Colors:</Label>
 *     <Select><SelectTrigger id="colors">…</SelectTrigger>…</Select>
 *   </div>
 *
 * <SelectLabel> is the shadcn group heading inside the menu.
 */

const SelectOpenContext = React.createContext(false)

function Select({ open, defaultOpen, onOpenChange, ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  // Mirror the open state so the trigger can set data-highlighted (forced colors).
  const [openState, setOpenState] = React.useState(defaultOpen ?? false)

  return (
    <SelectOpenContext.Provider value={open ?? openState}>
      <SelectPrimitive.Root
        data-slot="select"
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next) => {
          setOpenState(next)
          onOpenChange?.(next)
        }}
        {...props}
      />
    </SelectOpenContext.Provider>
  )
}

function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
}) {
  const open = React.useContext(SelectOpenContext)

  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      data-highlighted={open ? "" : undefined}
      className={cn(
        "group/select-trigger flex w-fit min-w-36 cursor-default items-center justify-between gap-3 border border-ink bg-paper pr-2 pl-2 font-chrome type-chrome whitespace-nowrap text-ink shadow-s7 select-none",
        "data-[size=default]:h-(--s7-control-height) data-[size=sm]:h-[calc(var(--s7-control-height)-2px)]",
        "data-placeholder:text-gray-dark",
        "data-[state=open]:bg-highlight data-[state=open]:text-highlight-foreground",
        // A double frame shows focus; outline-hidden turns into a real outline in forced colors.
        "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000),1px_1px_0_0_var(--s7-black,#000)] focus-visible:outline-hidden",
        "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid disabled:shadow-[1px_1px_0_0_var(--s7-gray,#808080)]",
        "aria-invalid:border-sys-red",
        "*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon {...{ asChild: true }}>
        <PopupTriangleGlyph data-slot="select-icon" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "item-aligned",
  align = "start",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-align-trigger={position === "item-aligned"}
        className={cn(
          menuContentClass,
          "relative max-h-(--radix-select-content-available-height) min-w-32",
          position === "popper" && "data-[side=bottom]:translate-y-px data-[side=top]:-translate-y-px",
          className,
        )}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          data-position={position}
          className={cn(
            position === "popper" && "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width)",
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

/** Group heading inside the menu (shadcn's SelectLabel). */
function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label data-slot="select-label" className={cn(menuLabelClass, className)} {...props} />
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item data-slot="select-item" className={cn(menuItemClass, className)} {...props}>
      <span className={menuIndicatorClass} data-slot="select-item-indicator">
        <SelectPrimitive.ItemIndicator>
          <MenuCheckGlyph />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator data-slot="select-separator" className={cn(menuSeparatorClass, className)} {...props} />
  )
}

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex h-4 cursor-default items-center justify-center bg-paper", className)}
      {...props}
    >
      <PopupTriangleGlyph className="rotate-180" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex h-4 cursor-default items-center justify-center bg-paper", className)}
      {...props}
    >
      <PopupTriangleGlyph />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
