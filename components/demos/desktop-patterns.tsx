"use client"

import * as React from "react"

import { Desktop, type DesktopPattern } from "@/components/retro/desktop"
import { DesktopPatterns } from "@/components/retro/desktop-patterns"
import { Window } from "@/components/retro/window"

export default function DesktopPatternsDemo() {
  const [pattern, setPattern] = React.useState<DesktopPattern>("gray")

  return (
    <Desktop pattern={pattern} className="min-h-72">
      <Window title="Desktop Patterns" onClose={() => {}} className="w-72">
        <DesktopPatterns value={pattern} onChange={setPattern} />
      </Window>
    </Desktop>
  )
}
