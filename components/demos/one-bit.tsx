"use client"

import * as React from "react"

import { OneBit } from "@/components/retro/one-bit"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

export default function OneBitDemo() {
  const [enabled, setEnabled] = React.useState(true)
  const [levels, setLevels] = React.useState(2)
  const [hue, setHue] = React.useState(200)
  const [clicks, setClicks] = React.useState(0)
  const id = React.useId()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2">
          <Checkbox id={`${id}-enabled`} checked={enabled} onCheckedChange={(value) => setEnabled(value === true)} />
          <Label htmlFor={`${id}-enabled`}>1-bit</Label>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor={`${id}-levels`}>Levels:</Label>
          <NativeSelect id={`${id}-levels`} value={levels} onChange={(event) => setLevels(Number(event.target.value))}>
            <NativeSelectOption value={2}>2 (1-bit)</NativeSelectOption>
            <NativeSelectOption value={3}>3</NativeSelectOption>
            <NativeSelectOption value={4}>4 (2-bit)</NativeSelectOption>
          </NativeSelect>
        </div>
      </div>

      <OneBit enabled={enabled} levels={levels} className="grid gap-4 border border-ink p-4 sm:grid-cols-[auto_1fr]">
        <div
          aria-hidden="true"
          className="size-40 animate-spin rounded-full [animation-duration:6s]"
          style={{
            background:
              "conic-gradient(from 0deg, #ff5f5f, #ffd25f, #7dff7a, #5fd7ff, #7a5fff, #ff5fd2, #ff5f5f), radial-gradient(circle, #fff, transparent)",
          }}
        />
        <div className="flex min-w-0 flex-col gap-3">
          <div
            className="h-16 border border-ink"
            style={{
              background: `linear-gradient(90deg, hsl(${hue} 90% 15%), hsl(${hue} 90% 55%), hsl(${hue} 90% 92%))`,
            }}
          />
          <div className="flex items-center gap-2">
            <Label htmlFor={`${id}-hue`}>Hue</Label>
            <input
              id={`${id}-hue`}
              type="range"
              min={0}
              max={360}
              value={hue}
              onChange={(event) => setHue(Number(event.target.value))}
              className="w-48 accent-ink"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Input aria-label="Type something" defaultValue="Still a real text field" className="w-56" />
            <Button onClick={() => setClicks((value) => value + 1)}>Clicked {clicks}×</Button>
          </div>
        </div>
      </OneBit>
      <p className="font-text type-ui text-gray-dark">
        Everything inside the frame is live HTML: the wheel spins, the field takes text, the button counts.
      </p>
    </div>
  )
}
