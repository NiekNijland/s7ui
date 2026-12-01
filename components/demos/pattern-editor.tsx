"use client"

import * as React from "react"

import { Desktop } from "@/components/retro/desktop"
import {
  PATTERN_PRESETS,
  PatternEditor,
  toPatternValue,
  type DesktopPatternValue,
} from "@/components/retro/pattern-editor"
import { Window } from "@/components/retro/window"

export default function PatternEditorDemo() {
  const [pattern, setPattern] = React.useState<DesktopPatternValue>(() => toPatternValue(PATTERN_PRESETS.weave))

  return (
    <Desktop className="min-h-80" style={{ "--s7-desktop-pattern": pattern.css } as React.CSSProperties}>
      <Window title="Desktop Pattern" onClose={() => {}} className="w-fit">
        <div className="p-3">
          <PatternEditor value={pattern} onChange={setPattern} />
        </div>
      </Window>
    </Desktop>
  )
}
