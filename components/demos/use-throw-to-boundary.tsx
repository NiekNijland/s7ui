"use client"

import * as React from "react"

import { SystemErrorBoundary } from "@/components/retro/system-error"
import { Button } from "@/components/ui/button"
import { useThrowToBoundary } from "@/hooks/use-throw-to-boundary"

function SlowSave() {
  const throwToBoundary = useThrowToBoundary()
  const [saving, setSaving] = React.useState(false)
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="m-0 max-w-[48ch] font-text type-ui text-gray-dark">
        The save fails half a second later, outside rendering. The hook hands the error to the boundary around it.
      </p>
      <Button
        disabled={saving}
        onClick={() => {
          setSaving(true)
          window.setTimeout(() => throwToBoundary(new Error("The disk is full.")), 500)
        }}
      >
        {saving ? "Saving…" : "Save"}
      </Button>
    </div>
  )
}

export default function UseThrowToBoundaryDemo() {
  const [attempt, setAttempt] = React.useState(0)
  return (
    <SystemErrorBoundary resetKeys={[attempt]} showDetails onReset={() => setAttempt((count) => count + 1)}>
      <SlowSave key={attempt} />
    </SystemErrorBoundary>
  )
}
