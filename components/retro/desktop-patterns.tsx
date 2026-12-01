"use client"

import * as React from "react"

import {
  DESKTOP_PATTERNS,
  desktopPatternStyle,
  isDesktopPattern,
  type DesktopPattern,
} from "@/components/retro/desktop"
import { Button } from "@/components/ui/button"
import { Bitmap } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * "Desktop Patterns" control panel: a magnified view of the tile, a
 * preview with ◂ ▸ to step through the patterns, and "Set Desktop
 * Pattern" to apply it (`onChange`).
 *
 * Keyboard and screen-reader users get a real radio group (arrow keys step
 * through the patterns); the ◂ ▸ buttons are its pointer equivalent.
 * Pass `persist` to remember the choice in localStorage, and read it back
 * anywhere with useStoredDesktopPattern().
 */

const DEFAULT_STORAGE_KEY = "s7ui:desktop-pattern"
const CHANGE_EVENT = "s7ui:desktop-pattern-change"

function subscribeStorage(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

function readStored(key: string): DesktopPattern | null {
  try {
    const value = window.localStorage.getItem(key)
    return isDesktopPattern(value) ? value : null
  } catch {
    return null
  }
}

/**
 * The pattern saved by <DesktopPatterns persist>, or `null` before
 * hydration and when nothing is saved. Pair it with <Desktop pattern>.
 */
function useStoredDesktopPattern(key: string = DEFAULT_STORAGE_KEY) {
  const stored = React.useSyncExternalStore(
    subscribeStorage,
    () => readStored(key),
    () => null,
  )
  const save = React.useCallback(
    (pattern: DesktopPattern) => {
      try {
        window.localStorage.setItem(key, pattern)
      } catch {
        // Storage unavailable: the choice lasts until reload via onChange.
      }
      window.dispatchEvent(new Event(CHANGE_EVENT))
    },
    [key],
  )
  return [stored, save] as const
}

const DEFAULT_NAMES: Record<DesktopPattern, string> = {
  gray: "Gray",
  light: "Light gray",
  dark: "Dark gray",
  dots: "Dots",
  diagonal: "Diagonal",
  weave: "Weave",
  bricks: "Bricks",
  none: "None",
}

type DesktopPatternsLabels = {
  title: string
  set: string
  previous: string
  next: string
  names: Partial<Record<DesktopPattern, string>>
}

const DEFAULT_LABELS: Omit<DesktopPatternsLabels, "names"> = {
  title: "Desktop Pattern",
  set: "Set Desktop Pattern",
  previous: "Previous pattern",
  next: "Next pattern",
}

const ARROW_LEFT = ["...#", "..##", ".###", "####", ".###", "..##", "...#"]
const ARROW_RIGHT = ARROW_LEFT.map((row) => [...row].reverse().join(""))

type DesktopPatternsProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** The applied pattern (controlled). */
  value?: DesktopPattern
  defaultValue?: DesktopPattern
  /** Called by "Set Desktop Pattern". */
  onChange?: (pattern: DesktopPattern) => void
  /** Save to localStorage: `true` for the default key, or your own key. */
  persist?: boolean | string
  patterns?: readonly DesktopPattern[]
  labels?: Partial<DesktopPatternsLabels>
}

function DesktopPatterns({
  value,
  defaultValue = "gray",
  onChange,
  persist = false,
  patterns = DESKTOP_PATTERNS,
  labels: labelsProp,
  className,
  ...props
}: DesktopPatternsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const names = { ...DEFAULT_NAMES, ...labelsProp?.names }
  const [stored, save] = useStoredDesktopPattern(typeof persist === "string" ? persist : DEFAULT_STORAGE_KEY)
  const [localApplied, setLocalApplied] = React.useState<DesktopPattern>(defaultValue)
  const [draft, setDraft] = React.useState<DesktopPattern | null>(null)
  const name = React.useId()
  const titleId = React.useId()

  const applied = value ?? (persist ? stored : null) ?? localApplied
  const current = draft ?? applied
  const index = Math.max(0, patterns.indexOf(current))

  const step = (delta: number) => setDraft(patterns[(index + delta + patterns.length) % patterns.length])

  const apply = () => {
    setLocalApplied(current)
    setDraft(null)
    if (persist) save(current)
    onChange?.(current)
  }

  return (
    <div
      data-slot="desktop-patterns"
      className={cn("flex min-w-0 flex-col gap-3 p-3 font-text type-ui text-ink", className)}
      {...props}
    >
      <p id={titleId} className="m-0 font-chrome type-chrome">
        {labels.title}
      </p>

      <div className="flex flex-wrap items-start gap-4">
        {/* Magnified tile: 8×8 bits at 6px each. */}
        <div
          aria-hidden="true"
          className="size-[50px] shrink-0 border border-ink bg-paper"
          style={desktopPatternStyle(current, 6)}
        />

        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => step(-1)}
              className="relative grid size-4 cursor-default place-items-center border-0 bg-transparent p-0 before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-1/2 before:content-[''] active:bg-ink active:text-paper"
            >
              <Bitmap rows={ARROW_LEFT} />
            </button>
            <div
              aria-hidden="true"
              className="h-12 w-20 border border-ink bg-paper"
              style={desktopPatternStyle(current)}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => step(1)}
              className="relative grid size-4 cursor-default place-items-center border-0 bg-transparent p-0 before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-1/2 before:content-[''] active:bg-ink active:text-paper"
            >
              <Bitmap rows={ARROW_RIGHT} />
            </button>
          </div>

          <div
            role="radiogroup"
            aria-labelledby={titleId}
            className="relative rounded-none px-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink has-[:focus-visible]:outline-solid"
          >
            {patterns.map((pattern) => (
              <label key={pattern} className={cn("block text-center", pattern !== current && "sr-only")}>
                <input
                  type="radio"
                  name={name}
                  value={pattern}
                  checked={pattern === current}
                  onChange={() => setDraft(pattern)}
                  className="sr-only"
                />
                {names[pattern]}
                <span aria-hidden="true" className="text-gray-dark">
                  {" "}
                  {index + 1}/{patterns.length}
                </span>
              </label>
            ))}
          </div>

          <Button type="button" size="sm" onClick={apply} disabled={current === applied}>
            {labels.set}
          </Button>
        </div>
      </div>
    </div>
  )
}

export { DesktopPatterns, useStoredDesktopPattern, type DesktopPatternsProps, type DesktopPatternsLabels }
