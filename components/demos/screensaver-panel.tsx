"use client"

import * as React from "react"

import { ScreensaverPanel } from "@/components/retro/screensaver-panel"
import { Window } from "@/components/retro/window"

export default function ScreensaverPanelDemo() {
  const [module, setModule] = React.useState("night-shift")
  const [delay, setDelay] = React.useState(300000)
  const [tests, setTests] = React.useState(0)
  return (
    <div className="flex flex-col items-start gap-3">
      <Window title="Screensaver" onClose={() => {}} className="w-fit max-w-full">
        <ScreensaverPanel
          value={module}
          onValueChange={setModule}
          delay={delay}
          onDelayChange={setDelay}
          onTest={() => setTests((count) => count + 1)}
        />
      </Window>
      <p className="m-0 font-text type-ui text-gray-dark" aria-live="polite">
        Chosen: {module}, after {delay / 60000} min. Test pressed {tests} {tests === 1 ? "time" : "times"}.
      </p>
    </div>
  )
}
