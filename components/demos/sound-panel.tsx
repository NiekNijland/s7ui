"use client"

import { SoundPanel } from "@/components/retro/sound-panel"
import { Window } from "@/components/retro/window"
import { Button } from "@/components/ui/button"
import { useBeep, useBeepFlash } from "@/hooks/use-beep"
import { cn } from "@/lib/utils"

export default function SoundPanelDemo() {
  const beep = useBeep()
  const flashing = useBeepFlash()

  return (
    <div className="flex flex-col gap-4">
      {/* Every beep inverts this bar, so an alert is never sound-only. */}
      <div
        data-highlighted={flashing ? "" : undefined}
        className={cn(
          "flex h-5 items-center gap-4 border border-ink px-3 font-chrome type-chrome",
          flashing && "bg-ink text-paper",
        )}
      >
        <span>File</span>
        <span>Edit</span>
        <span>Sound</span>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Window title="Sound" onClose={() => {}} className="w-fit max-w-full">
          <SoundPanel framed={false} />
        </Window>
        <div className="flex max-w-[36ch] flex-col items-start gap-2">
          <Button onClick={() => beep()}>Beep</Button>
          <p className="m-0 font-text type-ui text-gray-dark">
            Sound starts off. Turn on “Play alert sounds” to hear the voices; with sound off or at volume 0 the bar
            above still flashes.
          </p>
        </div>
      </div>
    </div>
  )
}
