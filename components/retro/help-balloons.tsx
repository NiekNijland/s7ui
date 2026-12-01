"use client"

import * as React from "react"

import { MenubarItem } from "@/components/ui/menubar"
import { BalloonTail, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/*
 * Balloon Help. Off by default; "Show Balloons" in the Help menu turns it
 * on (remembered in localStorage under "s7ui:help-balloons"; change it with
 * `storageKey`). The menu item labels are props (`showLabel`, `hideLabel`). While it is on, hovering or
 * focusing a <Balloon> shows a rounded speech balloon with a pixel tail.
 *
 * - The help text is always linked to its trigger with aria-describedby,
 *   balloons on or off, so screen reader users never miss it.
 * - WCAG 1.4.13: the balloon can be hovered, stays while the trigger is
 *   hovered or focused, and Esc dismisses it.
 * - On touch screens (hover: none) the balloon is drawn inline under the
 *   trigger instead of floating.
 *
 *   <HelpBalloonsProvider>
 *     <Menubar>… <MenubarContent><HelpBalloonsToggle /></MenubarContent> …</Menubar>
 *     <Balloon content="Empties the Trash.">
 *       <Button>Empty Trash</Button>
 *     </Balloon>
 *   </HelpBalloonsProvider>
 */

const DEFAULT_STORAGE_KEY = "s7ui:help-balloons"

/* A tiny store over localStorage, so every provider and tab agrees. */

const listeners = new Set<() => void>()
const memory = new Map<string, boolean>()

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener("storage", onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener("storage", onChange)
  }
}

function readStored(key: string): boolean | null {
  try {
    const value = window.localStorage.getItem(key)
    if (value === "on") return true
    if (value === "off") return false
  } catch {
    // Storage blocked (private mode, sandboxed iframe): fall back to memory.
  }
  return memory.get(key) ?? null
}

function writeStored(key: string, value: boolean) {
  memory.set(key, value)
  try {
    window.localStorage.setItem(key, value ? "on" : "off")
  } catch {
    // Not persisted; the in-memory value still applies to this page.
  }
  for (const listener of listeners) listener()
}

const nothingStoredOnServer = () => null

type HelpBalloonsContextValue = {
  enabled: boolean
  setEnabled: (enabled: boolean) => void
  toggle: () => void
}

const HelpBalloonsContext = React.createContext<HelpBalloonsContextValue | null>(null)

const BALLOONS_OFF: HelpBalloonsContextValue = {
  enabled: false,
  setEnabled: () => {},
  toggle: () => {},
}

type HelpBalloonsProviderProps = {
  children: React.ReactNode
  /** Used when nothing is stored yet. Defaults to off. */
  defaultEnabled?: boolean
  /** Control the state yourself (nothing is stored then). */
  enabled?: boolean
  onEnabledChange?: (enabled: boolean) => void
  /** localStorage key. */
  storageKey?: string
}

function HelpBalloonsProvider({
  children,
  defaultEnabled = false,
  enabled: enabledProp,
  onEnabledChange,
  storageKey = DEFAULT_STORAGE_KEY,
}: HelpBalloonsProviderProps) {
  const stored = React.useSyncExternalStore(subscribe, () => readStored(storageKey), nothingStoredOnServer)
  const enabled = enabledProp ?? stored ?? defaultEnabled
  const controlled = enabledProp !== undefined

  const setEnabled = React.useCallback(
    (next: boolean) => {
      if (!controlled) writeStored(storageKey, next)
      onEnabledChange?.(next)
    },
    [controlled, storageKey, onEnabledChange],
  )

  const value = React.useMemo(
    () => ({ enabled, setEnabled, toggle: () => setEnabled(!enabled) }),
    [enabled, setEnabled],
  )

  return <HelpBalloonsContext.Provider value={value}>{children}</HelpBalloonsContext.Provider>
}

/** Balloon Help state. Outside a provider, balloons are simply off. */
function useHelpBalloons() {
  return React.useContext(HelpBalloonsContext) ?? BALLOONS_OFF
}

type HelpBalloonsToggleProps = Omit<React.ComponentProps<typeof MenubarItem>, "children"> & {
  /**
   * The menu item to render. Defaults to MenubarItem; pass DropdownMenuItem
   * or ContextMenuItem to use it in those menus.
   */
  as?: React.ElementType
  /** Label while balloons are off. */
  showLabel?: React.ReactNode
  /** Label while balloons are on. */
  hideLabel?: React.ReactNode
}

/** The "Show Balloons" / "Hide Balloons" menu item. */
function HelpBalloonsToggle({
  as: Item = MenubarItem,
  showLabel = "Show Balloons",
  hideLabel = "Hide Balloons",
  onSelect,
  ...props
}: HelpBalloonsToggleProps) {
  const { enabled, toggle } = useHelpBalloons()

  return (
    <Item
      data-slot="help-balloons-toggle"
      {...props}
      onSelect={(event: Event) => {
        onSelect?.(event)
        if (!event.defaultPrevented) toggle()
      }}
    >
      {enabled ? hideLabel : showLabel}
    </Item>
  )
}

const balloonClass = "max-w-60 rounded-[12px] px-3 py-2 font-text type-ui"

type BalloonProps = {
  /** The help text. Keep it short and plain: it is also the accessible description. */
  content: React.ReactNode
  /** One focusable element (button, link, input) to explain. */
  children: React.ReactElement
  side?: "top" | "bottom"
  className?: string
}

function Balloon({ content, children, side = "top", className }: BalloonProps) {
  const { enabled } = useHelpBalloons()
  const [open, setOpen] = React.useState(false)
  const descriptionId = `${React.useId()}-balloon`
  const showing = enabled && open

  return (
    <span
      data-slot="balloon"
      data-enabled={enabled}
      className={cn(
        "contents",
        enabled && "[@media(hover:none)]:inline-flex [@media(hover:none)]:flex-col [@media(hover:none)]:items-start",
      )}
    >
      <Tooltip open={showing} onOpenChange={(next) => setOpen(enabled && next)}>
        {/* While the balloon shows, Radix points aria-describedby at it instead. */}
        <TooltipTrigger asChild aria-describedby={showing ? undefined : descriptionId}>
          {children}
        </TooltipTrigger>
        {enabled && (
          <TooltipContent
            side={side}
            align="start"
            alignOffset={-16}
            arrowPadding={14}
            className={cn(balloonClass, "[@media(hover:none)]:hidden", className)}
          >
            {content}
          </TooltipContent>
        )}
      </Tooltip>
      <span
        id={descriptionId}
        hidden={!enabled}
        className={cn(
          "relative mt-[9px] hidden w-fit border border-ink bg-paper text-ink shadow-s7",
          enabled && "[@media(hover:none)]:block",
          balloonClass,
          className,
        )}
      >
        {content}
        <BalloonTail className="absolute bottom-full left-3 rotate-180" />
      </span>
    </span>
  )
}

export {
  Balloon,
  HelpBalloonsProvider,
  HelpBalloonsToggle,
  useHelpBalloons,
  type HelpBalloonsProviderProps,
  type HelpBalloonsToggleProps,
  type BalloonProps,
}
