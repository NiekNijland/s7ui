import { Bitmap } from "@/components/ui/bitmap"
import { Toggle } from "@/components/ui/toggle"

// Original 7×9 letter glyphs for the style buttons.
const BOLD = ["######.", "##...##", "##...##", "##...##", "######.", "##...##", "##...##", "##...##", "######."]
const ITALIC = ["...####", "....##.", "....##.", "...##..", "...##..", "..##...", "..##...", ".##....", "####..."]
const UNDERLINE = ["#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", ".#####.", ".......", "#######"]

export default function ToggleDemo() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle aria-label="Bold" defaultPressed>
          <Bitmap rows={BOLD} />
        </Toggle>
        <Toggle aria-label="Italic">
          <Bitmap rows={ITALIC} />
        </Toggle>
        <Toggle aria-label="Underline">
          <Bitmap rows={UNDERLINE} />
        </Toggle>
        <Toggle aria-label="Underline (disabled)" disabled>
          <Bitmap rows={UNDERLINE} />
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Toggle variant="outline" size="sm">
          Small
        </Toggle>
        <Toggle variant="outline" defaultPressed>
          Outline
        </Toggle>
        <Toggle size="lg">Large</Toggle>
      </div>
    </div>
  )
}
