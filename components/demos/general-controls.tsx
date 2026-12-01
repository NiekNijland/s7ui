"use client"

import * as React from "react"

import { Desktop } from "@/components/retro/desktop"
import {
  DEFAULT_GENERAL_CONTROLS,
  GeneralControls,
  type GeneralControlsValue,
} from "@/components/retro/general-controls"
import { Window } from "@/components/retro/window"

export default function GeneralControlsDemo() {
  const [settings, setSettings] = React.useState<GeneralControlsValue>(DEFAULT_GENERAL_CONTROLS)

  return (
    <Desktop className="min-h-96" style={{ "--s7-desktop-pattern": settings.pattern.css } as React.CSSProperties}>
      <Window title="General Controls" onClose={() => {}} className="w-fit max-w-full">
        <GeneralControls value={settings} onChange={setSettings} framed={false} />
      </Window>
    </Desktop>
  )
}
