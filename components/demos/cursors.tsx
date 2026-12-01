"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { useBusyCursor } from "@/hooks/use-busy-cursor"
import { BUSY_FRAMES, CURSOR_NAMES, Cursor, cursorCss, type CursorName } from "@/lib/cursors"

const NAMES: Record<CursorName, string> = {
  arrow: "Arrow",
  ibeam: "I-beam",
  crosshair: "Crosshair",
  "hand-open": "Open hand",
  "hand-closed": "Closed hand",
  busy: "Busy",
}

export default function CursorsDemo() {
  const [busy, setBusy] = React.useState(false)
  const panelRef = React.useRef<HTMLDivElement>(null)
  useBusyCursor(busy, { target: panelRef })

  React.useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setBusy(false), 3000)
    return () => window.clearTimeout(timer)
  }, [busy])

  return (
    <div className="flex flex-col gap-6">
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
        {CURSOR_NAMES.map((name) => (
          <li
            key={name}
            className="flex h-24 flex-col items-center justify-center gap-2 border border-ink s7-desktop"
            style={{ cursor: cursorCss(name) }}
          >
            <span className="grid size-12 place-items-center bg-paper">
              <Cursor name={name} scale={2} />
            </span>
            <span className="bg-paper px-1 font-text type-ui">{NAMES[name]}</span>
          </li>
        ))}
      </ul>
      <p className="m-0 font-text type-ui text-gray-dark">Point at a tile to try its cursor.</p>

      <div className="flex flex-col gap-2">
        <p className="m-0 font-chrome type-chrome">Busy frames</p>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: BUSY_FRAMES }, (_, frame) => (
            <span key={frame} className="grid size-10 place-items-center border border-ink bg-paper">
              <Cursor name="busy" frame={frame} scale={2} />
            </span>
          ))}
        </div>
      </div>

      <div
        ref={panelRef}
        className="flex flex-wrap items-center gap-3 border border-ink p-4"
        aria-label="Busy cursor test area"
        role="group"
      >
        <Button disabled={busy} onClick={() => setBusy(true)}>
          Work for 3 Seconds
        </Button>
        <p className="m-0 font-text type-ui" aria-live="polite">
          {busy ? "Working… (the watch shows over this box)" : "Idle."}
        </p>
      </div>
    </div>
  )
}
