"use client"

import * as React from "react"

import { StartupScreen } from "@/components/retro/startup-screen"
import { ApplicationIcon, FloppyIcon, MailIcon } from "@/components/retro/icons"
import { Button } from "@/components/ui/button"

export default function StartupScreenDemo() {
  // Remount to replay; `once={false}` so the demo ignores sessionStorage.
  const [run, setRun] = React.useState(0)

  return (
    <div className="flex flex-col items-start gap-3">
      <Button onClick={() => setRun((count) => count + 1)}>Restart</Button>
      <p className="font-text type-ui text-gray-dark">
        Shows once per session for at most a second; a click or key press skips it. Never under “reduce motion”.
      </p>
      {run > 0 && (
        <StartupScreen
          key={run}
          once={false}
          message="Welcome to s7ui."
          extensions={[
            <FloppyIcon key="floppy" size={16} />,
            <MailIcon key="mail" size={16} />,
            <ApplicationIcon key="app" size={16} />,
          ]}
        />
      )}
    </div>
  )
}
