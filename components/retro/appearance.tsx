"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { readStoredValue, subscribeToStoredValues, writeStoredValue } from "@/lib/stored-value"
import { cn } from "@/lib/utils"

/*
 * Appearance: the 1-bit look ("bw", the default) or the colour look of a
 * colour screen ("color": gray bevelled title bars, close and zoom boxes,
 * scroll bars and grow box, lavender text selection, a soft gray desktop).
 * The theme does the drawing; this only sets `data-s7-appearance` on
 * <html> (target="document") or on a wrapper <div> (target="wrapper").
 * The choice is kept in localStorage under "s7ui:appearance".
 *
 *   <AppearanceProvider>…<AppearanceToggle />…</AppearanceProvider>
 *   const { appearance, setAppearance } = useAppearance()
 *
 * Without React, set the attribute yourself: <html data-s7-appearance="color">.
 * Forced colours always get the 1-bit look. Add <AppearanceScript /> to the
 * <head> so a stored "color" choice applies before hydration (no flash).
 *
 * target="wrapper" only reaches what renders inside the wrapper: dialogs,
 * menus, popovers, tooltips and toasts portal to <body> and keep the look
 * set on <html>. Use target="document" when those should follow it.
 */

type Appearance = "bw" | "color"

const APPEARANCES: readonly Appearance[] = ["bw", "color"]
const DEFAULT_STORAGE_KEY = "s7ui:appearance"

type AppearanceContextValue = {
  appearance: Appearance
  setAppearance: (appearance: Appearance) => void
  toggleAppearance: () => void
}

const AppearanceContext = React.createContext<AppearanceContextValue | null>(null)

function isAppearance(value: unknown): value is Appearance {
  return typeof value === "string" && (APPEARANCES as readonly string[]).includes(value)
}

function readStored(key: string | null): Appearance | null {
  if (!key) return null
  const value = readStoredValue(key)
  return isAppearance(value) ? value : null
}

/**
 * A tiny inline script that applies the stored appearance to <html> before
 * React hydrates, so a saved "color" choice doesn't flash 1-bit first.
 * Put it in <head> (or first in <body>) with <AppearanceScript />, or inline
 * the string yourself. Add suppressHydrationWarning to your <html>.
 */
function appearanceScript(storageKey: string = DEFAULT_STORAGE_KEY) {
  return `(function(){try{var v=localStorage.getItem(${JSON.stringify(storageKey)});if(v==="color"||v==="bw")document.documentElement.setAttribute("data-s7-appearance",v)}catch(e){}})()`
}

/** The pre-hydration script for the default key, "s7ui:appearance". */
const APPEARANCE_SCRIPT = appearanceScript()

type AppearanceScriptProps = Omit<React.ComponentProps<"script">, "children" | "dangerouslySetInnerHTML"> & {
  /** The provider's storageKey, if you changed it. */
  storageKey?: string
}

/** Renders the pre-hydration script (pass `nonce` under a strict CSP). */
function AppearanceScript({ storageKey = DEFAULT_STORAGE_KEY, ...props }: AppearanceScriptProps) {
  return <script {...props} dangerouslySetInnerHTML={{ __html: appearanceScript(storageKey) }} />
}

type AppearanceProviderProps = {
  children?: React.ReactNode
  /** Controlled appearance. */
  appearance?: Appearance
  /** Initial appearance when nothing is stored. Defaults to "bw". */
  defaultAppearance?: Appearance
  onAppearanceChange?: (appearance: Appearance) => void
  /** localStorage key; null turns persistence off. */
  storageKey?: string | null
  /** Where the attribute goes: <html> (default) or a wrapper <div>. */
  target?: "document" | "wrapper"
  /** Class for the wrapper <div> (target="wrapper" only). */
  className?: string
}

function AppearanceProvider({
  children,
  appearance: appearanceProp,
  defaultAppearance = "bw",
  onAppearanceChange,
  storageKey = DEFAULT_STORAGE_KEY,
  target = "document",
  className,
}: AppearanceProviderProps) {
  // The server (and hydration) render sees no stored value, so both agree;
  // the stored choice is picked up right after.
  const stored = React.useSyncExternalStore(
    subscribeToStoredValues,
    () => readStored(storageKey),
    () => null,
  )
  // The last choice made here, for when storage is off or unavailable.
  const [local, setLocal] = React.useState<Appearance | null>(null)
  const appearance = appearanceProp ?? stored ?? local ?? defaultAppearance

  React.useEffect(() => {
    if (target !== "document") return
    const root = document.documentElement
    const previous = root.getAttribute("data-s7-appearance")
    // Read storage here too: the hydration render can't see it yet, and
    // writing the default first would undo <AppearanceScript /> for a frame.
    const effective = appearanceProp ?? readStored(storageKey) ?? appearance
    root.setAttribute("data-s7-appearance", effective)
    return () => {
      if (previous === null) root.removeAttribute("data-s7-appearance")
      else root.setAttribute("data-s7-appearance", previous)
    }
  }, [appearance, appearanceProp, storageKey, target])

  const setAppearance = React.useCallback(
    (next: Appearance) => {
      setLocal(next)
      if (storageKey) writeStoredValue(storageKey, next)
      onAppearanceChange?.(next)
    },
    [onAppearanceChange, storageKey],
  )

  const value = React.useMemo<AppearanceContextValue>(
    () => ({
      appearance,
      setAppearance,
      toggleAppearance: () => setAppearance(appearance === "color" ? "bw" : "color"),
    }),
    [appearance, setAppearance],
  )

  return (
    <AppearanceContext.Provider value={value}>
      {target === "wrapper" ? (
        <div data-slot="appearance" data-s7-appearance={appearance} className={className}>
          {children}
        </div>
      ) : (
        children
      )}
    </AppearanceContext.Provider>
  )
}

const FALLBACK: AppearanceContextValue = {
  appearance: "bw",
  setAppearance: () => {},
  toggleAppearance: () => {},
}

/** The current appearance and setters. Outside a provider: "bw" and no-ops. */
function useAppearance(): AppearanceContextValue {
  return React.useContext(AppearanceContext) ?? FALLBACK
}

type AppearanceToggleProps = Omit<
  React.ComponentProps<typeof RadioGroup>,
  "value" | "defaultValue" | "onValueChange" | "children"
> & {
  /** Heading and option labels (English by default). */
  labels?: { heading?: string; bw?: string; color?: string }
}

/** "Black & White / Colors" radio buttons, as in a monitors control panel. */
function AppearanceToggle({ labels, className, ...props }: AppearanceToggleProps) {
  const { appearance, setAppearance } = useAppearance()
  const id = React.useId()
  const heading = labels?.heading ?? "Appearance:"
  const options: { value: Appearance; label: string }[] = [
    { value: "bw", label: labels?.bw ?? "Black & White" },
    { value: "color", label: labels?.color ?? "Colors" },
  ]

  return (
    <div data-slot="appearance-toggle" className={cn("grid gap-1", className)}>
      {heading && (
        <p id={`${id}-heading`} className="m-0 font-chrome type-chrome">
          {heading}
        </p>
      )}
      <RadioGroup
        value={appearance}
        onValueChange={(value) => {
          if (isAppearance(value)) setAppearance(value)
        }}
        aria-labelledby={heading ? `${id}-heading` : undefined}
        className="gap-0"
        {...props}
      >
        {options.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem value={option.value} id={`${id}-${option.value}`} />
            <Label htmlFor={`${id}-${option.value}`} className="min-h-(--s7-control-height) pointer-coarse:min-h-11">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

export {
  APPEARANCE_SCRIPT,
  AppearanceProvider,
  AppearanceScript,
  appearanceScript,
  AppearanceToggle,
  useAppearance,
  type Appearance,
  type AppearanceProviderProps,
  type AppearanceScriptProps,
  type AppearanceToggleProps,
}
