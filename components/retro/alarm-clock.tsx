"use client"

import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { DisclosureTriangle } from "@/components/ui/disclosure"
import { LittleArrows } from "@/components/ui/little-arrows"
import { useReducedMotion } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

/*
 * An alarm clock in the spirit of the classic Alarm Clock desk accessory:
 * a compact strip with the time (seconds ticking), and a small disclosure
 * that opens the date and an alarm row. Put it in a <Window>.
 *
 * - Client-only: the server renders an empty strip, so there is no
 *   hydration mismatch. The time updates on each second boundary, and at
 *   once when the tab becomes visible again.
 * - The alarm field has an hour and a minute part (24-hour), each a
 *   spin button: arrow keys, Page Up/Down (±10), Home/End, or type two
 *   digits. The little arrows beside it (components/ui/little-arrows)
 *   step the part that had focus last, minutes by default.
 * - The alarm clock icon switches the alarm on and off (aria-pressed); it
 *   rings with little lines while on.
 * - When the alarm goes off, `onAlarm` is called (play a sound there if you
 *   want one; the component never makes noise) and the alarm clock icon at
 *   the start of the strip flashes until it is clicked, or the alarm is
 *   switched off. Under prefers-reduced-motion it stays inverted instead of
 *   flashing. The alarm also fires if the tab slept (or its timers were
 *   throttled) through its minute: it rings when the alarm moment falls
 *   between two ticks. Mounting after the alarm time never rings.
 * - `<AlarmClockIcon>` is exported for a menu bar: pass `flashing` to make
 *   it blink like the strip's icon.
 */

/* ---------------------------------------------------------------------------
 * Artwork (original 16×16 drawings)
 * ------------------------------------------------------------------------- */

// An alarm clock: two bells, a knob, a round face and two little feet.
const ALARM_CLOCK = [
  ".###........###.",
  "####...##...####",
  "###...####...###",
  "##..##oooo##..##",
  "...#oooooooo#...",
  "...#ooo#oooo#...",
  "..#oooo#ooooo#..",
  "..#oooo#ooooo#..",
  "..#oooo####oo#..",
  "..#oooooooooo#..",
  "...#oooooooo#...",
  "...#oooooooo#...",
  "....##oooo##....",
  "......####......",
  "....#......#....",
  "...##......##...",
]

// The same clock, ringing: little lines shake off both sides.
const ALARM_CLOCK_RINGING = ALARM_CLOCK.map((row, y) => {
  const marks: Record<number, [string, string]> = { 5: [".#", "#."], 6: ["#.", ".#"], 7: ["#.", ".#"], 8: [".#", "#."] }
  const mark = marks[y]
  return mark ? mark[0] + row.slice(2, 14) + mark[1] : row
})

/** Swaps ink and white, leaving transparent pixels alone. */
const invert = (rows: readonly string[]) =>
  rows.map((row) => row.replace(/[#o]/g, (pixel) => (pixel === "#" ? "o" : "#")))

type AlarmClockIconProps = Omit<BitmapProps, "rows"> & {
  /** Draw the ringing lines. */
  ringing?: boolean
  /** Blink (inverts once a second), e.g. in a menu bar while the alarm rings. */
  flashing?: boolean
}

/** The alarm clock, 16×16. Decorative unless you pass `title`. */
function AlarmClockIcon({ ringing = false, flashing = false, ...props }: AlarmClockIconProps) {
  const rows = ringing ? ALARM_CLOCK_RINGING : ALARM_CLOCK
  return flashing ? (
    <FlashingIcon rows={rows} {...props} />
  ) : (
    <Bitmap data-slot="alarm-clock-icon" rows={rows} {...props} />
  )
}

/** Inverts on even seconds; stays inverted under prefers-reduced-motion. */
function FlashingIcon({ rows, className, ...props }: BitmapProps) {
  const second = useSecond()
  const reduced = useReducedMotion()
  const inverted = reduced || (second ?? 0) % 2 === 0
  return (
    <Bitmap
      data-slot="alarm-clock-icon"
      data-flashing=""
      rows={inverted ? invert(rows) : rows}
      className={cn(inverted && "bg-ink", className)}
      {...props}
    />
  )
}

/* ---------------------------------------------------------------------------
 * Time
 * ------------------------------------------------------------------------- */

const SECOND = 1000

function subscribeToSeconds(onChange: () => void) {
  let timer: number | undefined
  const schedule = () => {
    timer = window.setTimeout(
      () => {
        onChange()
        schedule()
      },
      SECOND - (Date.now() % SECOND) + 5,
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

const currentSecond = () => Math.floor(Date.now() / SECOND)
const noSecondOnServer = () => null

/** The current Unix second on the client, null on the server and during hydration. */
function useSecond() {
  return React.useSyncExternalStore(subscribeToSeconds, currentSecond, noSecondOnServer)
}

/** "07:30" → minutes after midnight (null when malformed). */
function parseAlarm(alarm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(alarm.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null
}

const pad = (value: number) => String(value).padStart(2, "0")
const formatAlarm = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`

/** The most recent moment (ms) the alarm time was reached at or before `now`. */
function lastAlarmMoment(alarmMinutes: number, now: number) {
  const moment = new Date(now)
  moment.setHours(Math.floor(alarmMinutes / 60), alarmMinutes % 60, 0, 0)
  if (moment.getTime() > now) moment.setDate(moment.getDate() - 1)
  return moment.getTime()
}

/* ---------------------------------------------------------------------------
 * Small parts
 * ------------------------------------------------------------------------- */

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [local, setLocal] = React.useState(defaultValue)
  const current = value === undefined ? local : value
  const set = (next: T) => {
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  return [current, set] as const
}

type SegmentProps = {
  value: number
  max: number
  label: string
  onChange: (value: number) => void
  onFocus: () => void
  /** Which way the 24px hit area grows, so the hour and minute areas never overlap. */
  reach: "start" | "end"
}

/** One part of the alarm field (hours or minutes) as a spin button. */
function Segment({ value, max, label, onChange, onFocus, reach }: SegmentProps) {
  // Digits typed so far ("1" while waiting for a second digit).
  const [typed, setTyped] = React.useState("")
  const wrap = (next: number) => ((next % (max + 1)) + max + 1) % (max + 1)

  const onKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    const steps: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }
    if (event.key in steps) {
      event.preventDefault()
      setTyped("")
      onChange(wrap(value + steps[event.key]))
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault()
      setTyped("")
      onChange(event.key === "Home" ? 0 : max)
    } else if (/^[0-9]$/.test(event.key)) {
      event.preventDefault()
      const digits = typed.length >= 2 ? event.key : typed + event.key
      const next = Number(digits)
      if (next <= max) {
        onChange(next)
        setTyped(digits.length >= 2 ? "" : digits)
      } else {
        onChange(Number(event.key))
        setTyped(event.key)
      }
    }
  }

  return (
    <span
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={pad(value)}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={() => setTyped("")}
      className={cn(
        "relative cursor-default px-px tabular-nums focus:bg-highlight focus:text-highlight-foreground focus-visible:outline-hidden",
        // A --s7-target-size hit area (WCAG 2.5.8) that grows away from the other segment.
        "before:absolute before:top-1/2 before:h-(--s7-target-size) before:w-(--s7-target-size) before:-translate-y-1/2 before:content-['']",
        // Minutes start 3px into the colon: the little arrows' own hit area begins 21px to the right.
        reach === "start" ? "before:right-0" : "before:-left-[3px]",
      )}
    >
      {pad(value)}
    </span>
  )
}

/* ---------------------------------------------------------------------------
 * AlarmClock
 * ------------------------------------------------------------------------- */

type AlarmClockLabels = {
  /** Name of the whole accessory. */
  clock: string
  /** The disclosure button (aria-expanded tells whether it is open). */
  settings: string
  date: string
  alarm: string
  hour: string
  minute: string
  increase: string
  decrease: string
  /** The on/off button (aria-pressed tells which). */
  alarmOn: string
  /** The flashing icon while the alarm rings. */
  dismiss: string
  /** Announced when the alarm goes off. */
  ringing: (alarm: string) => string
}

const DEFAULT_LABELS: AlarmClockLabels = {
  clock: "Alarm clock",
  settings: "Date and alarm",
  date: "Date",
  alarm: "Alarm",
  hour: "Alarm hour",
  minute: "Alarm minute",
  increase: "Later",
  decrease: "Earlier",
  alarmOn: "Alarm on",
  dismiss: "Stop the alarm",
  ringing: (alarm) => `Alarm: it is ${alarm}`,
}

type AlarmClockProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Alarm time, 24-hour "HH:MM". */
  alarm?: string
  defaultAlarm?: string
  onAlarmChange?: (alarm: string) => void
  /** Whether the alarm is set. */
  alarmOn?: boolean
  defaultAlarmOn?: boolean
  onAlarmOnChange?: (on: boolean) => void
  /** Whether the date and alarm rows show. */
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  /** Called when the alarm goes off. Play a sound here if you want one. */
  onAlarm?: (alarm: string) => void
  /** BCP 47 locale for the time and date; defaults to the browser's. */
  locale?: string
  /** Defaults to hours, minutes and seconds. */
  timeOptions?: Intl.DateTimeFormatOptions
  /** Defaults to weekday, day, month and year. */
  dateOptions?: Intl.DateTimeFormatOptions
  labels?: Partial<AlarmClockLabels>
}

function AlarmClock({
  alarm: alarmProp,
  defaultAlarm = "07:30",
  onAlarmChange,
  alarmOn: alarmOnProp,
  defaultAlarmOn = false,
  onAlarmOnChange,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  onAlarm,
  locale,
  timeOptions,
  dateOptions,
  labels: labelsProp,
  className,
  ...props
}: AlarmClockProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [alarm, setAlarm] = useControllable(alarmProp, defaultAlarm, onAlarmChange)
  const [alarmOn, setAlarmOn] = useControllable(alarmOnProp, defaultAlarmOn, onAlarmOnChange)
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange)
  const [part, setPart] = React.useState<"hour" | "minute">("minute")
  const second = useSecond()
  const panelId = React.useId()
  const now = second === null ? null : second * SECOND
  const alarmMinutes = parseAlarm(alarm) ?? 0

  // The last tick seen (null before the first client tick). The alarm rings
  // when its moment falls after the previous tick and at or before this one,
  // so throttled timers in a background tab cannot skip it, and mounting
  // after the alarm time does not ring.
  const [lastChecked, setLastChecked] = React.useState<number | null>(null)
  const [ringing, setRinging] = React.useState<number | null>(null)
  if (now !== null && now !== lastChecked) {
    if (lastChecked !== null && now > lastChecked && alarmOn) {
      const due = lastAlarmMoment(alarmMinutes, now)
      if (due > lastChecked && due <= now) setRinging(due)
    }
    setLastChecked(now)
  }

  // Tell the page once per alarm moment (not twice under StrictMode).
  const notified = React.useRef<number | null>(null)
  React.useEffect(() => {
    if (ringing === null || notified.current === ringing) return
    notified.current = ringing
    onAlarm?.(formatAlarm(alarmMinutes))
    // Only when a new alarm moment starts ringing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ringing])

  const updateAlarm = (minutes: number) => {
    setAlarm(formatAlarm(((minutes % 1440) + 1440) % 1440))
  }

  const toggleAlarm = () => {
    const next = !alarmOn
    if (!next) setRinging(null)
    setAlarmOn(next)
  }

  const hours = Math.floor(alarmMinutes / 60)
  const minutes = alarmMinutes % 60
  const date = now === null ? null : new Date(now)
  // A controlled alarmOn switched off from outside also stops the ringing.
  const isRinging = ringing !== null && alarmOn

  return (
    <div
      role="group"
      aria-label={labels.clock}
      data-slot="alarm-clock"
      data-ringing={isRinging || undefined}
      className={cn("inline-flex min-w-44 flex-col bg-paper text-ink select-none", className)}
      {...props}
    >
      <div className="flex h-[22px] items-center gap-1.5 pr-1 pl-2">
        {isRinging && (
          <button
            type="button"
            aria-label={labels.dismiss}
            onClick={() => setRinging(null)}
            className="relative -ml-1 grid size-4 shrink-0 cursor-default place-items-center border-0 bg-transparent p-0 text-ink before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-[''] focus-visible:outline-offset-1"
          >
            <AlarmClockIcon ringing flashing />
          </button>
        )}
        <time
          dateTime={date?.toISOString()}
          data-slot="alarm-clock-time"
          className="min-w-[11ch] flex-1 font-chrome type-chrome whitespace-nowrap tabular-nums"
        >
          {date
            ? date.toLocaleTimeString(locale, timeOptions ?? { hour: "numeric", minute: "2-digit", second: "2-digit" })
            : " "}
        </time>
        <button
          type="button"
          aria-label={labels.settings}
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded(!expanded)}
          className="relative grid size-4 shrink-0 cursor-default place-items-center border-0 bg-transparent p-0 text-ink before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-[''] focus-visible:outline-offset-1 active:[--s7-disclosure-fill:currentColor]"
        >
          <DisclosureTriangle open={expanded} />
        </button>
      </div>

      <div id={panelId} hidden={!expanded} className="border-t border-ink">
        <dl className="m-0 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 px-2 py-1.5 font-text type-ui">
          <dt className="text-gray-dark">{labels.date}</dt>
          <dd className="m-0 font-chrome type-chrome whitespace-nowrap">
            {date
              ? date.toLocaleDateString(
                  locale,
                  dateOptions ?? { weekday: "short", day: "numeric", month: "short", year: "numeric" },
                )
              : " "}
          </dd>
          <dt className="text-gray-dark">{labels.alarm}</dt>
          <dd className="m-0 flex items-center gap-1.5">
            <span
              role="group"
              aria-label={labels.alarm}
              className="inline-flex h-(--s7-control-height) items-center border border-ink px-1 font-chrome type-chrome"
            >
              <Segment
                value={hours}
                max={23}
                label={labels.hour}
                reach="start"
                onChange={(value) => updateAlarm(value * 60 + minutes)}
                onFocus={() => setPart("hour")}
              />
              <span aria-hidden="true">:</span>
              <Segment
                value={minutes}
                max={59}
                label={labels.minute}
                reach="end"
                onChange={(value) => updateAlarm(hours * 60 + value)}
                onFocus={() => setPart("minute")}
              />
            </span>
            <LittleArrows
              excludeFromTabOrder
              incrementLabel={labels.increase}
              decrementLabel={labels.decrease}
              onIncrement={() => updateAlarm(alarmMinutes + (part === "hour" ? 60 : 1))}
              onDecrement={() => updateAlarm(alarmMinutes - (part === "hour" ? 60 : 1))}
            />
            <button
              type="button"
              aria-label={labels.alarmOn}
              aria-pressed={alarmOn}
              onClick={toggleAlarm}
              className="relative ml-auto grid size-[18px] shrink-0 cursor-default place-items-center border-0 bg-transparent p-0 text-ink before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-[''] focus-visible:outline-offset-1 active:bg-ink active:text-paper"
            >
              <AlarmClockIcon ringing={alarmOn} />
            </button>
          </dd>
        </dl>
      </div>

      <p aria-live="assertive" className="sr-only">
        {isRinging ? labels.ringing(formatAlarm(alarmMinutes)) : ""}
      </p>
    </div>
  )
}

export { AlarmClock, AlarmClockIcon, type AlarmClockProps, type AlarmClockLabels, type AlarmClockIconProps }
