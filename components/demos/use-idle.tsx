"use client"

import { Button } from "@/components/ui/button"
import { useIdle } from "@/hooks/use-idle"

export default function UseIdleDemo() {
  const { idle, reset, activate } = useIdle(5000)
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="m-0 font-chrome type-chrome" aria-live="polite">
        {idle ? "Idle. Move the mouse or press a key." : "Active. Stay still for 5 seconds."}
      </p>
      <div className="flex gap-3">
        <Button onClick={activate}>Go idle now</Button>
        <Button variant="secondary" onClick={reset}>
          Reset
        </Button>
      </div>
    </div>
  )
}
