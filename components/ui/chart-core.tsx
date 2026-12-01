"use client"

import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * The shared parts of the chart kit (see chart.tsx): patterns and colours,
 * the config context, the 1-bit raster, swatches, the legend, the tooltip
 * box, the hidden data table and small hooks. Installed with the chart
 * item; import from "@/components/ui/chart".
 */

/* ------------------------------------------------------------------------ *
 * Patterns and colours
 * ------------------------------------------------------------------------ */

type ChartPattern =
  | "solid"
  | "dark"
  | "gray"
  | "light"
  | "dots"
  | "diagonal"
  | "diagonal-reverse"
  | "horizontal"
  | "vertical"
  | "grid"
  | "weave"
  | "bricks"
  | "white"

function tile(test: (x: number, y: number) => boolean): string[] {
  return Array.from({ length: 8 }, (_, y) => Array.from({ length: 8 }, (_, x) => (test(x, y) ? "#" : ".")).join(""))
}

const lightBit = (x: number, y: number) => (y % 2 === 0 ? x % 4 === 0 : x % 4 === 2)

/** The 8×8 tiles, one character per bit ("#" on). */
const CHART_PATTERN_TILES: Record<ChartPattern, readonly string[]> = {
  solid: tile(() => true),
  dark: tile((x, y) => !lightBit(x, y)),
  gray: tile((x, y) => (x + y) % 2 === 0),
  light: tile(lightBit),
  dots: tile((x, y) => (y % 4 === 0 && x % 4 === 0) || (y % 4 === 2 && x % 4 === 2)),
  diagonal: tile((x, y) => (x + y) % 4 === 3),
  "diagonal-reverse": tile((x, y) => (x - y + 8) % 4 === 0),
  horizontal: tile((_, y) => y % 2 === 0),
  vertical: tile((x) => x % 2 === 0),
  grid: tile((x, y) => x % 4 === 0 || y % 4 === 0),
  weave: tile(
    (x, y) => (y === 0 && x < 3) || (y === 4 && x >= 4 && x < 7) || (x === 4 && y < 3) || (x === 0 && y >= 4 && y < 7),
  ),
  bricks: tile((x, y) => y === 0 || y === 4 || (x === 3 && y < 4) || (x === 7 && y > 4)),
  white: tile(() => false),
}

/** Patterns handed out in order to series (and pie slices) without one. */
const CHART_DEFAULT_PATTERNS: readonly ChartPattern[] = [
  "solid",
  "gray",
  "white",
  "diagonal",
  "dark",
  "light",
  "grid",
  "bricks",
  "horizontal",
  "dots",
]

const INK = "var(--s7-black, #000)"
const PAPER = "var(--s7-white, #fff)"

/** The 16-colour palette by name. Any other string is used as a CSS colour. */
const CHART_COLORS = {
  black: INK,
  white: PAPER,
  "gray-light": "var(--s7-gray-light, #c0c0c0)",
  gray: "var(--s7-gray, #808080)",
  "gray-dark": "var(--s7-gray-dark, #404040)",
  yellow: "var(--s7-yellow, #fcf305)",
  orange: "var(--s7-orange, #ff6402)",
  red: "var(--s7-red, #dd0806)",
  magenta: "var(--s7-magenta, #f20884)",
  purple: "var(--s7-purple, #4600a5)",
  blue: "var(--s7-blue, #0000d4)",
  cyan: "var(--s7-cyan, #02abea)",
  green: "var(--s7-green, #1fb714)",
  "dark-green": "var(--s7-dark-green, #006411)",
  brown: "var(--s7-brown, #562c05)",
  tan: "var(--s7-tan, #90713a)",
} as const

type ChartColor = keyof typeof CHART_COLORS | (string & {})

function resolveColor(color: ChartColor | undefined) {
  if (!color) return INK
  return (CHART_COLORS as Record<string, string>)[color] ?? color
}

/* ------------------------------------------------------------------------ *
 * Series and config
 * ------------------------------------------------------------------------ */

type ChartSeries = {
  /** Field in each data row. */
  key: string
  /** Name in the legend, tooltip and table. Defaults to the key. */
  label?: string
  pattern?: ChartPattern
  color?: ChartColor
}

/** shadcn-style config: series (or pie slices) by key. */
type ChartConfig = Record<string, Omit<ChartSeries, "key">>

type ResolvedSeries = {
  key: string
  label: string
  pattern: ChartPattern
  color: string
  index: number
}

type ChartContextValue = { config: ChartConfig }

const ChartContext = React.createContext<ChartContextValue | null>(null)

/** The nearest ChartContainer's config (an empty config outside one). */
function useChart(): ChartContextValue {
  return React.useContext(ChartContext) ?? { config: {} }
}

function resolveStyle(entry: Omit<ChartSeries, "key"> | undefined, index: number) {
  const pattern =
    entry?.pattern ?? (entry?.color ? "solid" : CHART_DEFAULT_PATTERNS[index % CHART_DEFAULT_PATTERNS.length])
  return { pattern, color: resolveColor(entry?.color) }
}

function resolveSeries(
  series: readonly ChartSeries[] | undefined,
  config: ChartConfig,
  data: readonly object[],
  xKey: string,
): ResolvedSeries[] {
  const list: ChartSeries[] = series
    ? [...series]
    : Object.keys(config).length > 0
      ? Object.keys(config).map((key) => ({ key }))
      : Object.keys(data[0] ?? {})
          .filter((key) => key !== xKey && typeof (data[0] as Record<string, unknown>)[key] === "number")
          .map((key) => ({ key }))
  return list.map((entry, index) => {
    const merged = { ...config[entry.key], ...stripUndefined(entry) }
    return { key: entry.key, label: merged.label ?? entry.key, index, ...resolveStyle(merged, index) }
  })
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>
}

function readNumber(row: object, key: string) {
  const value = Number((row as Record<string, unknown>)[key])
  return Number.isFinite(value) ? value : 0
}

const defaultNumberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
const formatNumber = (value: number) => defaultNumberFormat.format(value)

/* ------------------------------------------------------------------------ *
 * The 1-bit raster: a framebuffer of fill indices, written out as paths
 * ------------------------------------------------------------------------ */

class Raster {
  readonly fills: string[] = [""]
  readonly cells: Uint16Array
  readonly width: number
  readonly height: number

  constructor(width: number, height: number) {
    this.width = width
    this.height = height
    this.cells = new Uint16Array(Math.max(0, width * height))
  }

  fill(fill: string) {
    let index = this.fills.indexOf(fill)
    if (index === -1) {
      index = this.fills.length
      this.fills.push(fill)
    }
    return index
  }

  set(x: number, y: number, fill: number) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return
    this.cells[y * this.width + x] = fill
  }

  get(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0
    return this.cells[y * this.width + x]
  }

  rect(x: number, y: number, w: number, h: number, fill: number) {
    const x0 = Math.max(0, x)
    const y0 = Math.max(0, y)
    const x1 = Math.min(this.width, x + w)
    const y1 = Math.min(this.height, y + h)
    for (let row = y0; row < y1; row += 1) this.cells.fill(fill, row * this.width + x0, row * this.width + x1)
  }

  /** Bresenham line with a square pen and an optional dash (on/off pixel counts). */
  line(x0: number, y0: number, x1: number, y1: number, fill: number, pen = 1, dash?: readonly number[]) {
    const dx = Math.abs(x1 - x0)
    const dy = -Math.abs(y1 - y0)
    const sx = x0 < x1 ? 1 : -1
    const sy = y0 < y1 ? 1 : -1
    const offset = Math.floor((pen - 1) / 2)
    const period = dash ? dash.reduce((sum, part) => sum + part, 0) : 0
    let err = dx + dy
    let x = x0
    let y = y0
    let step = 0
    for (;;) {
      if (!dash || dashOn(dash, step % period)) this.rect(x - offset, y - offset, pen, pen, fill)
      step += 1
      if (x === x1 && y === y1) break
      const e2 = 2 * err
      if (e2 >= dy) {
        err += dy
        x += sx
      }
      if (e2 <= dx) {
        err += dx
        y += sy
      }
    }
  }

  /** Stamps a bitmap: "#" in `ink`, "o" in `paper`, anything else transparent. */
  stamp(rows: readonly string[], x: number, y: number, ink: number, paper: number) {
    rows.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx += 1) {
        if (row[dx] === "#") this.set(x + dx, y + dy, ink)
        else if (row[dx] === "o") this.set(x + dx, y + dy, paper)
      }
    })
  }

  /** One path per fill, merging horizontal runs. */
  paths() {
    const out = new Map<number, string[]>()
    for (let y = 0; y < this.height; y += 1) {
      let x = 0
      const row = y * this.width
      while (x < this.width) {
        const fill = this.cells[row + x]
        let end = x + 1
        while (end < this.width && this.cells[row + end] === fill) end += 1
        if (fill !== 0) {
          const parts = out.get(fill) ?? []
          parts.push(`M${x} ${y}h${end - x}v1h-${end - x}z`)
          out.set(fill, parts)
        }
        x = end
      }
    }
    return [...out.entries()].map(([fill, parts]) => ({ fill: this.fills[fill], d: parts.join("") }))
  }
}

function dashOn(dash: readonly number[], position: number) {
  let at = 0
  for (let i = 0; i < dash.length; i += 1) {
    at += dash[i]
    if (position < at) return i % 2 === 0
  }
  return true
}

function tilePath(rows: readonly string[]) {
  let d = ""
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) if (row[x] === "#") d += `M${x} ${y}h1v1h-1z`
  })
  return d
}

/** <pattern> defs for the series patterns (paper ground, bits in the series colour). */
function PatternDefs({ id, styles }: { id: string; styles: readonly { pattern: ChartPattern; color: string }[] }) {
  return (
    <defs>
      {styles.map((style, index) => (
        <pattern key={index} id={`${id}-p${index}`} width={8} height={8} patternUnits="userSpaceOnUse">
          <rect width={8} height={8} fill={PAPER} />
          <path d={tilePath(CHART_PATTERN_TILES[style.pattern])} fill={style.color} />
        </pattern>
      ))}
    </defs>
  )
}

function RasterPaths({ raster }: { raster: Raster }) {
  return (
    <>
      {raster.paths().map((path) => (
        <path key={path.fill} d={path.d} fill={path.fill} />
      ))}
    </>
  )
}

/* ------------------------------------------------------------------------ *
 * Markers, swatches, legend, tooltip, table
 * ------------------------------------------------------------------------ */

// 7×7 point markers, one per line series in turn.
const MARKERS: readonly (readonly string[])[] = [
  ["#######", "#######", "#######", "#######", "#######", "#######", "#######"],
  ["#######", "#ooooo#", "#ooooo#", "#ooooo#", "#ooooo#", "#ooooo#", "#######"],
  ["...#...", "..###..", ".#####.", "#######", ".#####.", "..###..", "...#..."],
  ["..###..", ".#ooo#.", "#ooooo#", "#ooooo#", "#ooooo#", ".#ooo#.", "..###.."],
  ["...#...", "...#...", "..###..", "..###..", ".#####.", ".#####.", "#######"],
  ["...#...", "..#o#..", "..#o#..", ".#ooo#.", ".#ooo#.", "#ooooo#", "#######"],
]

// Line styles per series in turn: solid, dashed, dotted, dash-dot.
const LINE_DASHES: readonly (readonly number[] | undefined)[] = [undefined, [5, 3], [1, 2], [6, 2, 1, 2]]

function swatchRows(pattern: ChartPattern, size = 12) {
  const tileRows = CHART_PATTERN_TILES[pattern]
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) =>
      x === 0 || y === 0 || x === size - 1 || y === size - 1 ? "#" : tileRows[y % 8][x % 8] === "#" ? "x" : "o",
    ).join(""),
  )
}

function lineSwatchRows(index: number) {
  const dash = LINE_DASHES[index % LINE_DASHES.length]
  const marker = MARKERS[index % MARKERS.length]
  const width = 21
  const line = Array.from({ length: width }, (_, x) =>
    !dash || dashOn(dash, x % dash.reduce((a, b) => a + b, 0)) ? "x" : ".",
  )
  return Array.from({ length: 7 }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      const mx = x - 7
      if (mx >= 0 && mx < 7 && marker[y][mx] !== ".") return marker[y][mx] === "#" ? "x" : "o"
      return y === 3 ? line[x] : "."
    }).join(""),
  )
}

type ChartSwatchProps = Omit<BitmapProps, "rows" | "palette"> & {
  pattern?: ChartPattern
  color?: ChartColor
  /** "fill" draws a framed pattern square; "line" a line sample with the nth marker. */
  variant?: "fill" | "line"
  /** Series index for the line variant's dash and marker. */
  index?: number
}

/** The legend swatch: a 12×12 framed pattern, or a line sample with its marker. */
function ChartSwatch({ pattern = "solid", color, variant = "fill", index = 0, className, ...props }: ChartSwatchProps) {
  const fg = resolveColor(color)
  return (
    <Bitmap
      data-slot="chart-swatch"
      rows={variant === "line" ? lineSwatchRows(index) : swatchRows(pattern)}
      palette={{ "#": INK, x: fg, o: PAPER }}
      className={cn("shrink-0 forced-color-adjust-none", className)}
      {...props}
    />
  )
}

type ChartLegendItem = { key: string; label: React.ReactNode; pattern: ChartPattern; color?: string; index: number }

type ChartLegendProps = Omit<React.ComponentProps<"ul">, "children"> & {
  items: readonly ChartLegendItem[]
  variant?: "fill" | "line"
}

/** Swatches and names in a row. Decorative: the data table names the series. */
function ChartLegend({ items, variant = "fill", className, ...props }: ChartLegendProps) {
  return (
    <ul
      data-slot="chart-legend"
      aria-hidden="true"
      className={cn("m-0 flex list-none flex-wrap items-center gap-x-4 gap-y-1 p-0 font-text type-ui", className)}
      {...props}
    >
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-1.5">
          <ChartSwatch pattern={item.pattern} color={item.color} variant={variant} index={item.index} />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  )
}

type TooltipRow = { key: string; label: string; value: string; pattern: ChartPattern; color: string; index: number }

function ChartTooltipBox({
  title,
  rows,
  x,
  y,
  containerWidth,
  variant,
}: {
  title: string
  rows: readonly TooltipRow[]
  x: number
  y: number
  containerWidth: number
  variant: "fill" | "line"
}) {
  const flip = x > containerWidth / 2
  return (
    <div
      data-slot="chart-tooltip"
      aria-hidden="true"
      className="pointer-events-none absolute z-10 s7-frame px-2 pt-0.5 pb-1 whitespace-nowrap text-ink"
      style={flip ? { right: Math.round(containerWidth - x + 10), top: y } : { left: Math.round(x + 10), top: y }}
    >
      <div className="font-chrome type-chrome">{title}</div>
      <div className="grid grid-cols-[auto_auto_auto] items-center gap-x-1.5 font-text type-ui">
        {rows.map((row) => (
          <React.Fragment key={row.key}>
            <ChartSwatch pattern={row.pattern} color={row.color} variant={variant} index={row.index} />
            <span>{row.label}</span>
            <span className="pl-2 text-right tabular-nums">{row.value}</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

function ChartDataTable({
  caption,
  head,
  rows,
}: {
  caption: string
  head: readonly string[]
  rows: readonly (readonly string[])[]
}) {
  return (
    <table data-slot="chart-data-table" className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((cell, index) => (
            <th key={index} scope="col">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, column) =>
              column === 0 ? (
                <th key={column} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={column}>{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/* ------------------------------------------------------------------------ *
 * Shared hooks
 * ------------------------------------------------------------------------ */

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** Width of an element in whole CSS pixels. */
function useElementWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [width, setWidth] = React.useState(0)
  useIsomorphicLayoutEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) setWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

function useSvgId() {
  return `s7c${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
}

/** Nice round tick values covering [min, max]. */
function niceTicks(min: number, max: number, count: number) {
  if (min === max) max = min + 1
  const raw = (max - min) / Math.max(1, count)
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const norm = raw / magnitude
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * magnitude
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let value = lo; value <= hi + step / 2; value += step) ticks.push(Number(value.toPrecision(12)))
  return ticks
}

const CHAR_WIDTH = 7

type ChartLabels = {
  /** Read after the chart's name: how to explore it with the keyboard. */
  keyboardHint?: string
}

const DEFAULT_HINT = "Use the left and right arrow keys to read the values."

export {
  CHAR_WIDTH,
  CHART_COLORS,
  CHART_DEFAULT_PATTERNS,
  CHART_PATTERN_TILES,
  type ChartColor,
  type ChartConfig,
  ChartContext,
  ChartDataTable,
  type ChartLabels,
  ChartLegend,
  type ChartLegendItem,
  type ChartLegendProps,
  type ChartPattern,
  type ChartSeries,
  ChartSwatch,
  type ChartSwatchProps,
  ChartTooltipBox,
  DEFAULT_HINT,
  formatNumber,
  INK,
  LINE_DASHES,
  MARKERS,
  niceTicks,
  PAPER,
  PatternDefs,
  Raster,
  RasterPaths,
  readNumber,
  resolveColor,
  resolveSeries,
  resolveStyle,
  useChart,
  useElementWidth,
  useSvgId,
}
