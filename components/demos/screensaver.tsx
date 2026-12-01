"use client"

import * as React from "react"

import { ScreensaverProvider, useScreensaver } from "@/components/retro/screensaver"
import { ScreensaverPanel } from "@/components/retro/screensaver-panel"
import { Button } from "@/components/ui/button"

function StartNow() {
  const screensaver = useScreensaver()
  return (
    <div className="flex flex-col items-start gap-2">
      <Button onClick={() => screensaver?.start()}>Start now</Button>
      <p className="m-0 max-w-[48ch] font-text type-ui text-gray-dark">
        In this demo it also starts after 15 seconds without input, or when the pointer rests in the bottom-right corner
        for a second. Move the mouse, press a key or click to wake it; that click does nothing else.
      </p>
    </div>
  )
}

export default function ScreensaverDemo() {
  const [wakes, setWakes] = React.useState(0)
  return (
    <ScreensaverProvider
      module="floppy-flock"
      delay={15000}
      hotCorner="bottom-right"
      options={{ word: "HELLO" }}
      onWake={() => setWakes((count) => count + 1)}
    >
      <div className="flex flex-col items-start gap-6">
        <StartNow />
        <ScreensaverPanel
          delays={[
            { value: 15000, label: "15 seconds" },
            { value: 60000, label: "1 minute" },
            { value: 180000, label: "3 minutes" },
            { value: 0, label: "Never" },
          ]}
        />
        <p className="m-0 font-text type-ui text-gray-dark" aria-live="polite">
          Woken {wakes} {wakes === 1 ? "time" : "times"}.
        </p>
      </div>
    </ScreensaverProvider>
  )
}
