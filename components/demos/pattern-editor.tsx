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
        <div className="flex flex-col gap-3 p-3">
          <PatternEditor value={pattern} onChange={setPattern} />
          <pre aria-label="Pattern bits" className="m-0 font-mono text-xs leading-tight">
            {pattern.bits.join("\n")}
          </pre>
        </div>
      </Window>
    </Desktop>
  )
}
