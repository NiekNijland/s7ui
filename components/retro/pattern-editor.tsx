"use client"

import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * Desktop-pattern editor, as in the General Controls panel: an 8×8
 * "fat bits" grid you click or drag to paint, a preview tile showing the
 * pattern repeated, ◂ ▸ to step through the theme's patterns, and
 * "Set Desktop" to apply it.
 *
 *   <PatternEditor value={pattern} onChange={setPattern} />
 *   <Desktop style={{ "--s7-desktop-pattern": pattern.css }} />
 *
 * A pattern is { bits, css }: eight rows of eight "#" (ink) or "." (empty)
 * characters, and a ready `url("data:image/svg+xml,…")` 8×8 tile with
 * black bits on transparent, like the theme's --s7-pattern-* tiles.
 * patternToCss() and cssToBits() convert between the two.
 *
 * Keyboard: the grid is one tab stop (role="grid"); arrow keys move the
 * cursor, Home/End jump to the ends of a row, Space or Enter turns the
 * dot on or off. Each dot is a toggle button named by row and column.
 * Dragging paints with the colour of the first dot you press, and every
 * drag has a single-click (and keyboard) equivalent.
 */

type PatternBits = readonly string[]

type DesktopPatternValue = {
  /** Eight rows of eight characters: "#" ink, "." empty. */
  bits: string[]
  /** A ready CSS background-image: an 8×8 SVG data URI. */
  css: string
}

type PatternPresetName = "gray" | "light" | "dark" | "dots" | "diagonal" | "weave" | "bricks" | "none"

type PatternPreset = { name: string; bits: PatternBits }

const SIZE = 8

/** The bits of the theme's --s7-pattern-* tiles (and "none"), in theme order. */
const PATTERN_PRESETS: Record<PatternPresetName, PatternBits> = {
  gray: ["#.#.#.#.", ".#.#.#.#", "#.#.#.#.", ".#.#.#.#", "#.#.#.#.", ".#.#.#.#", "#.#.#.#.", ".#.#.#.#"],
  light: ["#...#...", "........", "..#...#.", "........", "#...#...", "........", "..#...#.", "........"],
  dark: ["########", "#.###.##", "########", "###.###.", "########", "#.###.##", "########", "###.###."],
  dots: ["#.......", "........", "........", "........", "....#...", "........", "........", "........"],
  diagonal: [".......#", "......#.", ".....#..", "....#...", "...#....", "..#.....", ".#......", "#......."],
  weave: ["###.#...", "....#...", "....#...", "........", "#...###.", "#.......", "#.......", "........"],
  bricks: ["########", "...#....", "...#....", "...#....", "########", ".......#", ".......#", ".......#"],
  none: ["........", "........", "........", "........", "........", "........", "........", "........"],
}

const PATTERN_PRESET_NAMES: Record<PatternPresetName, string> = {
  gray: "Gray",
  light: "Light gray",
  dark: "Dark gray",
  dots: "Dots",
  diagonal: "Diagonal",
  weave: "Weave",
  bricks: "Bricks",
  none: "None",
}

const DEFAULT_PRESETS: readonly PatternPreset[] = (Object.keys(PATTERN_PRESETS) as PatternPresetName[]).map((key) => ({
  name: PATTERN_PRESET_NAMES[key],
  bits: PATTERN_PRESETS[key],
}))

/* --------------------------------------------------------------- helpers */

/** Pads or trims to 8×8 and maps anything that is not "#" to ".". */
function normalizeBits(bits: PatternBits): string[] {
  return Array.from({ length: SIZE }, (_, y) =>
    Array.from({ length: SIZE }, (_, x) => (bits[y]?.[x] === "#" ? "#" : ".")).join(""),
  )
}

function encodeSvg(svg: string) {
  return svg.replace(/[<>#%"]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
}

/**
 * An 8×8 SVG tile for `background-image`, one CSS px per bit (use
 * `background-size: 8px 8px`). Bits are black unless you pass `color`;
 * empty bits are transparent, so the background colour shows through.
 */
function patternToCss(bits: PatternBits, color?: string): string {
  const rows = normalizeBits(bits)
  let d = ""
  rows.forEach((row, y) => {
    for (let x = 0; x < SIZE; x += 1) {
      if (row[x] !== "#") continue
      let end = x + 1
      while (end < SIZE && row[end] === "#") end += 1
      d += `M${x} ${y}h${end - x}v1h-${end - x}z`
      x = end
    }
  })
  const fill = color ? ` fill='${color.replace(/'/g, "")}'` : ""
  const path = d ? `<path d='${d}'/>` : ""
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8' shape-rendering='crispEdges'${fill}>${path}</svg>`
  return `url("data:image/svg+xml,${encodeSvg(svg)}")`
}

/**
 * Reads the bits back from an 8×8 tile made by patternToCss() or written
 * like the theme's tiles (<rect> elements). Returns null for anything
 * else (other shapes, other sizes, bitmaps).
 */
function cssToBits(css: string): string[] | null {
  // The SVG itself uses single-quoted attributes, so stop at the quote that opened url(...).
  const match = /(?:url\(\s*(["'])?)?data:image\/svg\+xml(?:;charset=[^,;]+)?,([\s\S]+?)(?:\1\s*\)|\)|$)/.exec(css)
  if (!match) return null
  let svg: string
  try {
    svg = decodeURIComponent(match[2])
  } catch {
    return null
  }
  if (!/<svg[^>]*\bwidth=['"]8['"][^>]*\bheight=['"]8['"]/.test(svg)) return null
  const grid = Array.from({ length: SIZE }, () => Array<string>(SIZE).fill("."))
  const paint = (x: number, y: number, width: number, height: number) => {
    for (let row = y; row < Math.min(SIZE, y + height); row += 1)
      for (let col = x; col < Math.min(SIZE, x + width); col += 1) if (row >= 0 && col >= 0) grid[row][col] = "#"
  }
  for (const rect of svg.matchAll(/<rect\b([^>]*)>/g)) {
    const attr = (name: string) => Number(new RegExp(`\\b${name}=['"](\\d+)['"]`).exec(rect[1])?.[1] ?? 0)
    paint(attr("x"), attr("y"), attr("width"), attr("height"))
  }
  for (const path of svg.matchAll(/<path\b[^>]*\bd=['"]([^'"]*)['"]/g)) {
    const segments = path[1].replace(/\s+/g, " ").trim()
    if (!segments) continue
    const segment = /M(\d+) (\d+)h(\d+)v(\d+)h-\d+z/g
    let consumed = 0
    for (const part of segments.matchAll(segment)) {
      paint(Number(part[1]), Number(part[2]), Number(part[3]), Number(part[4]))
      consumed += part[0].length
    }
    if (consumed !== segments.replace(/ (?=[a-zA-Z])/g, "").length) return null
  }
  return grid.map((row) => row.join(""))
}

/** { bits, css } for some bits. */
function toPatternValue(bits: PatternBits, color?: string): DesktopPatternValue {
  const normal = normalizeBits(bits)
  return { bits: normal, css: patternToCss(normal, color) }
}

/** Inline style that repeats a pattern at `scale` CSS px per bit. */
function patternStyle(pattern: PatternBits | DesktopPatternValue | string, scale = 1): React.CSSProperties {
  const css = typeof pattern === "string" ? pattern : "css" in pattern ? pattern.css : patternToCss(pattern)
  return {
    backgroundImage: css,
    backgroundSize: `${SIZE * scale}px ${SIZE * scale}px`,
    imageRendering: "pixelated",
  }
}

function bitsOf(pattern: PatternBits | DesktopPatternValue | undefined): string[] | undefined {
  if (!pattern) return undefined
  return normalizeBits("bits" in pattern ? pattern.bits : pattern)
}

/* ---------------------------------------------------------------- editor */

type PatternEditorLabels = {
  /** Accessible name of the fat-bits grid. */
  grid: string
  /** How to use the grid, read as its description. */
  instructions: string
  /** Name of one dot. Rows and columns count from 1. */
  cell: (row: number, column: number) => string
  preview: string
  previous: string
  next: string
  set: string
  /** Shown instead of a preset name once the bits are edited. */
  custom: string
  /** Summary read with the grid and announced when stepping, e.g. "Gray, 32 of 64 dots". */
  summary: (name: string, count: number) => string
}

const DEFAULT_LABELS: PatternEditorLabels = {
  grid: "Pattern dots",
  instructions: "Arrow keys move, Space turns a dot on or off.",
  cell: (row, column) => `Row ${row}, column ${column}`,
  preview: "Preview",
  previous: "Previous pattern",
  next: "Next pattern",
  set: "Set Desktop",
  custom: "Custom",
  summary: (name, count) => `${name}, ${count} of 64 dots`,
}

const ARROW_LEFT = ["...#", "..##", ".###", "####", ".###", "..##", "...#"]
const ARROW_RIGHT = ARROW_LEFT.map((row) => [...row].reverse().join(""))

const DEFAULT_VALUE = PATTERN_PRESETS.gray

type PatternEditorProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** The applied pattern (controlled): bits, or a { bits, css } value. */
  value?: PatternBits | DesktopPatternValue
  defaultValue?: PatternBits | DesktopPatternValue
  /** Called by "Set Desktop" with { bits, css }. */
  onChange?: (pattern: DesktopPatternValue) => void
  /** Called on every edit and step, before Set Desktop. */
  onDraftChange?: (pattern: DesktopPatternValue) => void
  /** Patterns for ◂ ▸. Defaults to the theme's, plus None. */
  presets?: readonly PatternPreset[]
  /** Colour of the bits in `css` (black by default). */
  color?: string
  /** Hide the "Set Desktop" button (use onDraftChange instead). */
  hideSetButton?: boolean
  labels?: Partial<PatternEditorLabels>
}

function PatternEditor({
  value,
  defaultValue = DEFAULT_VALUE,
  onChange,
  onDraftChange,
  presets = DEFAULT_PRESETS,
  color,
  hideSetButton = false,
  labels: labelsProp,
  className,
  ...props
}: PatternEditorProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [localApplied, setLocalApplied] = React.useState(() => bitsOf(defaultValue) ?? normalizeBits(DEFAULT_VALUE))
  const applied = bitsOf(value) ?? localApplied
  const [draft, setDraft] = React.useState<string[] | null>(null)
  const bits = draft ?? applied
  const [cursor, setCursor] = React.useState({ row: 0, col: 0 })
  const [lastPreset, setLastPreset] = React.useState(-1)
  const [announcement, setAnnouncement] = React.useState("")
  const cellsRef = React.useRef<HTMLDivElement>(null)
  const paint = React.useRef<{ value: string; pointerId: number } | null>(null)
  const descriptionId = React.useId()
  const summaryId = React.useId()

  const key = bits.join("/")
  const presetIndex = presets.findIndex((preset) => normalizeBits(preset.bits).join("/") === key)
  const name = presetIndex >= 0 ? presets[presetIndex].name : labels.custom
  const count = key.split("#").length - 1
  const dirty = key !== applied.join("/")

  // Report drafts after render, so onDraftChange never runs inside a state
  // updater. A new controlled `value` (with no draft) is not an edit.
  const appliedKey = applied.join("/")
  const reported = React.useRef({ key, applied: appliedKey })
  React.useEffect(() => {
    const last = reported.current
    reported.current = { key, applied: appliedKey }
    if (last.key === key) return
    if (draft === null && last.applied !== appliedKey) return
    onDraftChange?.(toPatternValue(bits, color))
    // Only edits matter here; bits and draft are derived alongside key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, appliedKey])

  const setBit = (row: number, col: number, next: string) => {
    setDraft((previous) => {
      const base = previous ?? applied
      if (base[row][col] === next) return previous
      return base.map((line, y) => (y === row ? line.slice(0, col) + next + line.slice(col + 1) : line))
    })
  }

  const focusCell = (row: number, col: number) => {
    setCursor({ row, col })
    cellsRef.current
      ?.querySelector<HTMLElement>(`[data-row="${row}"][data-col="${col}"]`)
      ?.focus({ preventScroll: true })
  }

  const step = (delta: number) => {
    if (!presets.length) return
    const from = presetIndex >= 0 ? presetIndex : lastPreset >= 0 ? lastPreset : delta > 0 ? -1 : 0
    const next = (from + delta + presets.length) % presets.length
    const nextBits = normalizeBits(presets[next].bits)
    setLastPreset(next)
    setDraft(nextBits.join("/") === applied.join("/") ? null : nextBits)
    setAnnouncement(labels.summary(presets[next].name, nextBits.join("").split("#").length - 1))
  }

  const apply = () => {
    const pattern = toPatternValue(bits, color)
    setLocalApplied(pattern.bits)
    setDraft(null)
    onChange?.(pattern)
  }

  const cellFromEvent = (event: React.PointerEvent) => {
    const rect = cellsRef.current?.getBoundingClientRect()
    if (!rect || !rect.width) return null
    const col = Math.floor(((event.clientX - rect.left) / rect.width) * SIZE)
    const row = Math.floor(((event.clientY - rect.top) / rect.height) * SIZE)
    if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return null
    return { row, col }
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const cell = cellFromEvent(event)
    if (!cell) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const next = bits[cell.row][cell.col] === "#" ? "." : "#"
    paint.current = { value: next, pointerId: event.pointerId }
    setBit(cell.row, cell.col, next)
    focusCell(cell.row, cell.col)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!paint.current || paint.current.pointerId !== event.pointerId) return
    const cell = cellFromEvent(event)
    if (cell) setBit(cell.row, cell.col, paint.current.value)
  }

  const endPaint = () => {
    paint.current = null
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const { row, col } = cursor
    const moves: Record<string, [number, number]> = {
      ArrowUp: [Math.max(0, row - 1), col],
      ArrowDown: [Math.min(SIZE - 1, row + 1), col],
      ArrowLeft: [row, Math.max(0, col - 1)],
      ArrowRight: [row, Math.min(SIZE - 1, col + 1)],
      Home: event.ctrlKey ? [0, 0] : [row, 0],
      End: event.ctrlKey ? [SIZE - 1, SIZE - 1] : [row, SIZE - 1],
      PageUp: [0, col],
      PageDown: [SIZE - 1, col],
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    focusCell(move[0], move[1])
  }

  const arrowClass =
    "relative grid size-4 shrink-0 cursor-default place-items-center border-0 bg-transparent p-0 text-ink " +
    "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-[''] " +
    "active:bg-ink active:text-paper focus-visible:outline-offset-1"

  return (
    <div
      data-slot="pattern-editor"
      className={cn("flex flex-wrap items-start gap-4 font-text type-ui text-ink", className)}
      {...props}
    >
      {/* Fat bits: one tab stop, cells are toggle buttons. */}
      <div className="shrink-0 border border-ink bg-paper">
        <div
          ref={cellsRef}
          role="grid"
          aria-label={labels.grid}
          aria-describedby={`${summaryId} ${descriptionId}`}
          data-slot="pattern-editor-grid"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPaint}
          onPointerCancel={endPaint}
          onLostPointerCapture={endPaint}
          onKeyDown={onKeyDown}
          className="flex touch-none flex-col select-none"
        >
          {bits.map((line, row) => (
            <div key={row} role="row" className="flex">
              {[...line].map((bit, col) => {
                const on = bit === "#"
                const isCursor = cursor.row === row && cursor.col === col
                return (
                  <div key={col} role="gridcell" className="flex">
                    <button
                      type="button"
                      data-row={row}
                      data-col={col}
                      tabIndex={isCursor ? 0 : -1}
                      aria-pressed={on}
                      aria-label={labels.cell(row + 1, col + 1)}
                      onFocus={() => {
                        if (!isCursor) setCursor({ row, col })
                      }}
                      onClick={(event) => {
                        // Pointer presses paint on pointerdown; this is Space/Enter.
                        if (event.detail === 0) setBit(row, col, on ? "." : "#")
                      }}
                      className={cn(
                        "relative block size-[10px] cursor-default border-0 p-0",
                        "in-data-[s7-density=comfortable]:size-4 pointer-coarse:size-6",
                        on ? "bg-ink" : "bg-paper",
                        "focus-visible:z-10 focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000),inset_0_0_0_2px_var(--s7-white,#fff)] focus-visible:outline-hidden",
                      )}
                    />
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-1.5">
          <button type="button" aria-label={labels.previous} onClick={() => step(-1)} className={arrowClass}>
            <Bitmap rows={ARROW_LEFT} />
          </button>
          <div
            role="img"
            aria-label={`${labels.preview}: ${name}`}
            data-slot="pattern-editor-preview"
            className="h-12 w-16 border border-ink bg-paper forced-color-adjust-none"
            style={patternStyle(toPatternValue(bits, color))}
          />
          <button type="button" aria-label={labels.next} onClick={() => step(1)} className={arrowClass}>
            <Bitmap rows={ARROW_RIGHT} />
          </button>
        </div>
        <p className="m-0 text-center" aria-hidden="true">
          {name}
        </p>
        <p id={summaryId} className="sr-only">
          {labels.summary(name, count)}
        </p>
        <p id={descriptionId} className="sr-only">
          {labels.instructions}
        </p>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
        {!hideSetButton && (
          <Button type="button" size="sm" onClick={apply} disabled={!dirty}>
            {labels.set}
          </Button>
        )}
      </div>
    </div>
  )
}

export {
  PatternEditor,
  PATTERN_PRESETS,
  PATTERN_PRESET_NAMES,
  patternToCss,
  cssToBits,
  normalizeBits,
  toPatternValue,
  patternStyle,
  type PatternEditorProps,
  type PatternEditorLabels,
  type PatternBits,
  type PatternPreset,
  type PatternPresetName,
  type DesktopPatternValue,
}
