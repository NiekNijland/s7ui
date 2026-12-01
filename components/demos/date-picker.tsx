"use client"

import * as React from "react"

import { DatePicker } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/label"

/* A fixed "today", so the example renders the same everywhere. */
const TODAY = new Date(1991, 4, 13)

export default function DatePickerDemo() {
  const [created, setCreated] = React.useState<Date | null>(new Date(1991, 4, 13))

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2">
        <Label htmlFor="date-picker-demo-created" className="w-20 justify-end">
          Created:
        </Label>
        <DatePicker
          id="date-picker-demo-created"
          value={created}
          onValueChange={(date) => setCreated(date ?? null)}
          calendarProps={{ today: TODAY }}
        />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="date-picker-demo-due" className="w-20 justify-end">
          Due:
        </Label>
        <DatePicker id="date-picker-demo-due" placeholder="No date" calendarProps={{ today: TODAY }} />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="date-picker-demo-long" className="w-20 justify-end">
          Modified:
        </Label>
        <DatePicker
          id="date-picker-demo-long"
          defaultValue={new Date(1991, 4, 13)}
          formatDate={(date) =>
            date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
          }
          calendarProps={{
            today: TODAY,
            captionLayout: "dropdown",
            startMonth: new Date(1984, 0, 1),
            endMonth: new Date(1999, 11, 1),
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="date-picker-demo-disabled" className="w-20 justify-end">
          Locked:
        </Label>
        <DatePicker
          id="date-picker-demo-disabled"
          defaultValue={new Date(1991, 4, 13)}
          calendarProps={{ today: TODAY }}
          disabled
        />
      </div>
    </div>
  )
}
