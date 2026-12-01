"use client"

import * as React from "react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { PopupTriangleGlyph } from "@/components/ui/pixel-glyphs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/*
 * A pop-up menu you can type into: shadcn's Popover + Command recipe,
 * ready to use. The closed control is the pop-up menu box of <Select>
 * (1px frame, 1px shadow, down triangle, inverted while open); it opens a
 * menu with a search field on top, and the chosen item carries the menu
 * check mark.
 *
 *   <Combobox options={fonts} value={font} onValueChange={setFont} />
 *
 * Every string it shows is a prop (placeholder, searchPlaceholder,
 * emptyText). Options match on their label, their value and `keywords`.
 * For anything more custom, compose Popover + Command yourself, as this
 * file does.
 */

type ComboboxOption = {
  value: string
  label: string
  disabled?: boolean
  /** Extra words the search should match. */
  keywords?: string[]
}

type ComboboxProps = Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange"> & {
  options: readonly ComboboxOption[]
  /** The chosen value (controlled). "" for none. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Shown in the box while nothing is chosen. */
  placeholder?: string
  searchPlaceholder?: string
  /** Shown in the menu when nothing matches. */
  emptyText?: React.ReactNode
  /** Choosing the chosen item again clears the value. */
  deselectable?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  size?: "sm" | "default"
  contentClassName?: string
}

function Combobox({
  options,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No match.",
  deselectable = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  size = "default",
  className,
  contentClassName,
  disabled,
  ...props
}: ComboboxProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const [openState, setOpenState] = React.useState(defaultOpen)
  const value = valueProp ?? valueState
  const open = openProp ?? openState
  const contentId = React.useId()
  // A <Label htmlFor> replaces the button's name, so the value is also its description.
  const valueId = React.useId()
  const describedBy = [valueId, props["aria-describedby"]].filter(Boolean).join(" ")

  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }

  const choose = (next: string) => {
    const result = deselectable && next === value ? "" : next
    setValueState(result)
    onValueChange?.(result)
    setOpen(false)
  }

  const selected = options.find((option) => option.value === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger {...{ asChild: true }} disabled={disabled}>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? contentId : undefined}
          data-slot="combobox-trigger"
          data-size={size}
          data-placeholder={selected ? undefined : ""}
          data-highlighted={open ? "" : undefined}
          disabled={disabled}
          className={cn(
            "flex w-fit min-w-40 cursor-default items-center justify-between gap-3 border border-ink bg-paper pr-2 pl-2 font-chrome type-chrome whitespace-nowrap text-ink shadow-s7 select-none",
            "data-[size=default]:h-(--s7-control-height) data-[size=sm]:h-[calc(var(--s7-control-height)-2px)]",
            "data-placeholder:text-gray-dark",
            "data-[state=open]:bg-highlight data-[state=open]:text-highlight-foreground",
            "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000),1px_1px_0_0_var(--s7-black,#000)] focus-visible:outline-hidden",
            "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid disabled:shadow-[1px_1px_0_0_var(--s7-gray,#808080)]",
            "aria-invalid:border-sys-red",
            className,
          )}
          {...props}
          aria-describedby={describedBy}
        >
          <span id={valueId} data-slot="combobox-value" className="truncate">
            {selected?.label ?? placeholder}
          </span>
          <PopupTriangleGlyph />
        </button>
      </PopoverTrigger>
      <PopoverContent
        id={contentId}
        // The pop-up is a dialog: name it after its search field.
        aria-label={searchPlaceholder}
        align="start"
        sideOffset={2}
        className={cn("w-(--radix-popover-trigger-width) min-w-48 gap-0 p-0", contentClassName)}
      >
        <Command defaultValue={value || undefined}>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  keywords={[option.label, ...(option.keywords ?? [])]}
                  disabled={option.disabled}
                  data-checked={option.value === value}
                  onSelect={() => choose(option.value)}
                >
                  <span className="truncate">{option.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export { Combobox, type ComboboxOption, type ComboboxProps }
