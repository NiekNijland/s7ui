"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export default function ProgressDemo() {
  const [copied, setCopied] = React.useState(3)

  return (
    <div className="grid max-w-sm gap-6">
      <div className="grid gap-2">
        <p id="progress-demo-copy" className="font-text type-ui">
          Copying files: {copied} of 8
        </p>
        <Progress aria-labelledby="progress-demo-copy" value={copied} max={8} />
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setCopied((value) => Math.max(0, value - 1))}>
            Back
          </Button>
          <Button size="sm" onClick={() => setCopied((value) => Math.min(8, value + 1))}>
            Next
          </Button>
        </div>
      </div>
      <div className="grid gap-2">
        <p id="progress-demo-blue" className="font-text type-ui">
          Blue, 60%
        </p>
        <Progress aria-labelledby="progress-demo-blue" value={60} variant="blue" />
      </div>
      <div className="grid gap-2">
        <p id="progress-demo-wait" className="font-text type-ui">
          Preparing… (indeterminate)
        </p>
        <Progress aria-labelledby="progress-demo-wait" indeterminate />
      </div>
      <div className="grid gap-2">
        <p id="progress-demo-wait-blue" className="font-text type-ui">
          Indeterminate, blue
        </p>
        <Progress aria-labelledby="progress-demo-wait-blue" indeterminate variant="blue" />
      </div>
    </div>
  )
}
