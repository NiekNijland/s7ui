"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { LittleArrows, NumberStepper } from "@/components/ui/little-arrows"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export default function LittleArrowsDemo() {
  const [month, setMonth] = React.useState(2)
  const [cache, setCache] = React.useState(96)

  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-2">
        <Label htmlFor="little-arrows-demo-cache">Cache size:</Label>
        <NumberStepper
          id="little-arrows-demo-cache"
          value={cache}
          onValueChange={setCache}
          min={32}
          max={512}
          step={32}
          format={(value) => `${value}K`}
          parse={(text) => {
            const number = parseInt(text, 10)
            return Number.isNaN(number) ? null : number
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="little-arrows-demo-copies">Copies:</Label>
        <NumberStepper id="little-arrows-demo-copies" defaultValue={1} min={1} max={99} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-chrome type-chrome" id="little-arrows-demo-month-label">
          Month:
        </span>
        <span
          aria-live="polite"
          aria-labelledby="little-arrows-demo-month-label"
          className="inline-flex h-(--s7-control-height) w-12 items-center border border-ink px-2 font-text type-ui"
        >
          {MONTHS[month]}
        </span>
        <LittleArrows
          aria-label="Month"
          onIncrement={() => setMonth((value) => (value + 1) % 12)}
          onDecrement={() => setMonth((value) => (value + 11) % 12)}
          incrementLabel="Next month"
          decrementLabel="Previous month"
        />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="little-arrows-demo-disabled">Disabled:</Label>
        <NumberStepper id="little-arrows-demo-disabled" defaultValue={8} disabled />
      </div>
    </div>
  )
}
