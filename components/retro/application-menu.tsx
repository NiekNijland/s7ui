"use client"

import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import {
  MenubarContent,
  MenubarIconTrigger,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
} from "@/components/ui/menubar"
import { cn } from "@/lib/utils"

/*
 * The application menu at the right end of the menu bar: its title is the
 * small icon of the active application; the menu lists every running
 * application with a check on the active one, under "Hide <app>", "Hide
 * Others" and "Show All". Put it in <MenubarEnd>.
 *
 *   <MenubarEnd>
 *     <ApplicationMenu apps={apps} activeId="notes" onActivate={…} onHide={…} />
 *   </MenubarEnd>
 *
 * - Data-driven: you keep the list and the hidden flags; the menu calls
 *   onActivate, onHide, onHideOthers and onShowAll. Hide Others and Show
 *   All dim themselves when there is nothing to do.
 * - Hidden applications show a dimmed (dithered) icon.
 * - The apps are radio items (menuitemradio), so screen readers hear
 *   which one is active. Every label can be replaced.
 */

// Fallback small icon: a tiny window with a title bar.
const APP_ICON = [
  "................",
  "................",
  ".##############.",
  ".#oooooooooooo#.",
  ".##############.",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  ".##############.",
  "................",
  "................",
  "................",
]

type ApplicationMenuApp = {
  id: string
  name: string
  /** 16×16 icon. */
  icon?: React.ReactNode
  /** Hidden applications get a dimmed icon. */
  hidden?: boolean
  disabled?: boolean
}

type ApplicationMenuLabels = {
  /** Accessible name of the menu title. */
  trigger: (activeName: string) => string
  hide: (activeName: string) => string
  hideOthers: string
  showAll: string
}

const DEFAULT_LABELS: ApplicationMenuLabels = {
  trigger: (name) => `Application menu: ${name}`,
  hide: (name) => `Hide ${name}`,
  hideOthers: "Hide Others",
  showAll: "Show All",
}

type ApplicationMenuProps = Omit<React.ComponentProps<typeof MenubarMenu>, "children"> & {
  apps: readonly ApplicationMenuApp[]
  activeId: string
  /** An application was chosen from the list. */
  onActivate?: (id: string) => void
  /** "Hide <app>": hide the active application. */
  onHide?: (id: string) => void
  /** "Hide Others": hide all but the active application. */
  onHideOthers?: (id: string) => void
  onShowAll?: () => void
  labels?: Partial<ApplicationMenuLabels>
  /** Classes for the menu title. */
  triggerClassName?: string
  /** Classes for the menu. */
  contentClassName?: string
}

function AppIcon({ icon, dimmed }: { icon?: React.ReactNode; dimmed?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-dimmed={dimmed || undefined}
      className={cn(
        "inline-grid size-4 shrink-0 place-items-center",
        // Every other pixel knocked out: the dimmed look of a hidden app.
        "data-dimmed:[mask-image:var(--s7-pattern-gray)] data-dimmed:[mask-size:8px_8px]",
      )}
    >
      {icon ?? <Bitmap rows={APP_ICON} />}
    </span>
  )
}

function ApplicationMenu({
  apps,
  activeId,
  onActivate,
  onHide,
  onHideOthers,
  onShowAll,
  labels: labelsProp,
  triggerClassName,
  contentClassName,
  ...props
}: ApplicationMenuProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const active = apps.find((app) => app.id === activeId) ?? apps[0]
  const name = active?.name ?? ""
  const othersVisible = apps.some((app) => app.id !== active?.id && !app.hidden)
  const anyHidden = apps.some((app) => app.hidden)

  return (
    <MenubarMenu {...props}>
      <MenubarIconTrigger
        label={labels.trigger(name)}
        data-slot="application-menu-trigger"
        className={cn("px-2", triggerClassName)}
      >
        <AppIcon icon={active?.icon} />
      </MenubarIconTrigger>
      <MenubarContent align="end" data-slot="application-menu-content" className={contentClassName}>
        <MenubarItem disabled={!onHide || !active} onSelect={() => active && onHide?.(active.id)}>
          {labels.hide(name)}
        </MenubarItem>
        <MenubarItem disabled={!onHideOthers || !othersVisible} onSelect={() => active && onHideOthers?.(active.id)}>
          {labels.hideOthers}
        </MenubarItem>
        <MenubarItem disabled={!onShowAll || !anyHidden} onSelect={() => onShowAll?.()}>
          {labels.showAll}
        </MenubarItem>
        <MenubarSeparator />
        <MenubarRadioGroup value={active?.id ?? ""} onValueChange={(id) => onActivate?.(id)}>
          {apps.map((app) => (
            <MenubarRadioItem
              key={app.id}
              value={app.id}
              disabled={app.disabled}
              data-hidden={app.hidden || undefined}
              className="gap-1.5"
            >
              <AppIcon icon={app.icon} dimmed={app.hidden} />
              {app.name}
            </MenubarRadioItem>
          ))}
        </MenubarRadioGroup>
      </MenubarContent>
    </MenubarMenu>
  )
}

export { ApplicationMenu, type ApplicationMenuProps, type ApplicationMenuApp, type ApplicationMenuLabels }
