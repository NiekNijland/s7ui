"use client"

import {
  AreaChart,
  BarChart,
  ChartContainer,
  LineChart,
  PieChart,
  Sparkline,
  type ChartConfig,
} from "@/components/ui/chart"

const MONTHS = [
  { month: "Jan", desktop: 186, mobile: 80, tablet: 42 },
  { month: "Feb", desktop: 305, mobile: 200, tablet: 61 },
  { month: "Mar", desktop: 237, mobile: 120, tablet: 88 },
  { month: "Apr", desktop: 73, mobile: 190, tablet: 54 },
  { month: "May", desktop: 209, mobile: 130, tablet: 97 },
  { month: "Jun", desktop: 214, mobile: 140, tablet: 120 },
]

const CONFIG = {
  desktop: { label: "Desktop" },
  mobile: { label: "Mobile", pattern: "gray" },
  tablet: { label: "Tablet", pattern: "white" },
} satisfies ChartConfig

const TEMPERATURE = [
  { day: "Mon", high: 14, low: 6 },
  { day: "Tue", high: 17, low: 8 },
  { day: "Wed", high: 12, low: 5 },
  { day: "Thu", high: 9, low: 1 },
  { day: "Fri", high: 11, low: 3 },
  { day: "Sat", high: 15, low: 7 },
  { day: "Sun", high: 18, low: 10 },
]

const STORAGE = [
  { kind: "Documents", megabytes: 38 },
  { kind: "Applications", megabytes: 64 },
  { kind: "System", megabytes: 22 },
  { kind: "Fonts", megabytes: 9 },
  { kind: "Free", megabytes: 27 },
]

const STATS = [
  { label: "Visitors", value: "2,431", trend: [12, 14, 13, 17, 16, 19, 22, 21, 24, 27, 26, 31] },
  { label: "Orders", value: "318", trend: [8, 9, 7, 11, 10, 9, 12, 14, 13, 12, 15, 16] },
  { label: "Returns", value: "12", trend: [4, 3, 5, 6, 4, 3, 2, 3, 2, 2, 1, 2] },
]

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-2 border border-ink bg-paper p-3 shadow-s7">
      <h3 className="m-0 font-chrome type-chrome">{title}</h3>
      {children}
    </section>
  )
}

export default function ChartDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Visitors by Device">
        <ChartContainer config={CONFIG}>
          <BarChart data={MONTHS} xKey="month" label="Visitors by device, January to June" xLabel="Month" />
        </ChartContainer>
      </Panel>
      <Panel title="Visitors, Stacked">
        <ChartContainer config={CONFIG}>
          <AreaChart data={MONTHS} xKey="month" label="Visitors by device, stacked" xLabel="Month" />
        </ChartContainer>
      </Panel>
      <Panel title="Temperature (°C)">
        <LineChart
          data={TEMPERATURE}
          xKey="day"
          label="Daily high and low temperature"
          xLabel="Day"
          series={[
            { key: "high", label: "High" },
            { key: "low", label: "Low" },
          ]}
        />
      </Panel>
      <Panel title="Disk Usage">
        <PieChart
          data={STORAGE}
          xKey="kind"
          valueKey="megabytes"
          series={[{ key: "megabytes", label: "MB" }]}
          label="Disk usage by kind"
          xLabel="Kind"
          valueFormatter={(value) => `${value} MB`}
        />
      </Panel>
      <Panel title="In Colour">
        <BarChart
          data={MONTHS}
          xKey="month"
          height={160}
          label="Visitors in colour"
          series={[
            { key: "desktop", label: "Desktop", color: "blue" },
            { key: "mobile", label: "Mobile", color: "red", pattern: "diagonal" },
          ]}
        />
      </Panel>
      <Panel title="This Week">
        <table className="w-full border-collapse font-text type-ui">
          <tbody>
            {STATS.map((stat) => (
              <tr key={stat.label} className="h-8">
                <th scope="row" className="text-left font-normal">
                  {stat.label}
                </th>
                <td className="text-right tabular-nums">{stat.value}</td>
                <td className="w-24 pl-3 text-right">
                  <Sparkline data={stat.trend} width={80} height={16} label={`${stat.label} trend`} />
                </td>
              </tr>
            ))}
            <tr className="h-8">
              <th scope="row" className="text-left font-normal">
                Sessions
              </th>
              <td className="text-right tabular-nums">5,980</td>
              <td className="pl-3 text-right">
                <Sparkline data={[3, 5, 4, 7, 6, 8, 9, 7, 10, 12, 11, 13]} variant="bar" width={80} height={16} />
              </td>
            </tr>
            <tr className="h-8">
              <th scope="row" className="text-left font-normal">
                Load
              </th>
              <td className="text-right tabular-nums">41%</td>
              <td className="pl-3 text-right">
                <Sparkline
                  data={[30, 42, 38, 55, 47, 41, 60, 52, 44, 39, 43, 41]}
                  variant="area"
                  width={80}
                  height={16}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </Panel>
    </div>
  )
}
