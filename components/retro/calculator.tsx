"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * A desk calculator in the spirit of the classic Calculator desk
 * accessory: a display at the top and a keypad of square, 1px-framed keys
 * that invert while pressed. Put it in a <Window>.
 *
 * - Immediate execution, like a pocket calculator: 2 + 3 * 4 = 20.
 *   Pressing = again repeats the last operation; an operator right after
 *   another one replaces it.
 * - Results are rounded to `maxDigits` significant digits for display, so
 *   0.1 + 0.2 shows 0.3; very large or tiny numbers switch to e-notation.
 * - Keyboard: digits, . (or ,), + - * x /, Enter or = for equals, Esc or
 *   C to clear, E or Delete to clear the entry, Backspace to erase the
 *   last digit. Keys pressed on the keyboard invert on screen too. ⌘C /
 *   Ctrl+C copies the display, pasting a number enters it.
 * - Every key is a real button. Clicking one keeps focus on the display,
 *   so typing carries on; Tab still reaches every key, and Enter or Space
 *   on a focused key presses that key.
 * - Results (after = or a chained operator) are announced politely; digit
 *   entry is not, to keep screen readers quiet while typing.
 */

type CalculatorKey =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "."
  | "+"
  | "-"
  | "*"
  | "/"
  | "="
  | "C"
  | "E"
  | "Backspace"

type Operator = "+" | "-" | "*" | "/"

type CalculatorLabels = {
  /** Name of the whole calculator. */
  calculator: string
  display: string
  /** Spoken names of the keys that are not digits. */
  keys: Record<"." | "+" | "-" | "*" | "/" | "=" | "C" | "E", string>
  /** Shown (and announced) after dividing by zero or overflowing. */
  error: string
  /** Announced after a result, e.g. "equals 42". */
  result: (display: string) => string
}

const DEFAULT_LABELS: CalculatorLabels = {
  calculator: "Calculator",
  display: "Display",
  keys: {
    ".": "decimal point",
    "+": "plus",
    "-": "minus",
    "*": "times",
    "/": "divided by",
    "=": "equals",
    C: "clear",
    E: "clear entry",
  },
  error: "Error",
  result: (display) => `equals ${display}`,
}

type CalculatorState = {
  /** What the display shows, kept as typed ("0.", "12.50"). */
  entry: string
  /** Left operand waiting for the operator. */
  acc: number | null
  op: Operator | null
  /** The next digit starts a new entry. */
  fresh: boolean
  /** For repeated =. */
  last: { op: Operator; operand: number } | null
  error: boolean
}

const INITIAL: CalculatorState = { entry: "0", acc: null, op: null, fresh: true, last: null, error: false }

function apply(a: number, op: Operator, b: number) {
  switch (op) {
    case "+":
      return a + b
    case "-":
      return a - b
    case "*":
      return a * b
    case "/":
      return b === 0 ? Number.NaN : a / b
  }
}

/**
 * Display text for a number: at most `maxDigits` significant digits,
 * without trailing zeros. Rounding away the last binary digits turns
 * 0.30000000000000004 into 0.3. Outside 1e-9…10^maxDigits it uses
 * e-notation ("1.23457e15").
 */
function formatNumber(value: number, maxDigits = 12): string {
  if (!Number.isFinite(value)) return "NaN"
  if (value === 0) return "0"
  const rounded = Number(value.toPrecision(maxDigits))
  const abs = Math.abs(rounded)
  if (abs >= 10 ** maxDigits || abs < 1e-9) {
    const [mantissa, exponent] = rounded.toExponential(Math.max(1, maxDigits - 7)).split("e")
    return `${mantissa.replace(/\.?0+$/, "")}e${exponent.replace("+", "")}`
  }
  const integerDigits = Math.max(1, Math.floor(Math.log10(abs)) + 1)
  const fixed = rounded.toFixed(Math.max(0, Math.min(20, maxDigits - integerDigits)))
  return fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed
}

function press(state: CalculatorState, key: CalculatorKey, maxDigits: number): CalculatorState {
  // After an error only a new number or C gets you going again.
  const base = state.error ? INITIAL : state
  if (state.error && (key === "E" || key === "Backspace" || key === "=" || isOperator(key))) return INITIAL

  const result = (value: number, rest: Partial<CalculatorState>): CalculatorState =>
    Number.isFinite(value)
      ? { ...base, ...rest, entry: formatNumber(value, maxDigits), fresh: true, error: false }
      : { ...INITIAL, error: true }

  if (/^[0-9]$/.test(key)) {
    if (base.fresh) return { ...base, entry: key, fresh: false }
    const digits = base.entry.replace(/[^0-9]/g, "").length
    if (digits >= maxDigits) return base
    return { ...base, entry: base.entry === "0" ? key : base.entry + key }
  }

  switch (key) {
    case ".":
      if (base.fresh) return { ...base, entry: "0.", fresh: false }
      return base.entry.includes(".") ? base : { ...base, entry: `${base.entry}.` }
    case "Backspace": {
      if (base.fresh) return base
      const entry = base.entry.slice(0, -1)
      return { ...base, entry: entry === "" || entry === "-" ? "0" : entry }
    }
    case "C":
      return INITIAL
    case "E":
      return { ...base, entry: "0", fresh: true }
    case "=": {
      const current = Number(base.entry)
      if (base.op !== null && base.acc !== null) {
        return result(apply(base.acc, base.op, current), {
          acc: null,
          op: null,
          last: { op: base.op, operand: current },
        })
      }
      if (base.last) return result(apply(current, base.last.op, base.last.operand), {})
      return { ...base, fresh: true }
    }
    default: {
      // An operator.
      const op = key as Operator
      const current = Number(base.entry)
      // Two operators in a row: the second one wins.
      if (base.fresh && base.op !== null) return { ...base, op }
      if (base.op !== null && base.acc !== null) {
        const value = apply(base.acc, base.op, current)
        return Number.isFinite(value)
          ? result(value, { acc: Number(formatNumber(value, maxDigits)), op, last: null })
          : { ...INITIAL, error: true }
      }
      return { ...base, acc: current, op, fresh: true, last: null }
    }
  }
}

function isOperator(key: string): key is Operator {
  return key === "+" || key === "-" || key === "*" || key === "/"
}

/** Maps KeyboardEvent.key to a calculator key. */
function keyFromEvent(event: React.KeyboardEvent): CalculatorKey | null {
  const { key } = event
  if (/^[0-9]$/.test(key)) return key as CalculatorKey
  switch (key) {
    case ".":
    case ",":
    case "Decimal":
      return "."
    case "+":
    case "-":
    case "*":
    case "/":
      return key
    case "x":
    case "X":
      return "*"
    case "Enter":
    case "=":
      return "="
    case "Escape":
    case "c":
    case "C":
    case "Clear":
      return "C"
    case "e":
    case "E":
    case "Delete":
      return "E"
    case "Backspace":
      return "Backspace"
    default:
      return null
  }
}

type KeySpec = {
  key: Exclude<CalculatorKey, "Backspace">
  column: number
  row: number
  columnSpan?: number
  rowSpan?: number
}

// Four columns, five rows: 0 is two keys wide, + two keys tall.
const KEYPAD: readonly KeySpec[] = [
  { key: "C", column: 1, row: 1 },
  { key: "E", column: 2, row: 1 },
  { key: "=", column: 3, row: 1 },
  { key: "*", column: 4, row: 1 },
  { key: "7", column: 1, row: 2 },
  { key: "8", column: 2, row: 2 },
  { key: "9", column: 3, row: 2 },
  { key: "/", column: 4, row: 2 },
  { key: "4", column: 1, row: 3 },
  { key: "5", column: 2, row: 3 },
  { key: "6", column: 3, row: 3 },
  { key: "-", column: 4, row: 3 },
  { key: "1", column: 1, row: 4 },
  { key: "2", column: 2, row: 4 },
  { key: "3", column: 3, row: 4 },
  { key: "+", column: 4, row: 4, rowSpan: 2 },
  { key: "0", column: 1, row: 5, columnSpan: 2 },
  { key: ".", column: 3, row: 5 },
]

type CalculatorProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Significant digits shown (and accepted while typing). */
  maxDigits?: number
  /** Called with every result (after = or a chained operator). */
  onResult?: (value: number) => void
  labels?: Partial<Omit<CalculatorLabels, "keys">> & { keys?: Partial<CalculatorLabels["keys"]> }
}

function Calculator({
  maxDigits = 12,
  onResult,
  labels: labelsProp,
  className,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: CalculatorProps) {
  const labels = {
    ...DEFAULT_LABELS,
    ...labelsProp,
    keys: { ...DEFAULT_LABELS.keys, ...labelsProp?.keys },
  }
  const [state, setStateValue] = React.useState(INITIAL)
  // The latest state, so key events that arrive before a re-render chain correctly.
  const stateRef = React.useRef(INITIAL)
  const setState = (next: CalculatorState) => {
    stateRef.current = next
    setStateValue(next)
  }
  const [announcement, setAnnouncement] = React.useState("")
  // Keys held on the physical keyboard, shown inverted.
  const [held, setHeld] = React.useState<CalculatorKey | null>(null)
  const displayRef = React.useRef<HTMLOutputElement>(null)
  const display = state.error ? labels.error : state.entry

  const run = (key: CalculatorKey) => {
    const state = stateRef.current
    const next = press(state, key, maxDigits)
    setState(next)
    // A chained operator (2 + 3 +) shows a result too.
    const chained = isOperator(key) && !state.error && !state.fresh && state.op !== null
    if (next.error) setAnnouncement(labels.error)
    else if ((key === "=" && !state.error) || chained) {
      setAnnouncement(labels.result(next.entry))
      onResult?.(Number(next.entry))
    }
  }

  /** Enters a pasted number; false when the text is not a number. */
  const enterNumber = (text: string) => {
    const trimmed = text.trim().replace(",", ".")
    const value = Number(trimmed)
    if (trimmed === "" || !Number.isFinite(value)) return false
    const current = stateRef.current
    const entry = formatNumber(value, maxDigits)
    // E-notation can't be edited digit by digit: the next key starts a new entry instead.
    setState({ ...(current.error ? INITIAL : current), entry, fresh: entry.includes("e") })
    return true
  }

  const copyText = () => (stateRef.current.error ? "" : stateRef.current.entry)

  /*
   * ⌘C / Ctrl+C and ⌘V / Ctrl+V. The calculator has no text selection, so
   * browsers may send the native copy/paste events to <body> instead of
   * here; the async Clipboard API does it directly when it is available,
   * and the onCopy/onPaste handlers below cover the rest.
   */
  const handleClipboardKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.shiftKey) return
    const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard
    const key = event.key.toLowerCase()
    if (key === "c" && clipboard?.writeText && !window.getSelection()?.toString()) {
      event.preventDefault()
      void clipboard.writeText(copyText()).catch(() => {})
    } else if (key === "v" && clipboard?.readText) {
      event.preventDefault()
      void clipboard
        .readText()
        .then(enterNumber)
        .catch(() => {})
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey) return
    if (event.metaKey || event.ctrlKey) return handleClipboardKey(event)
    const target = event.target as HTMLElement
    // Enter or Space on a focused key presses that key (native button behaviour).
    if ((event.key === "Enter" || event.key === " ") && target.closest("[data-slot=calculator-key]")) return
    const key = keyFromEvent(event)
    if (!key) return
    event.preventDefault()
    if (!event.repeat || key === "Backspace") run(key)
    setHeld(key)
  }

  const label = (key: KeySpec["key"]) => (key in labels.keys ? labels.keys[key as keyof CalculatorLabels["keys"]] : key)

  return (
    <div
      role="group"
      aria-label={labels.calculator}
      data-slot="calculator"
      onKeyDown={handleKeyDown}
      onKeyUp={(event) => {
        onKeyUp?.(event)
        setHeld(null)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        setHeld(null)
      }}
      onCopy={(event) => {
        // Nothing selected: copy the display.
        if (window.getSelection()?.toString()) return
        event.preventDefault()
        event.clipboardData.setData("text/plain", copyText())
      }}
      onPaste={(event) => {
        if (enterNumber(event.clipboardData.getData("text/plain"))) event.preventDefault()
      }}
      className={cn("inline-flex flex-col gap-2 bg-paper p-2 text-ink select-none", className)}
      {...props}
    >
      <output
        ref={displayRef}
        tabIndex={0}
        aria-label={labels.display}
        data-slot="calculator-display"
        className={cn(
          "flex h-[22px] items-center justify-end overflow-hidden border border-ink bg-paper px-1.5 font-chrome type-chrome whitespace-nowrap tabular-nums",
          "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
        )}
      >
        {display}
      </output>

      <div className="grid grid-cols-[repeat(4,26px)] grid-rows-[repeat(5,20px)] gap-x-[7px] gap-y-[6px] px-px pb-px">
        {KEYPAD.map(({ key, column, row, columnSpan = 1, rowSpan = 1 }) => {
          const down = held === key
          return (
            <button
              key={key}
              type="button"
              data-slot="calculator-key"
              data-key={key}
              data-pressed={down || undefined}
              data-highlighted={down || undefined}
              aria-label={label(key) === key ? undefined : label(key)}
              aria-keyshortcuts={key === "=" ? "Enter" : key === "C" ? "Escape" : undefined}
              onPointerDown={(event) => {
                // Keep focus on the display, so typing carries on after a click.
                if (event.pointerType === "mouse") {
                  event.preventDefault()
                  displayRef.current?.focus()
                }
              }}
              onClick={() => run(key)}
              className={cn(
                "relative flex cursor-default items-center justify-center border border-ink bg-paper p-0 font-chrome type-chrome text-ink",
                "shadow-[1px_1px_0_var(--s7-black,#000)]",
                "before:absolute before:inset-[-4px] before:content-['']",
                "active:translate-x-px active:translate-y-px active:bg-ink active:text-paper active:shadow-none",
                "data-pressed:translate-x-px data-pressed:translate-y-px data-pressed:bg-ink data-pressed:text-paper data-pressed:shadow-none",
                "focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink focus-visible:outline-dotted",
              )}
              style={{
                gridColumn: `${column} / span ${columnSpan}`,
                gridRow: `${row} / span ${rowSpan}`,
              }}
            >
              {key}
            </button>
          )
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}

export { Calculator, formatNumber, type CalculatorProps, type CalculatorLabels, type CalculatorKey }
