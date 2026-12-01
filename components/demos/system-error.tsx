"use client"

import * as React from "react"

import { SystemErrorBoundary } from "@/components/retro/system-error"
import { Window } from "@/components/retro/window"
import { Button } from "@/components/ui/button"
import { useThrowToBoundary } from "@/hooks/use-throw-to-boundary"

function Crasher() {
  const [crashed, setCrashed] = React.useState(false)
  const throwToBoundary = useThrowToBoundary()
  if (crashed) throw new TypeError("Cannot read properties of undefined (reading 'title')")

  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 font-text type-ui">This window is wrapped in an error boundary.</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setCrashed(true)}>Crash me</Button>
        <Button
          onClick={() =>
            window.setTimeout(() => throwToBoundary(new RangeError("Maximum call stack size exceeded")), 300)
          }
        >
          Crash later
        </Button>
      </div>
    </div>
  )
}

function ScreenCrasher() {
  const [crashed, setCrashed] = React.useState(false)
  if (crashed) throw new Error("The demo asked for it")
  return (
    <Button className="self-start" onClick={() => setCrashed(true)}>
      Crash the whole screen
    </Button>
  )
}

export default function SystemErrorDemo() {
  const [count, setCount] = React.useState(0)
  const [attempt, setAttempt] = React.useState(0)

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
      <Window title="Notes">
        <div className="flex flex-1 flex-col p-4">
          <SystemErrorBoundary>
            <Crasher />
          </SystemErrorBoundary>
        </div>
      </Window>
      <div className="flex flex-col items-start gap-6">
        <Window title="Counter" className="w-full">
          <div className="flex items-center justify-between gap-3 p-4">
            <span className="font-chrome type-chrome" aria-live="polite">
              {count}
            </span>
            <Button onClick={() => setCount((value) => value + 1)}>Add one</Button>
          </div>
        </Window>
        <SystemErrorBoundary variant="screen" resetKeys={[attempt]} onReset={() => setAttempt((value) => value + 1)}>
          <ScreenCrasher />
        </SystemErrorBoundary>
      </div>
    </div>
  )
}
