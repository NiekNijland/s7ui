"use client"

import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * A small, dependency-free chart kit drawn on the pixel grid, the way a
 * 1991 spreadsheet or graphing program would: every mark is rasterised
 * into 1px cells (lines with Bresenham, pies pixel by pixel) and written
 * out as a few crisp SVG paths. There is no viewBox scaling, so 1 SVG unit
 * is always 1 CSS px.
 *
 *   <ChartContainer config={{ desktop: { label: "Desktop" }, mobile: { label: "Mobile", pattern: "gray" } }}>
 *     <BarChart data={rows} xKey="month" />
 *   </ChartContainer>
 *
 *   <LineChart data={rows} xKey="month" series={[{ key: "visits", label: "Visits", color: "blue" }]} />
 *
 * - Series are filled with 8×8 one-bit patterns (`solid`, `gray` 50%,
 *   `light` 25%, `dark` 75%, `diagonal`, `grid`, `bricks`, …) in ink on
 *   paper. Set `color` (a palette name such as "red" or any CSS colour) to
 *   draw the pattern bits in that colour; without a pattern a coloured
 *   series is solid. Unset patterns follow CHART_DEFAULT_PATTERNS.
 * - Axes have 1px ticks, labels in the text face and dotted grid lines.
 * - Hover, or focus the chart and use ←/→ (Home/End), to select a point:
 *   MacDraw-style handles mark it and a framed box shows its values. The
 *   values are announced in a polite live region while you move.
 * - Every chart also renders its data as a visually hidden <table> for
 *   screen readers. The legend is decorative (the table has the names).
 * - Bitmaps opt out of forced colours (they stay ink on paper).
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

/* ------------------------------------------------------------------------ *
 * Cartesian charts (bar, line, area)
 * ------------------------------------------------------------------------ */

type ChartLabels = {
  /** Read after the chart's name: how to explore it with the keyboard. */
  keyboardHint?: string
}

type CartesianChartProps<TData extends object> = Omit<React.ComponentProps<"div">, "children"> & {
  data: readonly TData[]
  /** Field holding each category (the x axis). */
  xKey: Extract<keyof TData, string>
  /** Series to draw. Defaults to the ChartContainer config, then every numeric field. */
  series?: readonly ChartSeries[]
  /** Height in px (the width follows the container). */
  height?: number
  /** Accessible name of the chart and caption of its data table. */
  label?: string
  /** Column title for the categories in the data table. Defaults to xKey. */
  xLabel?: string
  xFormatter?: (value: unknown, index: number) => string
  valueFormatter?: (value: number) => string
  /** Approximate number of y-axis ticks. */
  yTickCount?: number
  /** Dotted grid lines at the y ticks. */
  grid?: boolean
  /** Show the legend. Defaults to true with more than one series. */
  legend?: boolean
  /** Tooltip and handles on hover and focus. */
  tooltip?: boolean
  labels?: ChartLabels
}

type Kind = "bar" | "line" | "area"

type Layout = {
  plotLeft: number
  plotRight: number
  plotTop: number
  plotBottom: number
  ticks: number[]
  yOf: (value: number) => number
  xs: number[]
  bandWidth: number
}

const DEFAULT_HINT = "Use the left and right arrow keys to read the values."

function CartesianChart<TData extends object>({
  kind,
  data,
  xKey,
  series: seriesProp,
  height = 200,
  label = "Chart",
  xLabel,
  xFormatter = (value) => String(value ?? ""),
  valueFormatter = formatNumber,
  yTickCount = 5,
  grid = true,
  legend,
  tooltip = true,
  stacked = false,
  strokeWidth = 1,
  dots,
  labels,
  className,
  ...props
}: CartesianChartProps<TData> & {
  kind: Kind
  stacked?: boolean
  strokeWidth?: 1 | 2 | 3
  dots?: boolean
}) {
  const { config } = useChart()
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const id = useSvgId()
  const [active, setActive] = React.useState<number | null>(null)
  const [announce, setAnnounce] = React.useState("")
  const series = React.useMemo(() => resolveSeries(seriesProp, config, data, xKey), [seriesProp, config, data, xKey])
  const categories = data.map((row, index) => xFormatter((row as Record<string, unknown>)[xKey], index))

  // Values, cumulated when stacked: [row][series] → [from, to].
  const spans = data.map((row) => {
    let positive = 0
    let negative = 0
    return series.map((entry) => {
      const value = readNumber(row, entry.key)
      if (!stacked) return [0, value] as const
      if (value >= 0) {
        positive += value
        return [positive - value, positive] as const
      }
      negative += value
      return [negative - value, negative] as const
    })
  })

  const layout = React.useMemo<Layout | null>(() => {
    if (width <= 0 || data.length === 0) return null
    const values = spans.flatMap((row) => row.flatMap(([from, to]) => [from, to]))
    const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values), yTickCount)
    const tickLabelWidth = Math.max(...ticks.map((tick) => valueFormatter(tick).length)) * CHAR_WIDTH
    const plotLeft = tickLabelWidth + 8
    const plotRight = width - 2
    const plotTop = 8
    const plotBottom = height - 22
    const lo = ticks[0]
    const hi = ticks[ticks.length - 1]
    const yOf = (value: number) => plotBottom - Math.round(((value - lo) / (hi - lo)) * (plotBottom - plotTop))
    const inner = plotRight - plotLeft - 1
    const bandWidth = inner / data.length
    const xs = data.map((_, index) => {
      if (kind === "bar" || data.length === 1) return plotLeft + 1 + Math.floor(bandWidth * index + bandWidth / 2)
      const inset = kind === "area" ? 0 : 6
      return plotLeft + 1 + inset + Math.round((index * (inner - 1 - inset * 2)) / (data.length - 1))
    })
    return { plotLeft, plotRight, plotTop, plotBottom, ticks, yOf, xs, bandWidth }
    // spans is derived from data, series and stacked.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, data, series, stacked, yTickCount, valueFormatter, kind])

  // Bar geometry per category: left edge, bar width, step between bars.
  const barGeometry = (index: number) => {
    if (!layout) return { left: 0, barWidth: 0, step: 0, groupWidth: 0 }
    const count = stacked ? 1 : series.length
    const target = Math.max(count * 4, Math.floor(layout.bandWidth * (stacked ? 0.56 : 0.72)))
    const barWidth = Math.max(3, Math.min(stacked ? 40 : 28, Math.floor((target + count - 1) / count)))
    const step = barWidth - 1
    const groupWidth = step * count + 1
    return { left: layout.xs[index] - Math.floor(groupWidth / 2), barWidth, step, groupWidth }
  }

  const raster = React.useMemo(() => {
    if (!layout || width <= 0) return null
    const r = new Raster(width, height)
    const ink = r.fill(INK)
    const paper = r.fill(PAPER)
    const { plotLeft, plotRight, plotTop, plotBottom, ticks, yOf, xs } = layout
    const zero = yOf(0)

    if (grid) {
      for (const tick of ticks) {
        const y = yOf(tick)
        if (y === plotBottom || tick === 0) continue
        for (let x = plotLeft + 2; x < plotRight; x += 2) r.set(x, y, ink)
      }
    }

    const patternFill = series.map((_, index) => r.fill(`url(#${id}-p${index})`))
    const colorFill = series.map((entry) => r.fill(entry.color))

    if (kind === "bar") {
      data.forEach((_, index) => {
        const { left, barWidth, step } = barGeometry(index)
        let stackTop = zero
        series.forEach((_, s) => {
          const [from, to] = spans[index][s]
          const top = Math.min(yOf(from), yOf(to))
          const bottom = Math.max(yOf(from), yOf(to))
          if (bottom === top && to === from) return
          const x = stacked ? left : left + s * step
          r.rect(x, top, barWidth, bottom - top + 1, ink)
          if (barWidth > 2 && bottom - top > 1) r.rect(x + 1, top + 1, barWidth - 2, bottom - top - 1, patternFill[s])
          if (!stacked) r.rect(x + barWidth, top + 1, 1, bottom - top, ink)
          stackTop = Math.min(stackTop, top)
        })
        if (stacked && stackTop < zero) r.rect(left + barWidth, stackTop + 1, 1, zero - stackTop, ink)
      })
    }

    if (kind === "area") {
      const first = xs[0]
      const last = xs[xs.length - 1]
      // Edge per column (0: bottom of the band, 1: top) by linear interpolation.
      const edge = (s: number, which: 0 | 1) => {
        const out = new Int32Array(last - first + 1)
        if (xs.length === 1) out[0] = yOf(spans[0][s][which])
        for (let i = 0; i < xs.length - 1; i += 1) {
          const x0 = xs[i]
          const x1 = xs[i + 1]
          const y0 = yOf(spans[i][s][which])
          const y1 = yOf(spans[i + 1][s][which])
          for (let x = x0; x <= x1; x += 1)
            out[x - first] = Math.round(y0 + ((y1 - y0) * (x - x0)) / Math.max(1, x1 - x0))
        }
        return out
      }
      series.forEach((_, s) => {
        const top = edge(s, 1)
        const base = edge(s, 0)
        for (let x = first; x <= last; x += 1) {
          const t = top[x - first]
          const b = base[x - first]
          if (t < b) r.rect(x, t, 1, b - t, patternFill[s])
          else if (t > b) r.rect(x, b + 1, 1, t - b, patternFill[s])
        }
      })
      series.forEach((entry, s) => {
        for (let i = 0; i < xs.length - 1; i += 1) {
          r.line(
            xs[i],
            yOf(spans[i][s][1]),
            xs[i + 1],
            yOf(spans[i + 1][s][1]),
            entry.color === INK ? ink : colorFill[s],
          )
        }
      })
    }

    if (kind === "line") {
      const showDots = dots ?? (xs.length < 2 || xs[1] - xs[0] >= 14)
      series.forEach((entry, s) => {
        const fill = entry.color === INK ? ink : colorFill[s]
        const dash = LINE_DASHES[s % LINE_DASHES.length]
        for (let i = 0; i < xs.length - 1; i += 1) {
          r.line(xs[i], yOf(spans[i][s][1]), xs[i + 1], yOf(spans[i + 1][s][1]), fill, strokeWidth, dash)
        }
      })
      if (showDots) {
        series.forEach((entry, s) => {
          const fill = entry.color === INK ? ink : colorFill[s]
          xs.forEach((x, i) => r.stamp(MARKERS[s % MARKERS.length], x - 3, yOf(spans[i][s][1]) - 3, fill, paper))
        })
      }
    }

    // Axes on top: a solid zero line when the range crosses zero.
    r.rect(plotLeft, plotTop, 1, plotBottom - plotTop + 1, ink)
    r.rect(plotLeft, plotBottom, plotRight - plotLeft, 1, ink)
    if (zero !== plotBottom) r.rect(plotLeft, zero, plotRight - plotLeft, 1, ink)
    for (const tick of ticks) r.rect(plotLeft - 3, yOf(tick), 3, 1, ink)
    for (const x of xs) r.rect(x, plotBottom + 1, 1, 3, ink)
    return r
    // barGeometry and spans derive from layout, series and data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, width, height, grid, series, id, kind, data, stacked, strokeWidth, dots])

  const describe = (index: number) =>
    `${categories[index]}: ${series.map((entry) => `${entry.label} ${valueFormatter(readNumber(data[index], entry.key))}`).join(", ")}`

  const move = (index: number | null, fromKeyboard: boolean) => {
    setActive(index)
    if (fromKeyboard && index !== null) setAnnounce(describe(index))
  }

  const pick = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!layout) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    if (x < layout.plotLeft - 4 || x > layout.plotRight + 4 || y < 0 || y > layout.plotBottom + 8) {
      move(null, false)
      return
    }
    let best = 0
    layout.xs.forEach((cx, index) => {
      if (Math.abs(cx - x) < Math.abs(layout.xs[best] - x)) best = index
    })
    move(best, false)
  }

  const onKeyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
    const last = data.length - 1
    const current = active ?? -1
    let next: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = Math.min(last, current + 1)
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = Math.max(0, current - 1)
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = last
    else if (event.key === "Escape" && active !== null) {
      event.preventDefault()
      move(null, false)
      return
    }
    if (next === null) return
    event.preventDefault()
    move(next, true)
  }

  // Selection handles and guide for the active category (not part of the raster).
  const overlay = (() => {
    if (!layout || active === null || !tooltip) return null
    const { plotTop, plotBottom, yOf, xs } = layout
    const handle = (x: number, y: number, key: string) => (
      <g key={key}>
        <rect x={x - 3} y={y - 3} width={7} height={7} fill={PAPER} />
        <rect x={x - 2} y={y - 2} width={5} height={5} fill={INK} />
      </g>
    )
    if (kind === "bar") {
      const { left, groupWidth, barWidth } = barGeometry(active)
      const right = left + (stacked ? barWidth : groupWidth) - 1
      const tops = spans[active].flatMap(([from, to]) => [yOf(from), yOf(to)])
      const top = Math.min(...tops)
      const bottom = Math.max(...tops)
      return [handle(left, top, "a"), handle(right, top, "b"), handle(left, bottom, "c"), handle(right, bottom, "d")]
    }
    const x = xs[active]
    return [
      <rect key="guide" x={x} y={plotTop} width={1} height={plotBottom - plotTop} fill={`url(#${id}-dots)`} />,
      ...series.map((_, s) => handle(x, yOf(spans[active][s][1]), `h${s}`)),
    ]
  })()

  const showLegend = legend ?? series.length > 1
  const legendVariant = kind === "line" ? "line" : "fill"
  const hint = labels?.keyboardHint ?? DEFAULT_HINT
  const tickLabels = layout
    ? (() => {
        const widest = Math.max(...categories.map((text) => text.length)) * CHAR_WIDTH + 8
        const every = Math.max(
          1,
          Math.ceil(data.length / Math.max(1, Math.floor((layout.plotRight - layout.plotLeft) / widest))),
        )
        return categories.map((text, index) => (index % every === 0 ? text : null))
      })()
    : []

  return (
    <div
      ref={ref}
      data-slot={`chart-${kind}`}
      className={cn("relative flex w-full min-w-0 flex-col gap-2 font-text type-ui text-ink", className)}
      {...props}
    >
      <div className="relative" style={{ height }}>
        {layout && raster && (
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            shapeRendering="crispEdges"
            role="img"
            aria-label={tooltip ? `${label}. ${hint}` : label}
            tabIndex={tooltip ? 0 : undefined}
            className="block overflow-visible bg-paper forced-color-adjust-none focus-visible:outline-offset-1"
            style={{ imageRendering: "pixelated" }}
            onPointerMove={tooltip ? pick : undefined}
            onPointerDown={tooltip ? pick : undefined}
            onPointerLeave={tooltip ? () => move(null, false) : undefined}
            onKeyDown={tooltip ? onKeyDown : undefined}
            onBlur={() => move(null, false)}
          >
            <PatternDefs id={id} styles={series} />
            <defs>
              <pattern id={`${id}-dots`} width={1} height={2} patternUnits="userSpaceOnUse">
                <rect width={1} height={1} fill={INK} />
              </pattern>
            </defs>
            <RasterPaths raster={raster} />
            <g fill={INK} className="font-text type-ui" style={{ fontSize: 12 }}>
              {layout.ticks.map((tick) => (
                <text key={tick} x={layout.plotLeft - 6} y={layout.yOf(tick) + 4} textAnchor="end">
                  {valueFormatter(tick)}
                </text>
              ))}
              {tickLabels.map((text, index) =>
                text === null ? null : (
                  <text key={index} x={layout.xs[index]} y={layout.plotBottom + 16} textAnchor="middle">
                    {text}
                  </text>
                ),
              )}
            </g>
            {overlay}
          </svg>
        )}
        {layout && tooltip && active !== null && (
          <ChartTooltipBox
            title={categories[active]}
            variant={legendVariant}
            x={layout.xs[active]}
            y={layout.plotTop}
            containerWidth={width}
            rows={series.map((entry) => ({
              key: entry.key,
              label: entry.label,
              value: valueFormatter(readNumber(data[active], entry.key)),
              pattern: entry.pattern,
              color: entry.color,
              index: entry.index,
            }))}
          />
        )}
      </div>
      {showLegend && (
        <ChartLegend
          variant={legendVariant}
          className={cn(layout && "pl-(--chart-legend-inset)")}
          style={{ "--chart-legend-inset": `${layout?.plotLeft ?? 0}px` } as React.CSSProperties}
          items={series}
        />
      )}
      <ChartDataTable
        caption={label}
        head={[xLabel ?? xKey, ...series.map((entry) => entry.label)]}
        rows={data.map((row, index) => [
          categories[index],
          ...series.map((entry) => valueFormatter(readNumber(row, entry.key))),
        ])}
      />
      <div aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

type BarChartProps<TData extends object> = CartesianChartProps<TData> & {
  /** Stack the series in one bar per category. */
  stacked?: boolean
}

/** Grouped (or stacked) bars with a 1px frame, pattern fill and a 1px shadow. */
function BarChart<TData extends object>(props: BarChartProps<TData>) {
  return <CartesianChart kind="bar" {...props} />
}

type LineChartProps<TData extends object> = CartesianChartProps<TData> & {
  /** Pen size in px. */
  strokeWidth?: 1 | 2 | 3
  /** Point markers. Defaults to on when points are at least 14px apart. */
  dots?: boolean
}

/** Aliased 1px lines (solid, dashed, dotted…) with a different marker per series. */
function LineChart<TData extends object>(props: LineChartProps<TData>) {
  return <CartesianChart kind="line" {...props} />
}

type AreaChartProps<TData extends object> = CartesianChartProps<TData> & {
  /** Stack the series (default). Unstacked areas are drawn in order, later on top. */
  stacked?: boolean
}

/** Pattern-filled areas under a 1px edge, stacked by default. */
function AreaChart<TData extends object>({ stacked = true, ...props }: AreaChartProps<TData>) {
  return <CartesianChart kind="area" stacked={stacked} {...props} />
}

/* ------------------------------------------------------------------------ *
 * Pie chart, rasterised pixel by pixel
 * ------------------------------------------------------------------------ */

type PieChartProps<TData extends object> = Omit<React.ComponentProps<"div">, "children"> & {
  data: readonly TData[]
  /** Field naming each slice. */
  xKey: Extract<keyof TData, string>
  /** Field holding each slice's value. Defaults to series[0].key, then "value". */
  valueKey?: Extract<keyof TData, string>
  /** One series: its key is the value field and its label heads the table column. */
  series?: readonly ChartSeries[]
  /** Diameter in px. */
  size?: number
  /** Cut a hole for a donut, in px. */
  innerRadius?: number
  label?: string
  xLabel?: string
  valueFormatter?: (value: number) => string
  legend?: boolean
  tooltip?: boolean
  labels?: ChartLabels
}

const PIE_MARGIN = 6

function PieChart<TData extends object>({
  data,
  xKey,
  valueKey,
  series,
  size = 160,
  innerRadius = 0,
  label = "Chart",
  xLabel,
  valueFormatter = formatNumber,
  legend = true,
  tooltip = true,
  labels,
  className,
  ...props
}: PieChartProps<TData>) {
  const { config } = useChart()
  const id = useSvgId()
  const [active, setActive] = React.useState<number | null>(null)
  const [announce, setAnnounce] = React.useState("")
  const key = valueKey ?? series?.[0]?.key ?? "value"
  const valueLabel = series?.[0]?.label ?? config[key]?.label ?? key
  const radius = Math.floor(size / 2)
  const box = radius * 2 + PIE_MARGIN * 2 + 1

  const slices = React.useMemo(() => {
    const values = data.map((row) => Math.max(0, readNumber(row, key)))
    const total = values.reduce((sum, value) => sum + value, 0) || 1
    const ends = values.map((_, index) => (values.slice(0, index + 1).reduce((a, b) => a + b, 0) / total) * Math.PI * 2)
    return data.map((row, index) => {
      const name = String((row as Record<string, unknown>)[xKey] ?? "")
      const start = index === 0 ? 0 : ends[index - 1]
      const entry = config[name]
      return {
        key: `${index}-${name}`,
        name,
        label: entry?.label ?? name,
        value: values[index],
        share: values[index] / total,
        start,
        end: ends[index],
        index,
        ...resolveStyle(entry, index),
      }
    })
  }, [data, key, xKey, config])

  const raster = React.useMemo(() => {
    const r = new Raster(box, box)
    const ink = r.fill(INK)
    const fills = slices.map((_, index) => r.fill(`url(#${id}-p${index})`))
    const center = PIE_MARGIN + radius
    const offsets = slices.map((slice, index) => {
      if (index !== active || slices.length < 2) return [0, 0]
      const mid = (slice.start + slice.end) / 2 - Math.PI / 2
      return [Math.round(Math.cos(mid) * (PIE_MARGIN - 1)), Math.round(Math.sin(mid) * (PIE_MARGIN - 1))]
    })
    const owner = new Int16Array(box * box).fill(-1)
    const r2 = radius * radius
    const inner2 = innerRadius * innerRadius
    for (let y = 0; y < box; y += 1) {
      for (let x = 0; x < box; x += 1) {
        for (let s = 0; s < slices.length; s += 1) {
          const dx = x + 0.5 - offsets[s][0] - center
          const dy = y + 0.5 - offsets[s][1] - center
          const d2 = dx * dx + dy * dy
          if (d2 > r2 || d2 < inner2) continue
          let angle = Math.atan2(dy, dx) + Math.PI / 2
          if (angle < 0) angle += Math.PI * 2
          if (angle >= slices[s].start && angle < slices[s].end) {
            owner[y * box + x] = s
            break
          }
        }
      }
    }
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= box || y >= box ? -1 : owner[y * box + x])
    for (let y = 0; y < box; y += 1) {
      for (let x = 0; x < box; x += 1) {
        const s = at(x, y)
        if (s === -1) {
          // 1px hard shadow down and to the right.
          if (at(x - 1, y - 1) !== -1) r.set(x, y, ink)
          continue
        }
        const edge = at(x - 1, y) !== s || at(x + 1, y) !== s || at(x, y - 1) !== s || at(x, y + 1) !== s
        r.set(x, y, edge ? ink : fills[s])
      }
    }
    return r
  }, [box, slices, radius, innerRadius, active, id])

  const describe = (index: number) => {
    const slice = slices[index]
    return `${slice.label}: ${valueFormatter(slice.value)} (${Math.round(slice.share * 100)}%)`
  }

  const move = (index: number | null, fromKeyboard: boolean) => {
    setActive(index)
    if (fromKeyboard && index !== null) setAnnounce(describe(index))
  }

  const pick = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - rect.left - PIE_MARGIN - radius
    const dy = event.clientY - rect.top - PIE_MARGIN - radius
    const d2 = dx * dx + dy * dy
    if (d2 > (radius + PIE_MARGIN) ** 2 || d2 < innerRadius * innerRadius) return move(null, false)
    let angle = Math.atan2(dy, dx) + Math.PI / 2
    if (angle < 0) angle += Math.PI * 2
    const index = slices.findIndex((slice) => angle >= slice.start && angle < slice.end)
    move(index === -1 ? null : index, false)
  }

  const onKeyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
    const last = slices.length - 1
    const current = active ?? -1
    let next: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = current >= last ? 0 : current + 1
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = current <= 0 ? last : current - 1
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = last
    else if (event.key === "Escape" && active !== null) {
      event.preventDefault()
      move(null, false)
      return
    }
    if (next === null) return
    event.preventDefault()
    move(next, true)
  }

  const hint = labels?.keyboardHint ?? DEFAULT_HINT
  const tooltipAt = (() => {
    if (active === null) return null
    const slice = slices[active]
    const mid = (slice.start + slice.end) / 2 - Math.PI / 2
    const center = PIE_MARGIN + radius
    return {
      x: Math.round(center + Math.cos(mid) * radius * 0.6),
      y: Math.max(0, Math.round(center + Math.sin(mid) * radius * 0.6) - 24),
    }
  })()

  return (
    <div
      data-slot="chart-pie"
      className={cn("flex flex-wrap items-center gap-x-6 gap-y-3 font-text type-ui text-ink", className)}
      {...props}
    >
      <div className="relative shrink-0" style={{ width: box, height: box }}>
        <svg
          width={box}
          height={box}
          viewBox={`0 0 ${box} ${box}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={tooltip ? `${label}. ${hint}` : label}
          tabIndex={tooltip ? 0 : undefined}
          className="block bg-paper forced-color-adjust-none focus-visible:outline-offset-1"
          style={{ imageRendering: "pixelated" }}
          onPointerMove={tooltip ? pick : undefined}
          onPointerDown={tooltip ? pick : undefined}
          onPointerLeave={tooltip ? () => move(null, false) : undefined}
          onKeyDown={tooltip ? onKeyDown : undefined}
          onBlur={() => move(null, false)}
        >
          <PatternDefs id={id} styles={slices} />
          <RasterPaths raster={raster} />
        </svg>
        {tooltip && active !== null && tooltipAt && (
          <ChartTooltipBox
            title={slices[active].label}
            variant="fill"
            x={tooltipAt.x}
            y={tooltipAt.y}
            containerWidth={box}
            rows={[
              {
                key: "value",
                label: valueLabel,
                value: `${valueFormatter(slices[active].value)} (${Math.round(slices[active].share * 100)}%)`,
                pattern: slices[active].pattern,
                color: slices[active].color,
                index: active,
              },
            ]}
          />
        )}
      </div>
      {legend && (
        <ul
          aria-hidden="true"
          data-slot="chart-legend"
          className="m-0 grid list-none grid-cols-[auto_auto_auto] items-center gap-x-2 gap-y-1 p-0"
        >
          {slices.map((slice) => (
            <li key={slice.key} className="contents">
              <ChartSwatch pattern={slice.pattern} color={slice.color} />
              <span>{slice.label}</span>
              <span className="text-right tabular-nums">{Math.round(slice.share * 100)}%</span>
            </li>
          ))}
        </ul>
      )}
      <ChartDataTable
        caption={label}
        head={[xLabel ?? xKey, valueLabel, "%"]}
        rows={slices.map((slice) => [slice.label, valueFormatter(slice.value), `${Math.round(slice.share * 100)}%`])}
      />
      <div aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------ *
 * Sparkline
 * ------------------------------------------------------------------------ */

type SparklineProps<TData extends object = object> = Omit<React.ComponentProps<"svg">, "children"> & {
  /** Numbers, or rows with `dataKey`. */
  data: readonly number[] | readonly TData[]
  dataKey?: Extract<keyof TData, string>
  width?: number
  height?: number
  variant?: "line" | "area" | "bar"
  pattern?: ChartPattern
  color?: ChartColor
  /** Accessible name. Defaults to a summary ("12 values from 4 to 9, low 2, high 11"). */
  label?: string
  valueFormatter?: (value: number) => string
}

/** A word-sized chart for tables and stat lines, with a dot on the last value. */
function Sparkline<TData extends object = object>({
  data,
  dataKey,
  width = 64,
  height = 16,
  variant = "line",
  pattern = variant === "area" ? "gray" : "solid",
  color,
  label,
  valueFormatter = formatNumber,
  className,
  ...props
}: SparklineProps<TData>) {
  const id = useSvgId()
  const values = data.map((item) =>
    typeof item === "number" ? item : dataKey ? readNumber(item as object, dataKey) : 0,
  )
  const fg = resolveColor(color)
  const raster = React.useMemo(() => {
    const r = new Raster(width, height)
    if (values.length === 0) return r
    const ink = r.fill(fg)
    const fill = r.fill(`url(#${id}-p0)`)
    const lo = Math.min(0, ...values)
    const hi = Math.max(...values, lo + 1)
    const top = variant === "line" ? 2 : 0
    const yOf = (value: number) => height - 1 - Math.round(((value - lo) / (hi - lo)) * (height - 1 - top))
    if (variant === "bar") {
      const step = width / values.length
      values.forEach((value, index) => {
        const x = Math.floor(index * step)
        const w = Math.max(1, Math.floor(step) - 1)
        const y = yOf(value)
        r.rect(x, y, w, height - y, ink)
        if (w > 2 && height - y > 2) r.rect(x + 1, y + 1, w - 2, height - y - 1, fill)
      })
      return r
    }
    const right = variant === "line" ? width - 3 : width - 1
    const xOf = (index: number) => (values.length === 1 ? 0 : Math.round((index * right) / (values.length - 1)))
    if (variant === "area") {
      for (let i = 0; i < values.length - 1; i += 1) {
        const x0 = xOf(i)
        const x1 = xOf(i + 1)
        for (let x = x0; x <= x1; x += 1) {
          const y = Math.round(
            yOf(values[i]) + ((yOf(values[i + 1]) - yOf(values[i])) * (x - x0)) / Math.max(1, x1 - x0),
          )
          r.rect(x, y + 1, 1, height - y - 1, fill)
        }
      }
    }
    for (let i = 0; i < values.length - 1; i += 1) r.line(xOf(i), yOf(values[i]), xOf(i + 1), yOf(values[i + 1]), ink)
    if (variant === "line") r.rect(xOf(values.length - 1) - 1, yOf(values[values.length - 1]) - 1, 3, 3, ink)
    return r
    // values is derived from data and dataKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, dataKey, width, height, variant, fg, id])

  const summary =
    values.length === 0
      ? ""
      : `${values.length} values from ${valueFormatter(values[0])} to ${valueFormatter(values[values.length - 1])}, low ${valueFormatter(Math.min(...values))}, high ${valueFormatter(Math.max(...values))}`

  return (
    <svg
      data-slot="sparkline"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label ?? summary}
      className={cn("inline-block shrink-0 align-middle forced-color-adjust-none", className)}
      style={{ imageRendering: "pixelated" }}
      {...props}
    >
      <PatternDefs id={id} styles={[{ pattern, color: fg }]} />
      <RasterPaths raster={raster} />
    </svg>
  )
}

/* ------------------------------------------------------------------------ *
 * Container
 * ------------------------------------------------------------------------ */

type ChartContainerProps = React.ComponentProps<"div"> & {
  /** Labels, patterns and colours per series key (or pie slice name). */
  config?: ChartConfig
}

/** Shares a config with the charts inside it and lays them out full width. */
function ChartContainer({ config = {}, className, children, ...props }: ChartContainerProps) {
  const value = React.useMemo(() => ({ config }), [config])
  return (
    <ChartContext.Provider value={value}>
      <div data-slot="chart" className={cn("flex w-full min-w-0 flex-col gap-3 text-ink", className)} {...props}>
        {children}
      </div>
    </ChartContext.Provider>
  )
}

export {
  AreaChart,
  BarChart,
  CHART_COLORS,
  CHART_DEFAULT_PATTERNS,
  CHART_PATTERN_TILES,
  ChartContainer,
  ChartLegend,
  ChartSwatch,
  LineChart,
  PieChart,
  Sparkline,
  useChart,
  type AreaChartProps,
  type BarChartProps,
  type ChartColor,
  type ChartConfig,
  type ChartContainerProps,
  type ChartLabels,
  type ChartLegendItem,
  type ChartLegendProps,
  type ChartPattern,
  type ChartSeries,
  type ChartSwatchProps,
  type LineChartProps,
  type PieChartProps,
  type SparklineProps,
}
