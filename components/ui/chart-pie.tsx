"use client"

import * as React from "react"

import {
  type ChartColor,
  ChartDataTable,
  type ChartLabels,
  type ChartPattern,
  type ChartSeries,
  ChartSwatch,
  ChartTooltipBox,
  DEFAULT_HINT,
  formatNumber,
  INK,
  PatternDefs,
  Raster,
  RasterPaths,
  readNumber,
  resolveColor,
  resolveStyle,
  useChart,
  useSvgId,
} from "@/components/ui/chart-core"
import { cn } from "@/lib/utils"

/*
 * The pie chart and the sparkline for the chart kit (see chart.tsx). Import from
 * "@/components/ui/chart".
 */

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
  const [activeRaw, setActive] = React.useState<number | null>(null)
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
  // The data can shrink while a slice is active: drop a stale index.
  const active = activeRaw !== null && activeRaw < slices.length ? activeRaw : null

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

export { PieChart, type PieChartProps, Sparkline, type SparklineProps }
