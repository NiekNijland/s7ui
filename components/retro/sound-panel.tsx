"use client"

import * as React from "react"

import { ControlPanel, ControlPanelSection } from "@/components/retro/control-panel"
import { Bitmap } from "@/components/ui/bitmap"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { ListBox } from "@/components/ui/list-box"
import { Slider } from "@/components/ui/slider"
import { useSoundSettings } from "@/hooks/use-beep"
import { beep, MAX_VOLUME, SOUND_VOICE_NAMES, SOUND_VOICES, type SoundSettings, type SoundVoiceName } from "@/lib/sound"
import { cn } from "@/lib/utils"

/*
 * A Sound control panel: a vertical speaker-volume slider (0–7), the
 * alert voices of lib/sound in a scrolling list, and the switch that turns
 * sound on (it starts off). Picking a voice, or letting go of the slider,
 * plays the alert as a preview, and every preview also fires the
 * "s7ui:beep" flash event, so with sound off or at volume 0 you still see
 * it.
 *
 * Uncontrolled it reads and saves the shared settings (localStorage key
 * "s7ui:sound"), so useBeep() anywhere on the page follows it. Pass
 * value/onValueChange to keep the settings yourself.
 */

type SoundPanelLabels = {
  volume: string
  voices: string
  enabled: string
  /** Under the switch while sound is off. */
  offHint: string
  /** Under the switch at volume 0. */
  mutedHint: string
  voiceNames: Partial<Record<SoundVoiceName, string>>
}

const DEFAULT_LABELS: SoundPanelLabels = {
  volume: "Speaker Volume",
  voices: "Alert Sounds",
  enabled: "Play alert sounds",
  offHint: "Sound is off: alerts are visual only.",
  mutedHint: "Volume 0: alerts are visual only.",
  voiceNames: {},
}

const SPEAKER_ICON = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "..............##................",
  ".............#o#................",
  "............#oo#.........#......",
  "...........#ooo#....#.....#.....",
  "..........#oooo#.....#.....#....",
  ".........#ooooo#......#....#....",
  "...######oooooo#..#...#.....#...",
  "...#ooo#ooooooo#...#...#....#...",
  "...#ooo#ooooooo#...#...#....#...",
  "...#ooo#ooooooo#...#...#....#...",
  "...#ooo#ooooooo#...#...#....#...",
  "...#ooo#ooooooo#...#...#....#...",
  "...#ooo#ooooooo#...#...#....#...",
  "...#ooo#ooooooo#...#...#....#...",
  "...######oooooo#..#...#.....#...",
  ".........#ooooo#......#....#....",
  "..........#oooo#.....#.....#....",
  "...........#ooo#....#.....#.....",
  "............#oo#.........#......",
  ".............#o#................",
  "..............##................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
]

type SoundPanelProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** Draw the outer frame (pass false inside a <Window>). */
  framed?: boolean
  /** Settings (controlled). Omit to use the saved, shared settings. */
  value?: SoundSettings
  onValueChange?: (value: SoundSettings) => void
  /** Voices to offer, in order. */
  voices?: readonly SoundVoiceName[]
  labels?: Partial<SoundPanelLabels>
}

function SoundPanel({
  value: valueProp,
  onValueChange,
  voices = SOUND_VOICE_NAMES,
  labels: labelsProp,
  className,
  ...props
}: SoundPanelProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp, voiceNames: { ...labelsProp?.voiceNames } }
  const [stored, save] = useSoundSettings()
  const settings = valueProp ?? stored
  const [dragVolume, setDragVolume] = React.useState<number | null>(null)
  const volumeId = React.useId()
  const voicesId = React.useId()
  const hintId = React.useId()

  const update = (patch: Partial<SoundSettings>) => {
    const next = { ...settings, ...patch }
    if (valueProp === undefined) save(patch)
    onValueChange?.(next)
    return next
  }

  const preview = (next: SoundSettings) => beep(next.voice, next)

  // Dragging across the voice list previews once, on release, not per row.
  const pointerDown = React.useRef(false)
  const pendingPreview = React.useRef<SoundSettings | null>(null)
  const releaseVoicePointer = (play: boolean) => {
    pointerDown.current = false
    const next = pendingPreview.current
    pendingPreview.current = null
    if (play && next) preview(next)
  }

  const volume = dragVolume ?? settings.volume
  const hint = !settings.enabled ? labels.offHint : settings.volume === 0 ? labels.mutedHint : null
  const items = voices.map((voice) => ({ id: voice, name: labels.voiceNames[voice] ?? SOUND_VOICES[voice].title }))

  return (
    <ControlPanel data-slot="sound-panel" className={cn("w-[336px]", className)} {...props}>
      <ControlPanelSection icon={<Bitmap rows={SPEAKER_ICON} />} label={labels.voices} contentClassName="gap-3">
        <div className="flex gap-4">
          {/* Speaker volume: 0–7 with the numbers beside the ticks. */}
          <div className="flex shrink-0 flex-col items-center gap-1">
            <p id={volumeId} className="m-0 w-16 text-center font-chrome type-chrome">
              {labels.volume}
            </p>
            <div className="flex h-40 items-stretch">
              <Slider
                orientation="vertical"
                aria-labelledby={volumeId}
                min={0}
                max={MAX_VOLUME}
                step={1}
                ticks
                value={[volume]}
                onValueChange={([next]) => setDragVolume(next)}
                onValueCommit={([next]) => {
                  setDragVolume(null)
                  preview(update({ volume: next }))
                }}
              />
              <div aria-hidden="true" className="relative w-4 font-text type-ui">
                {Array.from({ length: MAX_VOLUME + 1 }, (_, step) => (
                  <span
                    key={step}
                    className="absolute left-0.5 translate-y-1/2 leading-none"
                    style={{ bottom: `calc(${step / MAX_VOLUME} * (100% - 10px) + 5px)` }}
                  >
                    {step}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p id={voicesId} className="m-0 font-chrome type-chrome">
              {labels.voices}
            </p>
            <ListBox
              aria-labelledby={voicesId}
              items={items}
              value={[settings.voice]}
              visibleRows={8}
              onPointerDown={(event) => {
                if (event.button === 0) pointerDown.current = true
              }}
              onPointerUp={() => releaseVoicePointer(true)}
              onPointerCancel={() => releaseVoicePointer(false)}
              onValueChange={([next]) => {
                if (!next || next === settings.voice) return
                const updated = update({ voice: next as SoundVoiceName })
                if (pointerDown.current) pendingPreview.current = updated
                else preview(updated)
              }}
              onOpen={(item) => preview({ ...settings, voice: item.id as SoundVoiceName })}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <Label>
            <Checkbox
              checked={settings.enabled}
              aria-describedby={hint ? hintId : undefined}
              onCheckedChange={(checked) => {
                const next = update({ enabled: checked === true })
                if (next.enabled) preview(next)
              }}
            />
            {labels.enabled}
          </Label>
          <p id={hintId} className={cn("m-0 min-h-4 pl-5 text-gray-dark", !hint && "invisible")}>
            {hint}
          </p>
        </div>
      </ControlPanelSection>
    </ControlPanel>
  )
}

export { SoundPanel, type SoundPanelProps, type SoundPanelLabels }
