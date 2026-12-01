"use client"

import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/*
 * "Little arrows": the small up/down stepper beside a number field, as in
 * the date, time and memory control panels. A 13×23 drawing of two
 * stacked buttons with rounded outer corners. A half inverts while it is
 * pressed and, held down, repeats (after 400ms, then every 60ms) for as
 * long as the pointer stays on it; the pointer is captured, so sliding
 * off pauses and sliding back resumes, as the original did.
 *
 * - <LittleArrows> on its own: two real buttons ("Increase"/"Decrease",
 *   overridable), each also stepping with ↑/↓. A transparent `before:`
 *   area makes each half a `--s7-target-size` target.
 * - <NumberStepper>: a text field with role="spinbutton" plus little
 *   arrows. ↑/↓ step, PageUp/PageDown take a large step, Home/End jump to
 *   min/max; typed text is committed on Enter or blur. The arrows stay
 *   out of the Tab order there, since the field does the same with keys.
 */

const REPEAT_DELAY = 400
const REPEAT_INTERVAL = 60

// Original drawing. Top half: rounded top, 10 rows inside, a 7px triangle.
const UP_HALF = [
  ".###########.",
  "#ooooooooooo#",
  "#ooooooooooo#",
  "#ooooooooooo#",
  "#ooooo#ooooo#",
  "#oooo###oooo#",
  "#ooo#####ooo#",
  "#oo#######oo#",
  "#ooooooooooo#",
  "#ooooooooooo#",
  "#ooooooooooo#",
]

// Bottom half: the shared middle line, 10 rows inside, rounded bottom.
const DOWN_HALF = [
  "#############",
  "#ooooooooooo#",
  "#ooooooooooo#",
  "#ooooooooooo#",
  "#oo#######oo#",
  "#ooo#####ooo#",
  "#oooo###oooo#",
  "#ooooo#ooooo#",
  "#ooooooooooo#",
  "#ooooooooooo#",
  "#ooooooooooo#",
  ".###########.",
]

/** Swaps ink and white inside the frame: the pressed half. */
function invertInside(rows: readonly string[], first: number, last: number) {
  return rows.map((row, y) =>
    y < first || y > last
      ? row
      : row[0] +
        [...row.slice(1, -1)].map((char) => (char === "#" ? "o" : char === "o" ? "#" : char)).join("") +
        row.at(-1),
  )
}

const UP_PRESSED = invertInside(UP_HALF, 1, 10)
const DOWN_PRESSED = invertInside(DOWN_HALF, 1, 10)

type Direction = "up" | "down"

/** A press that steps once, then repeats while held and the pointer is on the button. */
function useAutoRepeat(step: () => void, disabled: boolean) {
  const stepRef = React.useRef(step)
  const timer = React.useRef<number | null>(null)
  const inside = React.useRef(false)
  const [pressed, setPressed] = React.useState(false)

  const disabledRef = React.useRef(disabled)
  React.useEffect(() => {
    stepRef.current = step
    disabledRef.current = disabled
  })

  const stop = React.useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
    inside.current = false
    setPressed(false)
  }, [])

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  const handlers = {
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0 || disabled) return
      // Keeps focus where it is (e.g. in the number field) and stops text selection.
      event.preventDefault()
      event.currentTarget.setPointerCapture(event.pointerId)
      inside.current = true
      setPressed(true)
      stepRef.current()
      const tick = (delay: number) => {
        timer.current = window.setTimeout(() => {
          // Hitting min/max disables the button mid-press: stop repeating.
          if (disabledRef.current) return stop()
          if (inside.current) stepRef.current()
          tick(REPEAT_INTERVAL)
        }, delay)
      }
      tick(REPEAT_DELAY)
    },
    onPointerMove: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (timer.current === null) return
      const rect = event.currentTarget.getBoundingClientRect()
      const over =
        event.clientX >= rect.left &&
        event.clientX < rect.right &&
        event.clientY >= rect.top &&
        event.clientY < rect.bottom
      if (over === inside.current) return
      inside.current = over
      setPressed(over)
    },
    onPointerUp: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      stop()
    },
    onPointerCancel: stop,
    onLostPointerCapture: stop,
  }

  return { pressed: pressed && !disabled, handlers }
}

type ArrowButtonProps = Omit<React.ComponentProps<"button">, "onClick" | "children"> & {
  direction: Direction
  onStep: () => void
  label: string
}

function ArrowButton({ direction, onStep, label, disabled = false, className, onKeyDown, ...props }: ArrowButtonProps) {
  const { pressed, handlers } = useAutoRepeat(onStep, disabled)
  const up = direction === "up"
  const rows = up ? (pressed ? UP_PRESSED : UP_HALF) : pressed ? DOWN_PRESSED : DOWN_HALF

  return (
    <button
      type="button"
      data-slot={up ? "little-arrows-increment" : "little-arrows-decrement"}
      data-pressed={pressed ? "true" : undefined}
      aria-label={label}
      disabled={disabled}
      {...handlers}
      // Pointer presses step in onPointerDown; a click with detail 0 is Enter/Space.
      onClick={(event) => {
        if (event.detail === 0) onStep()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault()
          ;(
            event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(
              `[data-slot=little-arrows-${event.key === "ArrowUp" ? "increment" : "decrement"}]:not(:disabled)`,
            ) ?? event.currentTarget
          ).click()
        }
      }}
      className={cn(
        "relative block shrink-0 cursor-default touch-none border-0 bg-transparent p-0 leading-none text-ink",
        "before:absolute before:left-1/2 before:h-(--s7-target-size) before:w-(--s7-target-size) before:-translate-x-1/2 before:content-['']",
        up ? "before:bottom-0" : "before:top-0",
        "focus-visible:outline-offset-1 disabled:text-gray-mid",
        className,
      )}
      {...props}
    >
      <Bitmap rows={rows} className="block" />
    </button>
  )
}

type LittleArrowsProps = Omit<React.ComponentProps<"div">, "children"> & {
  onIncrement?: () => void
  onDecrement?: () => void
  disabled?: boolean
  /** Dims only the up arrow, e.g. at the maximum. */
  incrementDisabled?: boolean
  /** Dims only the down arrow, e.g. at the minimum. */
  decrementDisabled?: boolean
  incrementLabel?: string
  decrementLabel?: string
  /** Leave the arrows out of the Tab order (when a field handles the keys). */
  excludeFromTabOrder?: boolean
  /** Id of the field the arrows change (aria-controls). */
  controls?: string
}

function LittleArrows({
  onIncrement,
  onDecrement,
  disabled = false,
  incrementDisabled = false,
  decrementDisabled = false,
  incrementLabel = "Increase",
  decrementLabel = "Decrease",
  excludeFromTabOrder = false,
  controls,
  className,
  ...props
}: LittleArrowsProps) {
  return (
    <div
      data-slot="little-arrows"
      data-disabled={disabled ? "true" : undefined}
      className={cn("inline-flex w-[13px] shrink-0 flex-col", className)}
      {...props}
    >
      <ArrowButton
        direction="up"
        label={incrementLabel}
        onStep={() => onIncrement?.()}
        disabled={disabled || incrementDisabled}
        tabIndex={excludeFromTabOrder ? -1 : undefined}
        aria-controls={controls}
      />
      <ArrowButton
        direction="down"
        label={decrementLabel}
        onStep={() => onDecrement?.()}
        disabled={disabled || decrementDisabled}
        tabIndex={excludeFromTabOrder ? -1 : undefined}
        aria-controls={controls}
      />
    </div>
  )
}

type NumberStepperProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step" | "children"
> & {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Step for PageUp/PageDown. Defaults to 10 steps. */
  largeStep?: number
  /** How the number reads in the field (and to screen readers via aria-valuetext). */
  format?: (value: number) => string
  /** Turns typed text back into a number; return null to reject it. */
  parse?: (text: string) => number | null
  incrementLabel?: string
  decrementLabel?: string
  /** Classes for the field; `className` styles the wrapper. */
  inputClassName?: string
}

function defaultParse(text: string) {
  const number = Number(text.trim().replace(",", "."))
  return text.trim() === "" || Number.isNaN(number) ? null : number
}

/** Rounds away float noise (0.1 + 0.2) to the step's decimals. */
function roundToStep(value: number, step: number) {
  const decimals = (String(step).split(".")[1] ?? "").length
  return Number(value.toFixed(decimals))
}

function NumberStepper({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep,
  format = String,
  parse = defaultParse,
  incrementLabel = "Increase",
  decrementLabel = "Decrease",
  disabled,
  readOnly,
  className,
  inputClassName,
  id,
  onKeyDown,
  onBlur,
  ...props
}: NumberStepperProps) {
  const autoId = React.useId()
  const fieldId = id ?? autoId
  const [innerValue, setInnerValue] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState<string | null>(null)
  const value = valueProp ?? innerValue

  const clamp = (next: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next))

  const set = (next: number) => {
    // Round first, then clamp, so an off-grid min/max is never exceeded.
    const clamped = clamp(roundToStep(next, step))
    setDraft(null)
    if (clamped === value) return
    if (valueProp === undefined) setInnerValue(clamped)
    onValueChange?.(clamped)
  }

  /** The value the field shows: a pending edit wins over the stored value. */
  const current = () => {
    if (draft === null) return value
    return parse(draft) ?? value
  }

  const stepBy = (delta: number) => {
    if (disabled || readOnly) return
    set(current() + delta)
  }

  const commitDraft = () => {
    if (draft === null) return
    const parsed = parse(draft)
    if (parsed === null) setDraft(null)
    else set(parsed)
  }

  const big = largeStep ?? step * 10

  return (
    <div data-slot="number-stepper" className={cn("inline-flex items-center gap-1.5", className)}>
      <Input
        id={fieldId}
        type="text"
        role="spinbutton"
        inputMode="decimal"
        autoComplete="off"
        data-slot="number-stepper-input"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={format === String ? undefined : format(value)}
        disabled={disabled}
        readOnly={readOnly}
        value={draft ?? format(value)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => {
          commitDraft()
          onBlur?.(event)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          const keys: Record<string, () => void> = {
            ArrowUp: () => stepBy(step),
            ArrowDown: () => stepBy(-step),
            PageUp: () => stepBy(big),
            PageDown: () => stepBy(-big),
            Enter: commitDraft,
          }
          if (min !== undefined) keys.Home = () => !readOnly && set(min)
          if (max !== undefined) keys.End = () => !readOnly && set(max)
          if (event.key === "Escape" && draft !== null) {
            event.preventDefault()
            setDraft(null)
            return
          }
          const action = keys[event.key]
          if (!action) return
          event.preventDefault()
          action()
        }}
        className={cn("w-14 tabular-nums", inputClassName)}
        {...props}
      />
      <LittleArrows
        controls={fieldId}
        excludeFromTabOrder
        disabled={disabled || readOnly}
        incrementDisabled={max !== undefined && value >= max}
        decrementDisabled={min !== undefined && value <= min}
        incrementLabel={incrementLabel}
        decrementLabel={decrementLabel}
        onIncrement={() => stepBy(step)}
        onDecrement={() => stepBy(-step)}
      />
    </div>
  )
}

export { LittleArrows, NumberStepper, type LittleArrowsProps, type NumberStepperProps }
