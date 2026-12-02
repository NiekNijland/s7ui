"use client"

import * as React from "react"

import {
  CHAR_WIDTH,
  ChartDataTable,
  type ChartLabels,
  ChartLegend,
  type ChartSeries,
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
  resolveSeries,
  useChart,
  useElementWidth,
  useSvgId,
} from "@/components/ui/chart-core"
import { cn } from "@/lib/utils"

/*
 * Bar, line and area charts for the chart kit (see chart.tsx). Import from
 * "@/components/ui/chart".
 */

/* ------------------------------------------------------------------------ *
 * Cartesian charts (bar, line, area)
 * ------------------------------------------------------------------------ */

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
  ref: forwardedRef,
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
  const [activeRaw, setActive] = React.useState<number | null>(null)
  // The data can shrink while a point is active (polling, filters): drop a stale index.
  const active = activeRaw !== null && activeRaw < data.length ? activeRaw : null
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
      ref={(node) => {
        ref.current = node
        if (typeof forwardedRef === "function") forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      }}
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

export {
  AreaChart,
  type AreaChartProps,
  BarChart,
  type BarChartProps,
  type CartesianChartProps,
  LineChart,
  type LineChartProps,
}
