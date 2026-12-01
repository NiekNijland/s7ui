"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"

import { Calendar } from "@/components/ui/calendar"

/* Fixed dates, so the example renders the same everywhere (and prerenders
 * under Next.js cacheComponents: a Calendar without `today` reads the clock). */
const MONTH = new Date(1991, 4, 1)
const TODAY = new Date(1991, 4, 13)

export default function CalendarDemo() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(1991, 4, 13))
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(1991, 4, 6),
    to: new Date(1991, 4, 17),
  })

  return (
    <div className="flex flex-wrap items-start gap-6">
      <Calendar
        mode="single"
        today={TODAY}
        defaultMonth={MONTH}
        selected={date}
        onSelect={setDate}
        className="s7-frame"
      />
      <Calendar
        mode="range"
        today={TODAY}
        defaultMonth={MONTH}
        selected={range}
        onSelect={setRange}
        className="s7-frame"
        showWeekNumber
      />
      <Calendar
        mode="single"
        captionLayout="dropdown"
        today={TODAY}
        startMonth={new Date(1984, 0, 1)}
        endMonth={new Date(1999, 11, 1)}
        defaultMonth={MONTH}
        className="s7-frame"
      />
      <Calendar mode="single" today={TODAY} className="s7-frame" />
    </div>
  )
}
