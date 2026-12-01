"use client"

import { ContextMenu as ContextMenuPrimitive } from "radix-ui"
import * as React from "react"

import { Shortcut, withCommandKey } from "@/components/ui/modifier-glyphs"
import { MenuCheckGlyph, SubmenuTriangleGlyph } from "@/components/ui/pixel-glyphs"
import {
  menuContentClass,
  menuIndicatorClass,
  menuItemClass,
  menuLabelClass,
  menuSeparatorClass,
  menuShortcutClass,
  menuSubTriggerClass,
} from "@/lib/menu-styles"
import { cn } from "@/lib/utils"

/*
 * A System 7 menu at the pointer, on right-click or long-press (System 7
 * itself had Control-click from 7.5 on). Same look as the menu bar: 1px
 * frame, 1px shadow, items that invert while highlighted, gray dotted
 * separators, ⌘ shortcuts on the right (see lib/menu-styles). Esc,
 * clicking outside and the arrow keys come from Radix.
 *
 * Keyboard users open it with the Menu key or Shift+F10 (handled here, so
 * it works on macOS too), which only works on a focusable trigger: give a
 * plain element tabIndex={0}.
 */

function ContextMenu(props: React.ComponentProps<typeof ContextMenuPrimitive.Root>) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

function ContextMenuPortal(props: React.ComponentProps<typeof ContextMenuPrimitive.Portal>) {
  return <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />
}

/**
 * Browsers only turn Shift+F10 (and the Menu key) into a contextmenu event
 * on Windows and Linux; macOS has neither. Open the menu ourselves, under
 * the trigger's top-left corner, so keyboard users get it everywhere.
 */
function openFromKeyboard(event: React.KeyboardEvent<HTMLElement>) {
  const menuKey = event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)
  if (!menuKey || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
  event.preventDefault()
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: Math.round(rect.left + Math.min(8, rect.width / 2)),
      clientY: Math.round(rect.top + Math.min(rect.height, 18)),
    }),
  )
}

function ContextMenuTrigger({ onKeyDown, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      onKeyDown={(event) => {
        onKeyDown?.(event)
        openFromKeyboard(event)
      }}
      {...props}
    />
  )
}

function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPortal>
      <ContextMenuPrimitive.Content
        data-slot="context-menu-content"
        className={cn(menuContentClass, "max-h-(--radix-context-menu-content-available-height)", className)}
        {...props}
      />
    </ContextMenuPortal>
  )
}

function ContextMenuGroup(props: React.ComponentProps<typeof ContextMenuPrimitive.Group>) {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset || undefined}
      data-variant={variant}
      className={cn(menuItemClass, className)}
      {...props}
    />
  )
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>) {
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={cn(menuItemClass, className)}
      checked={checked}
      {...props}
    >
      <span className={menuIndicatorClass}>
        <ContextMenuPrimitive.ItemIndicator>
          <MenuCheckGlyph />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

function ContextMenuRadioGroup(props: React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
}

function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>) {
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      className={cn(menuItemClass, className)}
      {...props}
    >
      <span className={menuIndicatorClass}>
        <ContextMenuPrimitive.ItemIndicator>
          <MenuCheckGlyph />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Label> & { inset?: boolean }) {
  return (
    <ContextMenuPrimitive.Label
      data-slot="context-menu-label"
      data-inset={inset || undefined}
      className={cn(menuLabelClass, className)}
      {...props}
    />
  )
}

/** Gray dotted line in a 16px row. */
function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  )
}

type ContextMenuShortcutProps = React.ComponentProps<"span"> & {
  /** Spoken names merged over the English defaults (see <Shortcut>). */
  names?: Record<string, string>
}

/**
 * Keyboard equivalent, right-aligned. A single key gets the command sign:
 * "N" shows ⌘N and reads "Command N". Longer strings ("⇧⌘Z", "F5",
 * "Ctrl+N") are shown as written.
 */
function ContextMenuShortcut({ className, children, names, ...props }: ContextMenuShortcutProps) {
  return (
    <span data-slot="context-menu-shortcut" className={cn(menuShortcutClass, className)} {...props}>
      {typeof children === "string" ? <Shortcut keys={withCommandKey(children)} names={names} /> : children}
    </span>
  )
}

function ContextMenuSub(props: React.ComponentProps<typeof ContextMenuPrimitive.Sub>) {
  return <ContextMenuPrimitive.Sub data-slot="context-menu-sub" {...props} />
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger> & { inset?: boolean }) {
  return (
    <ContextMenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset || undefined}
      className={cn(menuSubTriggerClass, className)}
      {...props}
    >
      {children}
      <SubmenuTriangleGlyph className="ml-auto" />
    </ContextMenuPrimitive.SubTrigger>
  )
}

function ContextMenuSubContent({
  className,
  sideOffset = -1,
  alignOffset = -1,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubContent>) {
  return (
    <ContextMenuPortal>
      <ContextMenuPrimitive.SubContent
        data-slot="context-menu-sub-content"
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className={cn(menuContentClass, "max-h-(--radix-context-menu-content-available-height)", className)}
        {...props}
      />
    </ContextMenuPortal>
  )
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  type ContextMenuShortcutProps,
}
