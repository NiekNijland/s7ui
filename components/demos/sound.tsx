"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useBeep, useBeepFlash, useSoundSettings } from "@/hooks/use-beep"
import { SOUND_VOICE_NAMES, SOUND_VOICES } from "@/lib/sound"
import { cn } from "@/lib/utils"

export default function SoundDemo() {
  const beep = useBeep()
  const flashing = useBeepFlash()
  const [settings, update] = useSoundSettings()

  return (
    <div className="flex max-w-md flex-col gap-3 font-text type-ui">
      {/* Every beep flashes this frame, so an alert is never sound-only. */}
      <div
        data-highlighted={flashing ? "" : undefined}
        className={cn(
          "flex h-5 items-center border border-ink px-2 font-chrome type-chrome",
          flashing && "bg-ink text-paper",
        )}
      >
        Alerts flash here
      </div>
      <Label>
        <Checkbox checked={settings.enabled} onCheckedChange={(checked) => update({ enabled: checked === true })} />
        Play alert sounds
      </Label>
      <div className="flex flex-wrap gap-2">
        {SOUND_VOICE_NAMES.map((voice) => (
          <Button key={voice} onClick={() => beep(voice)}>
            {SOUND_VOICES[voice].title}
          </Button>
        ))}
      </div>
      <p className="m-0 text-gray-dark">
        Sound is off until you turn it on, and the choice is remembered. With sound off the frame above still flashes.
      </p>
    </div>
  )
}
