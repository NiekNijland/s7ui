"use client"

import * as React from "react"

import { CopyProgress } from "@/components/retro/copy-progress"
import { Button } from "@/components/ui/button"

const FILES = [
  "Letter to Ann",
  "Budget 1992",
  "Recipes",
  "Garden Plan",
  "Reading List",
  "Invoice 0412",
  "Band Practice",
  "Holiday Photos",
  "Notes",
  "Quarterly Report",
  "Birthday Card",
  "To Do",
]

export default function CopyProgressDemo() {
  const [copied, setCopied] = React.useState(0)
  const [running, setRunning] = React.useState(false)
  const [stopped, setStopped] = React.useState(false)

  React.useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setCopied((count) => {
        if (count + 1 >= FILES.length) setRunning(false)
        return Math.min(FILES.length, count + 1)
      })
    }, 700)
    return () => window.clearInterval(timer)
  }, [running])

  const remaining = FILES.length - copied
  const done = remaining === 0

  return (
    <div className="flex flex-col items-start gap-4">
      <CopyProgress
        remaining={remaining}
        current={done ? undefined : FILES[copied]}
        value={(copied / FILES.length) * 100}
        onStop={() => {
          setRunning(false)
          setStopped(true)
        }}
        stopDisabled={!running}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="default"
          disabled={running}
          onClick={() => {
            if (done) setCopied(0)
            setStopped(false)
            setRunning(true)
          }}
        >
          {done ? "Copy Again" : copied > 0 ? "Resume" : "Copy"}
        </Button>
        <p className="m-0 font-text type-ui text-gray-dark" aria-live="polite">
          {stopped ? `Stopped with ${remaining} left.` : done ? "All items copied." : running ? "Copying…" : ""}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <p className="m-0 font-text type-ui text-gray-dark">Before the first item starts (no value):</p>
        <CopyProgress remaining={48} current="System Folder" labels={{ current: "Preparing:" }} />
      </div>
    </div>
  )
}
