"use client"

import * as React from "react"

import { ControlPanel, ControlPanelSection } from "@/components/retro/control-panel"
import {
  PATTERN_PRESETS,
  PatternEditor,
  toPatternValue,
  type DesktopPatternValue,
  type PatternEditorLabels,
} from "@/components/retro/pattern-editor"
import { Bitmap } from "@/components/ui/bitmap"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useReducedMotion } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

/*
 * A General Controls panel in the early-'90s style: the desktop-pattern
 * editor, the rate of insertion point blinking, menu blinking, and the
 * time and date.
 *
 *   const [settings, setSettings] = React.useState(DEFAULT_GENERAL_CONTROLS)
 *   <GeneralControls value={settings} onChange={setSettings} />
 *
 * The pattern changes on "Set Desktop"; the radio groups change at once.
 * The time and date are display only and rendered on the client (the
 * server renders an empty field, so there is no hydration mismatch). The
 * caret preview blinks at the chosen rate, and choosing a menu-blink
 * count blinks a sample menu item that many times; both stay still under
 * prefers-reduced-motion.
 */

type InsertionPointBlink = "slow" | "medium" | "fast"
type MenuBlink = 0 | 1 | 2 | 3

type GeneralControlsValue = {
  pattern: DesktopPatternValue
  insertionPointBlink: InsertionPointBlink
  menuBlink: MenuBlink
}

/** Half a blink period, in ms, for each insertion-point rate. */
const INSERTION_POINT_BLINK_MS: Record<InsertionPointBlink, number> = { slow: 900, medium: 550, fast: 300 }

const DEFAULT_GENERAL_CONTROLS: GeneralControlsValue = {
  pattern: toPatternValue(PATTERN_PRESETS.gray),
  insertionPointBlink: "medium",
  menuBlink: 3,
}

type GeneralControlsLabels = {
  desktopPattern: string
  insertionPointBlink: string
  menuBlink: string
  time: string
  date: string
  blinkRates: Record<InsertionPointBlink, string>
  menuBlinks: Record<MenuBlink, string>
  /** Sample text in the caret preview. */
  sampleText: string
  /** Sample menu item in the menu-blink preview. */
  sampleMenuItem: string
  pattern: Partial<PatternEditorLabels>
}

const DEFAULT_LABELS: GeneralControlsLabels = {
  desktopPattern: "Desktop Pattern",
  insertionPointBlink: "Rate of Insertion Point Blinking",
  menuBlink: "Menu Blinking",
  time: "Time",
  date: "Date",
  blinkRates: { slow: "Slow", medium: "Medium", fast: "Fast" },
  menuBlinks: { 0: "Off", 1: "1", 2: "2", 3: "3" },
  sampleText: "Text",
  sampleMenuItem: "Item",
  pattern: {},
}

/* ---------------------------------------------------------------- icons */

const DESKTOP_ICON = [
  "................................",
  "................................",
  "................................",
  "...##########################...",
  "...#oooooooooooooooooooooooo#...",
  "...#o######################o#...",
  "...#o##o#o#o#o#o#o#o#o#o#o#o#...",
  "...#o#o#o#o#o#o#o#o#o#o#o##o#...",
  "...#o##o###########o#o#o#o#o#...",
  "...#o#o#############o#o#o##o#...",
  "...#o##o#ooooooooo###o#o#o#o#...",
  "...#o#o##ooooooooo##o#o#o##o#...",
  "...#o##o#ooooooooo###o#o#o#o#...",
  "...#o#o##ooooooooo##o#o#o##o#...",
  "...#o##o#############o#o#o#o#...",
  "...#o#o#o###########o#o#o##o#...",
  "...#o##o#o#o#o#o#o#o#o#o#o#o#...",
  "...#o#o#o#o#o#o#o#o#o#o#o##o#...",
  "...#o##o#o#o#o#o#o#o#o#o#o#o#...",
  "...#o#o#o#o#o#o#o#o#o#o#o##o#...",
  "...#o######################o#...",
  "...#oooooooooooooooooooooooo#...",
  "...##########################...",
  "............#oooooo#............",
  "............#oooooo#............",
  "............########............",
  ".........##############.........",
  "........#oooooooooooooo#........",
  "........################........",
  "................................",
  "................................",
  "................................",
]

const CARET_ICON = [
  "................................",
  "................................",
  "................................",
  "................................",
  "....########################....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oo##################oo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oo#######ooooooo####oo#....",
  "....#oooooooooo#####ooooooo#....",
  "....#oooooooooooo#ooooooooo#....",
  "....#oooooooooooo#ooooooooo#....",
  "....#oo#######ooo#ooooooooo#....",
  "....#oooooooooooo#ooooooooo#....",
  "....#oooooooooooo#ooooooooo#....",
  "....#oooooooooooo#ooooooooo#....",
  "....#oo#######ooo#ooo####oo#....",
  "....#oooooooooo#####ooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oo##################oo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....########################....",
  "................................",
  "................................",
  "................................",
  "................................",
]

const MENU_ICON = [
  "................................",
  "................................",
  "................................",
  "................................",
  "..############################..",
  "..#oo########oooooooooooooooo#..",
  "..#oo########oooooooooooooooo#..",
  "..#oo########oooooooooooooooo#..",
  "..#oo########oooooooooooooooo#..",
  "..############################..",
  ".....#oooooooooooooo##..........",
  ".....#oooooooooooooo##..........",
  ".....#o###########oo##.....##...",
  ".....#oooooooooooooo##...##.....",
  ".....#oooooooooooooo##..#.......",
  ".....#oooooooooooooo##..........",
  ".....#o###########oo##..........",
  ".....#oooooooooooooo##..........",
  ".....#################..######..",
  ".....##oooooooooooo###..........",
  ".....#################..........",
  ".....#oooooooooooooo##..........",
  ".....#oooooooooooooo##..#.......",
  ".....#o###########oo##...##.....",
  ".....#oooooooooooooo##.....##...",
  ".....#oooooooooooooo##..........",
  ".....#################..........",
  "......################..........",
  "................................",
  "................................",
  "................................",
  "................................",
]

const CLOCK_ICON = [
  "................................",
  "................................",
  "..............####..............",
  "...........##########...........",
  ".........##oooooooooo##.........",
  ".......##ooooooo#oooooo##.......",
  "......##oo#oooooooooo#oo##......",
  ".....##oooooooo##oooooooo##.....",
  ".....#ooooooooo##ooooooooo#.....",
  "....#oooooooooo##oooooooooo#....",
  "....#o#oooooooo##oooooooo#o#....",
  "...#ooooooooooo##ooooooooooo#...",
  "...#ooooooooooo##ooooooooooo#...",
  "...#ooooooooooo##ooooooooooo#...",
  "..##ooooooooooo##ooooooooooo##..",
  "..##ooooooooooo##ooooooooooo##..",
  "..##o#oooooooooo###ooooooo#o##..",
  "..##ooooooooooooo####ooooooo##..",
  "...#ooooooooooooooo###oooooo#...",
  "...#ooooooooooooooooo#oooooo#...",
  "...#oooooooooooooooooooooooo#...",
  "....#o#oooooooooooooooooo#o#....",
  "....#oooooooooooooooooooooo#....",
  ".....#oooooooooooooooooooo#.....",
  ".....##oooooooooooooooooo##.....",
  "......##oo#oooooooooo#oo##......",
  ".......##ooooooo#oooooo##.......",
  ".........##oooooooooo##.........",
  "...........##########...........",
  "..............####..............",
  "................................",
  "................................",
]

const CALENDAR_ICON = [
  "................................",
  "................................",
  "................................",
  "........###..........###........",
  "........#o#..........#o#........",
  "........#o#..........#o#........",
  "....#####o############o#####....",
  "....#####o############o#####....",
  "....########################....",
  "....########################....",
  "....########################....",
  "....########################....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#o##oo##oo##oo##oo##oo##....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooo#####ooooooooo#....",
  "....#o##oo##o###o###oo##oo##....",
  "....#oooooooo#ooo#ooooooooo#....",
  "....#oooooooo#####ooooooooo#....",
  "....#o##oo##oo##oo##oo##oo##....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#o##oo##oo##oo##oo##oo##....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....########################....",
  "................................",
  "................................",
  "................................",
  "................................",
]

/* -------------------------------------------------------------- helpers */

const subscribeNothing = () => () => {}

/**
 * The current time, ticking every second; null on the server and during
 * hydration. A fixed `now` is also held back until then, because the
 * server formats dates with its own locale and time zone.
 */
function useNow(fixed?: Date) {
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  )
  const [now, setNow] = React.useState<Date | null>(null)
  React.useEffect(() => {
    if (fixed) return
    let timer: number | undefined
    const tick = () => {
      const date = new Date()
      setNow(date)
      timer = window.setTimeout(tick, 1000 - date.getMilliseconds() + 5)
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [fixed])
  return hydrated ? (fixed ?? now) : null
}

/** Local "YYYY-MM-DD" or "HH:MM:SS" for a <time dateTime>. */
function localIso(date: Date, part: "date" | "time") {
  const pad = (number: number) => String(number).padStart(2, "0")
  return part === "date"
    ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    : `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** A sample field with an insertion point blinking at `rate`. Decorative. */
function CaretPreview({ rate, text }: { rate: number; text: string }) {
  const reduced = useReducedMotion()
  const [tick, setTick] = React.useState(0)
  React.useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => setTick((current) => current + 1), rate)
    return () => window.clearInterval(timer)
  }, [rate, reduced])
  const visible = reduced || tick % 2 === 0
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-(--s7-control-height) w-20 items-center border border-ink bg-paper px-1.5 font-text type-ui"
    >
      {text}
      <span className={cn("ml-px inline-block h-3 w-px bg-ink", !visible && "invisible")} />
    </span>
  )
}

/** A sample menu item that blinks `count` times whenever `count` changes. Decorative. */
function MenuBlinkPreview({ count, item }: { count: MenuBlink; item: string }) {
  const reduced = useReducedMotion()
  const [lit, setLit] = React.useState(false)
  // The count already shown: no blink on mount (StrictMode runs the effect
  // twice there) or when only `reduced` changes.
  const shown = React.useRef(count)
  React.useEffect(() => {
    if (shown.current === count) return
    shown.current = count
    const timers: number[] = []
    // Blink, then stay lit briefly, as a chosen item did before its menu closed.
    const steps = reduced ? 0 : count * 2
    for (let index = 0; index <= steps; index += 1) {
      timers.push(window.setTimeout(() => setLit(index % 2 === 0), index * 70))
    }
    timers.push(window.setTimeout(() => setLit(false), steps * 70 + 260))
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [count, reduced])
  return (
    <span aria-hidden="true" className="inline-flex border border-ink bg-paper p-px shadow-s7">
      <span
        className={cn(
          "inline-flex h-(--s7-menu-item-height) w-16 items-center px-2 font-chrome type-chrome",
          lit && "bg-highlight text-highlight-foreground",
        )}
      >
        {item}
      </span>
    </span>
  )
}

/* -------------------------------------------------------------- panel */

type GeneralControlsProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** Draw the outer frame (pass false inside a <Window>). */
  framed?: boolean
  value?: GeneralControlsValue
  defaultValue?: GeneralControlsValue
  onChange?: (value: GeneralControlsValue) => void
  /** Show this moment instead of a live clock (tests, screenshots). */
  now?: Date
  /** Locale for the time and date (the browser's by default). */
  locale?: string
  /** 12- or 24-hour clock (the locale's by default). */
  hour12?: boolean
  labels?: Partial<Omit<GeneralControlsLabels, "blinkRates" | "menuBlinks">> & {
    blinkRates?: Partial<Record<InsertionPointBlink, string>>
    menuBlinks?: Partial<Record<MenuBlink, string>>
  }
}

const BLINK_RATES: readonly InsertionPointBlink[] = ["slow", "medium", "fast"]
const MENU_BLINKS: readonly MenuBlink[] = [0, 1, 2, 3]

function GeneralControls({
  value: valueProp,
  defaultValue = DEFAULT_GENERAL_CONTROLS,
  onChange,
  now: fixedNow,
  locale,
  hour12,
  labels: labelsProp,
  className,
  ...props
}: GeneralControlsProps) {
  const labels: GeneralControlsLabels = {
    ...DEFAULT_LABELS,
    ...labelsProp,
    blinkRates: { ...DEFAULT_LABELS.blinkRates, ...labelsProp?.blinkRates },
    menuBlinks: { ...DEFAULT_LABELS.menuBlinks, ...labelsProp?.menuBlinks },
    pattern: { ...DEFAULT_LABELS.pattern, ...labelsProp?.pattern },
  }
  const [localValue, setLocalValue] = React.useState(defaultValue)
  const value = valueProp ?? localValue
  const now = useNow(fixedNow)

  const update = (patch: Partial<GeneralControlsValue>) => {
    const next = { ...value, ...patch }
    setLocalValue(next)
    onChange?.(next)
  }

  const time = now
    ? new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", second: "2-digit", hour12 }).format(now)
    : ""
  const date = now ? new Intl.DateTimeFormat(locale, { dateStyle: "short" }).format(now) : ""
  const fieldClass =
    "inline-flex h-(--s7-control-height) min-w-24 items-center self-start border border-ink bg-paper px-2 font-chrome type-chrome tabular-nums"

  return (
    <ControlPanel data-slot="general-controls" columns={2} className={className} {...props}>
      <ControlPanelSection icon={<Bitmap rows={DESKTOP_ICON} />} title={labels.desktopPattern} className="row-span-2">
        <PatternEditor value={value.pattern} onChange={(pattern) => update({ pattern })} labels={labels.pattern} />
      </ControlPanelSection>

      <ControlPanelSection icon={<Bitmap rows={CARET_ICON} />} title={labels.insertionPointBlink}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <RadioGroup
            aria-label={labels.insertionPointBlink}
            value={value.insertionPointBlink}
            onValueChange={(next) => update({ insertionPointBlink: next as InsertionPointBlink })}
            className="flex flex-wrap gap-x-3 gap-y-1"
          >
            {BLINK_RATES.map((rate) => (
              <Label key={rate}>
                <RadioGroupItem value={rate} />
                {labels.blinkRates[rate]}
              </Label>
            ))}
          </RadioGroup>
          <CaretPreview rate={INSERTION_POINT_BLINK_MS[value.insertionPointBlink]} text={labels.sampleText} />
        </div>
      </ControlPanelSection>

      <ControlPanelSection icon={<Bitmap rows={MENU_ICON} />} title={labels.menuBlink}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <RadioGroup
            aria-label={labels.menuBlink}
            value={String(value.menuBlink)}
            onValueChange={(next) => update({ menuBlink: Number(next) as MenuBlink })}
            className="flex flex-wrap gap-x-3 gap-y-1"
          >
            {MENU_BLINKS.map((count) => (
              <Label key={count}>
                <RadioGroupItem value={String(count)} />
                {labels.menuBlinks[count]}
              </Label>
            ))}
          </RadioGroup>
          <MenuBlinkPreview count={value.menuBlink} item={labels.sampleMenuItem} />
        </div>
      </ControlPanelSection>

      <ControlPanelSection icon={<Bitmap rows={CLOCK_ICON} />} title={labels.time}>
        <time dateTime={now ? localIso(now, "time") : undefined} className={fieldClass}>
          {time}
        </time>
      </ControlPanelSection>

      <ControlPanelSection icon={<Bitmap rows={CALENDAR_ICON} />} title={labels.date}>
        <time dateTime={now ? localIso(now, "date") : undefined} className={fieldClass}>
          {date}
        </time>
      </ControlPanelSection>
    </ControlPanel>
  )
}

export {
  GeneralControls,
  DEFAULT_GENERAL_CONTROLS,
  INSERTION_POINT_BLINK_MS,
  type GeneralControlsProps,
  type GeneralControlsValue,
  type GeneralControlsLabels,
  type InsertionPointBlink,
  type MenuBlink,
}
