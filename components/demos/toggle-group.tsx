import { Bitmap } from "@/components/ui/bitmap"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

// Original 11×9 alignment glyphs.
const ALIGN = {
  left: [
    "###########",
    "...........",
    "#######....",
    "...........",
    "###########",
    "...........",
    "#######....",
    "...........",
    "#########..",
  ],
  center: [
    "###########",
    "...........",
    "..#######..",
    "...........",
    "###########",
    "...........",
    "..#######..",
    "...........",
    ".#########.",
  ],
  right: [
    "###########",
    "...........",
    "....#######",
    "...........",
    "###########",
    "...........",
    "....#######",
    "...........",
    "..#########",
  ],
} as const

const BOLD = ["######.", "##...##", "##...##", "##...##", "######.", "##...##", "##...##", "##...##", "######."]
const ITALIC = ["...####", "....##.", "....##.", "...##..", "...##..", "..##...", "..##...", ".##....", "####..."]
const UNDERLINE = ["#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", ".#####.", ".......", "#######"]

export default function ToggleGroupDemo() {
  return (
    <div className="flex flex-col gap-5">
      <ToggleGroup type="single" defaultValue="left" aria-label="Text alignment">
        {(["left", "center", "right"] as const).map((align) => (
          <ToggleGroupItem key={align} value={align} aria-label={`Align ${align}`}>
            <Bitmap rows={ALIGN[align]} />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <ToggleGroup type="multiple" variant="outline" defaultValue={["bold"]} aria-label="Text style">
        <ToggleGroupItem value="bold" aria-label="Bold">
          <Bitmap rows={BOLD} />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <Bitmap rows={ITALIC} />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
          <Bitmap rows={UNDERLINE} />
        </ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup type="single" spacing={2} defaultValue="list" aria-label="View">
        <ToggleGroupItem value="icon">by Icon</ToggleGroupItem>
        <ToggleGroupItem value="list">by Name</ToggleGroupItem>
        <ToggleGroupItem value="date">by Date</ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup type="single" orientation="vertical" defaultValue="16" aria-label="Colors" className="w-36">
        <ToggleGroupItem value="2">Black &amp; White</ToggleGroupItem>
        <ToggleGroupItem value="16">16 Colors</ToggleGroupItem>
        <ToggleGroupItem value="256">256 Colors</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
