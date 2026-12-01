"use client"

import * as React from "react"

import { CompactBezel } from "@/components/retro/compact-bezel"
import { DesktopIcon } from "@/components/retro/desktop-icon"
import { DocumentIcon, FolderIcon, HardDiskIcon } from "@/components/retro/icons"
import { Window } from "@/components/retro/window"
import { Bitmap } from "@/components/ui/bitmap"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

// A placeholder badge: put your own small logo here.
const BADGE = [
  "....####....",
  "..##oooo##..",
  ".#oo####oo#.",
  ".#o#oooo#o#.",
  "#o#oo##oo#o#",
  "#o#o#oo#o#o#",
  "#o#o#oo#o#o#",
  "#o#oo##oo#o#",
  ".#o#oooo#o#.",
  ".#oo####oo#.",
  "..##oooo##..",
  "....####....",
]

const EFFECTS = ["scanlines", "vignette", "glow", "curvature", "flicker"] as const

const EFFECT_LABELS: Record<(typeof EFFECTS)[number], string> = {
  scanlines: "Scan Lines",
  vignette: "Vignette",
  glow: "Glow",
  curvature: "Curvature",
  flicker: "Flicker",
}

export default function CompactBezelDemo() {
  const [powered, setPowered] = React.useState(true)
  const [effects, setEffects] = React.useState<Record<(typeof EFFECTS)[number], boolean>>({
    scanlines: true,
    vignette: true,
    glow: true,
    curvature: false,
    flicker: false,
  })
  const [clicks, setClicks] = React.useState(0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button onClick={() => setPowered((on) => !on)} aria-pressed={!powered}>
          {powered ? "Power off" : "Power on"}
        </Button>
        {EFFECTS.map((name) => (
          <Label key={name}>
            <Checkbox
              checked={effects[name]}
              onCheckedChange={(checked) => setEffects((current) => ({ ...current, [name]: checked === true }))}
            />
            {EFFECT_LABELS[name]}
          </Label>
        ))}
      </div>

      <CompactBezel
        powered={powered}
        maxScale={2}
        screenLabel="Screen"
        badge={<Bitmap rows={BADGE} className="text-ink" />}
        {...effects}
      >
        <div className="flex h-full flex-col s7-desktop">
          <div className="flex h-5 shrink-0 items-center gap-4 border-b border-ink bg-paper px-3 font-chrome type-chrome">
            <span>File</span>
            <span>Edit</span>
            <span>View</span>
          </div>
          <div className="relative flex flex-1 gap-3 p-3">
            <Window title="Welcome" className="h-fit w-64" active>
              <div className="flex flex-col gap-3 p-3 font-text type-ui">
                <p className="m-0">This is live DOM inside the screen. Buttons work, text is selectable.</p>
                <Button size="sm" className="self-start" onClick={() => setClicks((count) => count + 1)}>
                  Clicked {clicks}×
                </Button>
              </div>
            </Window>
            <div className="ml-auto flex flex-col gap-2">
              <DesktopIcon value="hd" icon={<HardDiskIcon />} label="Hard Disk" />
              <DesktopIcon value="work" icon={<FolderIcon />} label="Work" />
              <DesktopIcon value="notes" icon={<DocumentIcon />} label="Notes" />
            </div>
          </div>
        </div>
      </CompactBezel>
    </div>
  )
}
