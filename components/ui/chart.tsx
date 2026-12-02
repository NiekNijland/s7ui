"use client"

import * as React from "react"

import {
  AreaChart,
  BarChart,
  LineChart,
  type AreaChartProps,
  type BarChartProps,
  type CartesianChartProps,
  type LineChartProps,
} from "@/components/ui/chart-cartesian"
import {
  CHART_COLORS,
  CHART_DEFAULT_PATTERNS,
  CHART_PATTERN_TILES,
  ChartContext,
  ChartLegend as ChartLegendList,
  ChartSwatch,
  formatNumber,
  resolveStyle,
  useChart,
  type ChartColor,
  type ChartConfig,
  type ChartLabels,
  type ChartLegendItem,
  type ChartLegendProps as ChartLegendListProps,
  type ChartPattern,
  type ChartSeries,
  type ChartSwatchProps,
} from "@/components/ui/chart-core"
import { PieChart, Sparkline, type PieChartProps, type SparklineProps } from "@/components/ui/chart-pie"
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
 *
 * Not a recharts drop-in: shadcn's chart wraps recharts, this kit draws
 * its own charts. ChartContainer, ChartConfig, ChartTooltip,
 * ChartTooltipContent, ChartLegend, ChartLegendContent and ChartStyle keep
 * shadcn's names so layouts and config objects carry over, but the charts
 * themselves are <BarChart>, <LineChart>, <AreaChart>, <PieChart> and
 * <Sparkline> from this file, with built-in tooltips and legends.
 *
 * The kit is split over chart-core.tsx, chart-cartesian.tsx and
 * chart-pie.tsx; import everything from here.
 */

/* ------------------------------------------------------------------------ *
 * Container
 * ------------------------------------------------------------------------ */

const EMPTY_CONFIG: ChartConfig = {}

type ChartContainerProps = React.ComponentProps<"div"> & {
  /** Labels, patterns and colours per series key (or pie slice name). */
  config?: ChartConfig
}

/**
 * Shares a config with the charts inside it and lays them out full width.
 * As in shadcn it sets data-chart (from `id`) and a --color-<key> variable
 * per configured series, for your own markup.
 */
function ChartContainer({ id, config = EMPTY_CONFIG, className, children, ...props }: ChartContainerProps) {
  const uniqueId = React.useId()
  const chartId = `chart-${(id ?? uniqueId).replace(/[^a-zA-Z0-9_-]/g, "")}`
  const value = React.useMemo(() => ({ config }), [config])
  return (
    <ChartContext.Provider value={value}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn("flex w-full min-w-0 flex-col gap-3 text-ink", className)}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        {children}
      </div>
    </ChartContext.Provider>
  )
}

/**
 * shadcn's ChartStyle: one --color-<key> custom property per configured
 * series on [data-chart=id], resolved from the s7 palette name.
 */
function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const entries = Object.entries(config).filter(([, entry]) => entry.color)
  if (entries.length === 0) return null
  const body = entries
    .map(([key, entry]) => `--color-${key.replace(/[^a-zA-Z0-9_-]/g, "")}: ${resolveStyle(entry, 0).color};`)
    .join("")
  return <style data-slot="chart-style">{`[data-chart="${id}"]{${body}}`}</style>
}

/* ------------------------------------------------------------------------ *
 * shadcn-named tooltip and legend parts
 *
 * The charts draw their own tooltip and legend. These parts draw the same
 * framed box and swatch row for your own markup, so code written against
 * shadcn's names keeps a place to put them.
 * ------------------------------------------------------------------------ */

type ChartPayloadItem = {
  /** Series key (shadcn/recharts: dataKey). */
  dataKey?: string | number
  /** Display name; defaults to the config label, then the key. */
  name?: React.ReactNode
  value?: number | string
  /** The source row (recharts' payload); `nameKey` names a field of it. */
  payload?: Record<string, unknown>
  /** Overrides the config colour. */
  color?: ChartColor
  pattern?: ChartPattern
}

/** The config key of a row: the item's own `nameKey` field (shadcn's pie charts), else its dataKey. */
function seriesKey(item: ChartPayloadItem, nameKey: string | undefined, index: number) {
  const named = nameKey ? item.payload?.[nameKey] : undefined
  return String(named ?? item.dataKey ?? index)
}

type ChartTooltipProps = React.ComponentProps<"div"> & {
  /** Whether to show it (recharts' `active`). Defaults to true. */
  active?: boolean
  /** The box to show; defaults to the children. */
  content?: React.ReactNode
}

/** A wrapper that shows its tooltip content while `active`. */
function ChartTooltip({ active = true, content, children, className, ...props }: ChartTooltipProps) {
  if (!active) return null
  return (
    <div data-slot="chart-tooltip-wrapper" className={cn("pointer-events-none", className)} {...props}>
      {content ?? children}
    </div>
  )
}

type ChartTooltipContentProps = Omit<React.ComponentProps<"div">, "children"> & {
  active?: boolean
  /** The rows to show. */
  payload?: readonly ChartPayloadItem[]
  /** The heading (the category). */
  label?: React.ReactNode
  hideLabel?: boolean
  hideIndicator?: boolean
  /** "dot" and "dashed" draw a fill swatch, "line" a line sample. */
  indicator?: "dot" | "line" | "dashed"
  /** A field of each row (item.payload) holding the config key, as in shadcn pie charts; defaults to dataKey. */
  nameKey?: string
  labelFormatter?: (label: React.ReactNode) => React.ReactNode
  formatter?: (value: number | string | undefined, name: React.ReactNode, item: ChartPayloadItem) => React.ReactNode
}

/** The framed tooltip box the charts use: a title, then swatch, name and value rows. */
function ChartTooltipContent({
  active = true,
  payload = [],
  label,
  hideLabel = false,
  hideIndicator = false,
  indicator = "dot",
  nameKey,
  labelFormatter,
  formatter,
  className,
  ...props
}: ChartTooltipContentProps) {
  const { config } = useChart()
  if (!active || payload.length === 0) return null
  return (
    <div
      data-slot="chart-tooltip"
      className={cn("w-max s7-frame px-2 pt-0.5 pb-1 whitespace-nowrap text-ink", className)}
      {...props}
    >
      {!hideLabel && label != null && (
        <div className="font-chrome type-chrome">{labelFormatter ? labelFormatter(label) : label}</div>
      )}
      <div className="grid grid-cols-[auto_auto_auto] items-center gap-x-1.5 font-text type-ui">
        {payload.map((item, index) => {
          const key = seriesKey(item, nameKey, index)
          const entry = config[key]
          const style = resolveStyle(
            {
              ...entry,
              ...(item.color ? { color: item.color } : {}),
              ...(item.pattern ? { pattern: item.pattern } : {}),
            },
            index,
          )
          const name = item.name ?? entry?.label ?? key
          const value =
            formatter?.(item.value, name, item) ??
            (typeof item.value === "number" ? formatNumber(item.value) : item.value)
          return (
            <React.Fragment key={`${key}-${index}`}>
              {hideIndicator ? (
                <span />
              ) : (
                <ChartSwatch
                  pattern={style.pattern}
                  color={style.color}
                  variant={indicator === "line" ? "line" : "fill"}
                  index={index}
                />
              )}
              <span>{name}</span>
              <span className="pl-2 text-right tabular-nums">{value}</span>
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

type ChartLegendProps = Partial<ChartLegendListProps> & {
  /** shadcn-style: render this instead (e.g. <ChartLegendContent />). */
  content?: React.ReactNode
}

/**
 * Swatches and names in a row. Pass `items`, or `content` (shadcn style),
 * or nothing to list the container's config. Decorative: the charts' data
 * tables name the series.
 */
function ChartLegend({ items, content, ...props }: ChartLegendProps) {
  if (content !== undefined && !items) return <>{content}</>
  if (!items) return <ChartLegendContent {...props} />
  return <ChartLegendList items={items} {...props} />
}

type ChartLegendContentProps = Omit<ChartLegendListProps, "items"> & {
  /** Rows to show; defaults to every series in the config. */
  payload?: readonly ChartPayloadItem[]
  /** A field of each row (item.payload) holding the config key, as in shadcn pie charts; defaults to dataKey. */
  nameKey?: string
  hideIcon?: boolean
}

/** The legend built from the ChartContainer config (or a payload). */
function ChartLegendContent({ payload, nameKey, hideIcon = false, className, ...props }: ChartLegendContentProps) {
  const { config } = useChart()
  const rows: ChartPayloadItem[] = payload ? [...payload] : Object.keys(config).map((key) => ({ dataKey: key }))
  const items: ChartLegendItem[] = rows.map((item, index) => {
    const key = seriesKey(item, nameKey, index)
    const entry = config[key]
    const style = resolveStyle(
      { ...entry, ...(item.color ? { color: item.color } : {}), ...(item.pattern ? { pattern: item.pattern } : {}) },
      index,
    )
    return { key, label: item.name ?? entry?.label ?? key, pattern: style.pattern, color: style.color, index }
  })
  if (items.length === 0) return null
  return (
    <ChartLegendList
      items={items}
      className={cn(hideIcon && "[&_[data-slot=chart-swatch]]:hidden", className)}
      {...props}
    />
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
  ChartLegendContent,
  ChartStyle,
  ChartSwatch,
  ChartTooltip,
  ChartTooltipContent,
  LineChart,
  PieChart,
  Sparkline,
  useChart,
  type AreaChartProps,
  type BarChartProps,
  type CartesianChartProps,
  type ChartColor,
  type ChartConfig,
  type ChartContainerProps,
  type ChartLabels,
  type ChartLegendContentProps,
  type ChartLegendItem,
  type ChartLegendProps,
  type ChartPattern,
  type ChartPayloadItem,
  type ChartSeries,
  type ChartSwatchProps,
  type ChartTooltipContentProps,
  type ChartTooltipProps,
  type LineChartProps,
  type PieChartProps,
  type SparklineProps,
}
