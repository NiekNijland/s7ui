"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"

import { Calendar } from "@/components/ui/calendar"

/* Fixed dates, so the example renders the same everywhere. */
const MONTH = new Date(1991, 4, 1)

export default function CalendarDemo() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(1991, 4, 13))
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(1991, 4, 6),
    to: new Date(1991, 4, 17),
  })

  return (
    <div className="flex flex-wrap items-start gap-6">
      <Calendar mode="single" defaultMonth={MONTH} selected={date} onSelect={setDate} className="s7-frame" />
      <Calendar
        mode="range"
        defaultMonth={MONTH}
        selected={range}
        onSelect={setRange}
        className="s7-frame"
        showWeekNumber
      />
      <Calendar
        mode="single"
        captionLayout="dropdown"
        startMonth={new Date(1984, 0, 1)}
        endMonth={new Date(1999, 11, 1)}
        defaultMonth={MONTH}
        className="s7-frame"
      />
      <Calendar mode="single" className="s7-frame" />
    </div>
  )
}
