"use client"

import * as React from "react"

import { TitleBar, TitleBarBox, TitleBarStripes, titleBarTitleClass } from "@/components/ui/title-bar-box"

export default function TitleBarBoxDemo() {
  const [closed, setClosed] = React.useState(0)
  const [zoomed, setZoomed] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="s7-frame">
        <TitleBar stripes={false}>
          <TitleBarStripes />
          <TitleBarBox label="Close" side="left" onClick={() => setClosed((count) => count + 1)} />
          <h3 className={titleBarTitleClass}>Untitled</h3>
          <TitleBarBox
            label="Zoom"
            glyph="zoom"
            side="right"
            aria-pressed={zoomed}
            onClick={() => setZoomed((value) => !value)}
          />
        </TitleBar>
        <div className="h-16 bg-paper" />
      </div>
      <p className="m-0 font-text type-ui text-gray-dark" aria-live="polite">
        Hold a box down to see its pressed state. Close clicked {closed} {closed === 1 ? "time" : "times"}; zoom{" "}
        {zoomed ? "on" : "off"}.
      </p>
    </div>
  )
}
