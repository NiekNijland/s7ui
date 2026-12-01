"use client"

import * as React from "react"

import { AlarmClock } from "@/components/retro/alarm-clock"
import { Window } from "@/components/retro/window"
import { Button } from "@/components/ui/button"

function nextMinute() {
  const date = new Date(Date.now() + 60_000)
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
}

export default function AlarmClockDemo() {
  const [alarm, setAlarm] = React.useState("07:30")
  const [alarmOn, setAlarmOn] = React.useState(false)
  const [log, setLog] = React.useState("")

  return (
    <div className="flex flex-wrap items-start gap-6">
      <Window title="Alarm Clock" onClose={() => {}} className="w-fit">
        <AlarmClock
          defaultExpanded
          alarm={alarm}
          onAlarmChange={setAlarm}
          alarmOn={alarmOn}
          onAlarmOnChange={setAlarmOn}
          onAlarm={(time) => setLog(`The alarm went off at ${time}.`)}
        />
      </Window>
      <div className="flex max-w-60 flex-col items-start gap-3 font-text type-ui">
        <p className="m-0" aria-live="polite">
          {log || "Set an alarm time and turn the alarm on; the clock rings when it comes round."}
        </p>
        <Button
          size="sm"
          onClick={() => {
            setAlarm(nextMinute())
            setAlarmOn(true)
          }}
        >
          Ring next minute
        </Button>
      </div>
    </div>
  )
}
