"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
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
 * Forced colours always get the 1-bit look.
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
  if (!key || typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(key)
    return isAppearance(value) ? value : null
  } catch {
    return null
  }
}

function writeStored(key: string | null, value: Appearance) {
  if (!key || typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Private mode or blocked storage: the choice lasts for this page only.
  }
}

// Providers in this page re-read storage when one of them writes it; the
// `storage` event covers other tabs.
const storeListeners = new Set<() => void>()

function subscribeToStore(callback: () => void) {
  storeListeners.add(callback)
  window.addEventListener("storage", callback)
  return () => {
    storeListeners.delete(callback)
    window.removeEventListener("storage", callback)
  }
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
    subscribeToStore,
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
    root.setAttribute("data-s7-appearance", appearance)
    return () => {
      if (previous === null) root.removeAttribute("data-s7-appearance")
      else root.setAttribute("data-s7-appearance", previous)
    }
  }, [appearance, target])

  const setAppearance = React.useCallback(
    (next: Appearance) => {
      setLocal(next)
      writeStored(storageKey, next)
      storeListeners.forEach((listener) => listener())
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
  AppearanceProvider,
  AppearanceToggle,
  useAppearance,
  type Appearance,
  type AppearanceProviderProps,
  type AppearanceToggleProps,
}
