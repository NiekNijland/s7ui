"use client"

import * as React from "react"

import { StartupScreen } from "@/components/retro/startup-screen"
import { ApplicationIcon, ComputerIcon, FloppyIcon, MailIcon } from "@/components/retro/icons"
import { Button } from "@/components/ui/button"

export default function StartupScreenDemo() {
  // Remount to replay; `once={false}` so the demo ignores sessionStorage.
  const [run, setRun] = React.useState(0)

  return (
    <div className="flex flex-col items-start gap-3">
      {/* A still of the welcome box, so the page shows it even under "reduce motion". */}
      <div aria-hidden="true" className="grid w-full max-w-md place-items-center s7-desktop p-6">
        <div className="s7-modal-frame">
          <div className="flex min-w-60 flex-col items-center gap-3 border-2 border-ink px-8 py-5">
            <ComputerIcon scale={2} />
            <p className="m-0 font-chrome type-chrome text-ink">Welcome to s7ui.</p>
            <div className="h-2.5 w-40 border border-ink bg-paper">
              <div className="h-full w-3/5 bg-(--s7-progress-fill)" />
            </div>
          </div>
        </div>
      </div>
      <Button onClick={() => setRun((count) => count + 1)}>Restart</Button>
      <p className="m-0 font-text type-ui text-gray-dark">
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
