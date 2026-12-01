"use client"

import { Menubar as MenubarPrimitive } from "radix-ui"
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
 * The System 7 menu bar: `--s7-menubar-height` of white (20px; more with
 * comfortable density or a coarse pointer) with a 1px line underneath.
 * Titles invert while their menu is open; menus hang from the line with a
 * 1px frame and a 1px shadow (see lib/menu-styles).
 *
 * Radix does the work: Esc and clicking outside close the menu, arrow
 * keys move between titles and items, typeahead finds items.
 *
 *   <Menubar aria-label="Menu bar">
 *     <MenubarMenu>
 *       <MenubarIconTrigger label="Main menu"><MyLogo /></MenubarIconTrigger>
 *       <MenubarContent>…</MenubarContent>
 *     </MenubarMenu>
 *     <MenubarMenu>
 *       <MenubarTrigger>File</MenubarTrigger>
 *       <MenubarContent>
 *         <MenubarItem>New <MenubarShortcut>N</MenubarShortcut></MenubarItem>
 *       </MenubarContent>
 *     </MenubarMenu>
 *     <MenubarEnd>
 *       <MenubarClock />
 *       <MenubarMenu>…Help menu…</MenubarMenu>
 *       <MenubarMenu>…application menu…</MenubarMenu>
 *     </MenubarEnd>
 *   </Menubar>
 *
 * - <MenubarEnd> pushes its children to the right edge.
 * - A menubar may only contain menus, so <MenubarClock> is aria-hidden by
 *   default: it is a glanceable extra, like the clock of the operating
 *   system. Rendered outside the menu bar, pass aria-hidden={false}.
 * - Narrow containers: the clock hides below 28rem of menu bar width and
 *   the titles scroll sideways inside the bar instead of spilling out of
 *   it. Menus are portaled, so the scrolling never clips them.
 */

function Menubar({
  className,
  "aria-label": ariaLabel = "Menu bar",
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Root>) {
  return (
    <MenubarPrimitive.Root
      data-slot="menubar"
      aria-label={ariaLabel}
      className={cn(
        "@container/menubar flex h-(--s7-menubar-height) max-w-full min-w-0 shrink-0 items-stretch overflow-x-auto overflow-y-hidden border-b border-ink bg-paper px-2 font-chrome type-chrome text-ink select-none",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    />
  )
}

function MenubarMenu(props: React.ComponentProps<typeof MenubarPrimitive.Menu>) {
  return <MenubarPrimitive.Menu data-slot="menubar-menu" {...props} />
}

function MenubarGroup(props: React.ComponentProps<typeof MenubarPrimitive.Group>) {
  return <MenubarPrimitive.Group data-slot="menubar-group" {...props} />
}

function MenubarPortal(props: React.ComponentProps<typeof MenubarPrimitive.Portal>) {
  return <MenubarPrimitive.Portal data-slot="menubar-portal" {...props} />
}

function MenubarRadioGroup(props: React.ComponentProps<typeof MenubarPrimitive.RadioGroup>) {
  return <MenubarPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />
}

function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "flex shrink-0 cursor-default items-center justify-center px-2.5 whitespace-nowrap select-none pointer-coarse:min-w-11 pointer-coarse:px-3",
        // The open title inverts. Radix also sets data-highlighted on it, which globals.css maps for forced colors.
        "data-[state=open]:bg-highlight data-[state=open]:text-highlight-foreground",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink data-[state=open]:focus-visible:outline-paper",
        "data-disabled:text-gray-mid",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A menu title drawn as an icon: the logo menu at the left, or the Help
 * and application menus at the right. `label` names it for screen
 * readers. Bring your own glyph: s7ui ships no Apple logo.
 */
function MenubarIconTrigger({
  label,
  className,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Trigger> & { label: string }) {
  return (
    <MenubarTrigger
      data-slot="menubar-icon-trigger"
      aria-label={label}
      className={cn("px-2 pointer-coarse:px-3", className)}
      {...props}
    />
  )
}

/** Right-aligned part of the menu bar: clock, Help menu, application menu. */
function MenubarEnd({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="menubar-end" className={cn("ml-auto flex shrink-0 items-stretch", className)} {...props} />
}

function MenubarContent({
  className,
  align = "start",
  alignOffset = 0,
  sideOffset = 0,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Content>) {
  return (
    <MenubarPortal>
      <MenubarPrimitive.Content
        data-slot="menubar-content"
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        className={cn(menuContentClass, "max-h-(--radix-menubar-content-available-height)", className)}
        {...props}
      />
    </MenubarPortal>
  )
}

function MenubarItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenubarPrimitive.Item
      data-slot="menubar-item"
      data-inset={inset || undefined}
      data-variant={variant}
      className={cn(menuItemClass, className)}
      {...props}
    />
  )
}

function MenubarCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.CheckboxItem>) {
  return (
    <MenubarPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      className={cn(menuItemClass, className)}
      checked={checked}
      {...props}
    >
      <span className={menuIndicatorClass}>
        <MenubarPrimitive.ItemIndicator>
          <MenuCheckGlyph />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.CheckboxItem>
  )
}

function MenubarRadioItem({ className, children, ...props }: React.ComponentProps<typeof MenubarPrimitive.RadioItem>) {
  return (
    <MenubarPrimitive.RadioItem data-slot="menubar-radio-item" className={cn(menuItemClass, className)} {...props}>
      <span className={menuIndicatorClass}>
        <MenubarPrimitive.ItemIndicator>
          <MenuCheckGlyph />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.RadioItem>
  )
}

function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Label> & { inset?: boolean }) {
  return (
    <MenubarPrimitive.Label
      data-slot="menubar-label"
      data-inset={inset || undefined}
      className={cn(menuLabelClass, className)}
      {...props}
    />
  )
}

/** Gray dotted line in a 16px row. */
function MenubarSeparator({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Separator>) {
  return (
    <MenubarPrimitive.Separator
      data-slot="menubar-separator"
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  )
}

type MenubarShortcutProps = React.ComponentProps<"span"> & {
  /** Spoken names merged over the English defaults (see <Shortcut>). */
  names?: Record<string, string>
}

/**
 * Keyboard equivalent, right-aligned. A single key gets the command sign:
 * `<MenubarShortcut>N</MenubarShortcut>` shows ⌘N and reads "Command N".
 * Longer strings ("⇧⌘Z", "F5", "Ctrl+N") are shown as written.
 */
function MenubarShortcut({ className, children, names, ...props }: MenubarShortcutProps) {
  return (
    <span data-slot="menubar-shortcut" className={cn(menuShortcutClass, className)} {...props}>
      {typeof children === "string" ? <Shortcut keys={withCommandKey(children)} names={names} /> : children}
    </span>
  )
}

function MenubarSub(props: React.ComponentProps<typeof MenubarPrimitive.Sub>) {
  return <MenubarPrimitive.Sub data-slot="menubar-sub" {...props} />
}

function MenubarSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.SubTrigger> & { inset?: boolean }) {
  return (
    <MenubarPrimitive.SubTrigger
      data-slot="menubar-sub-trigger"
      data-inset={inset || undefined}
      className={cn(menuSubTriggerClass, className)}
      {...props}
    >
      {children}
      <SubmenuTriangleGlyph className="ml-auto" />
    </MenubarPrimitive.SubTrigger>
  )
}

function MenubarSubContent({
  className,
  sideOffset = -1,
  alignOffset = -1,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.SubContent>) {
  return (
    <MenubarPortal>
      <MenubarPrimitive.SubContent
        data-slot="menubar-sub-content"
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className={cn(menuContentClass, "max-h-(--radix-menubar-content-available-height)", className)}
        {...props}
      />
    </MenubarPortal>
  )
}

/*
 * Menu bar clock. Renders nothing on the server (no hydration mismatch),
 * then the time, updated on the minute boundary, and again whenever the
 * tab becomes visible, since background tabs throttle timers.
 */

const MINUTE = 60_000

function subscribeToMinutes(onChange: () => void) {
  let timer: number | undefined
  const schedule = () => {
    timer = window.setTimeout(
      () => {
        onChange()
        schedule()
      },
      MINUTE - (Date.now() % MINUTE) + 10,
    )
  }
  const onVisibilityChange = () => {
    if (document.visibilityState !== "visible") return
    window.clearTimeout(timer)
    onChange()
    schedule()
  }
  schedule()
  document.addEventListener("visibilitychange", onVisibilityChange)
  return () => {
    window.clearTimeout(timer)
    document.removeEventListener("visibilitychange", onVisibilityChange)
  }
}

const currentMinute = () => Math.floor(Date.now() / MINUTE)
const noMinuteOnServer = () => null

type MenubarClockProps = Omit<React.ComponentProps<"time">, "children" | "dateTime"> & {
  /** BCP 47 locale; defaults to the browser's. */
  locale?: string
  /** Defaults to hours and minutes. */
  options?: Intl.DateTimeFormatOptions
}

function MenubarClock({ locale, options, className, "aria-hidden": ariaHidden = true, ...props }: MenubarClockProps) {
  const minute = React.useSyncExternalStore(subscribeToMinutes, currentMinute, noMinuteOnServer)
  const date = minute === null ? null : new Date(minute * MINUTE)

  return (
    <time
      data-slot="menubar-clock"
      dateTime={date?.toISOString()}
      aria-hidden={ariaHidden}
      className={cn(
        "hidden min-w-[6ch] shrink-0 items-center justify-end px-2.5 whitespace-nowrap tabular-nums @md/menubar:flex",
        className,
      )}
      {...props}
    >
      {date ? date.toLocaleTimeString(locale, options ?? { hour: "numeric", minute: "2-digit" }) : " "}
    </time>
  )
}

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarClock,
  MenubarContent,
  MenubarEnd,
  MenubarGroup,
  MenubarIconTrigger,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  type MenubarClockProps,
  type MenubarShortcutProps,
}
