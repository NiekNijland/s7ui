import { ComputerIcon, DocumentIcon, FloppyIcon } from "@/components/retro/icons"
import { AspectRatio } from "@/components/ui/aspect-ratio"

const FRAMES = [
  { ratio: 16 / 9, label: "16 : 9", Icon: ComputerIcon },
  { ratio: 4 / 3, label: "4 : 3", Icon: DocumentIcon },
  { ratio: 1, label: "1 : 1", Icon: FloppyIcon },
]

export default function AspectRatioDemo() {
  return (
    <div className="grid max-w-2xl grid-cols-[2fr_1.5fr_1fr] items-start gap-4">
      {FRAMES.map(({ ratio, label, Icon }) => (
        <figure key={label} className="grid gap-1">
          <div className="s7-frame">
            <AspectRatio ratio={ratio} className="grid place-items-center s7-checker">
              <span className="grid place-items-center gap-1 border border-ink bg-paper p-2">
                <Icon />
              </span>
            </AspectRatio>
          </div>
          <figcaption className="font-text type-ui">{label}</figcaption>
        </figure>
      ))}
    </div>
  )
}
