"use client"

import * as React from "react"

import { ComputerIcon } from "@/components/retro/icons"
import { ShutDown } from "@/components/retro/shut-down"
import { Window } from "@/components/retro/window"
import { Button } from "@/components/ui/button"
import { WindowManagerProvider } from "@/hooks/use-window-manager"

export default function ShutDownDemo() {
  const [off, setOff] = React.useState(false)
  const buttonRef = React.useRef<HTMLButtonElement>(null)

  // A window manager of its own, so only these windows close (not the docs page).
  return (
    <WindowManagerProvider initialActiveId="notes">
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Window windowId="disk" title="Hard Disk" className="h-28">
            <p className="m-0 p-3 font-text type-ui">5 items</p>
          </Window>
          <Window windowId="letters" title="Letters" className="h-28">
            <p className="m-0 p-3 font-text type-ui">12 items</p>
          </Window>
          <Window windowId="notes" title="Notes" className="h-28">
            <p className="m-0 p-3 font-text type-ui">Remember to back up.</p>
          </Window>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button ref={buttonRef} onClick={() => setOff(true)}>
            Shut Down…
          </Button>
          <p className="m-0 font-text type-ui text-gray-dark">
            The windows close one by one, then the alert; after four seconds the screen switches off. Restart, or any
            key or click on the black screen, brings everything back.
          </p>
        </div>
      </div>
      <ShutDown open={off} onRestart={() => setOff(false)} icon={<ComputerIcon />} />
    </WindowManagerProvider>
  )
}
