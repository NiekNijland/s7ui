import { HelpBalloonIcon, BombIcon, CautionIcon, NoteIcon, StopIcon } from "@/components/retro/alert-icons"

const ICONS = [
  { name: "StopIcon", Icon: StopIcon },
  { name: "NoteIcon", Icon: NoteIcon },
  { name: "CautionIcon", Icon: CautionIcon },
  { name: "BombIcon", Icon: BombIcon },
  { name: "HelpBalloonIcon", Icon: HelpBalloonIcon },
]

export default function AlertIconsDemo() {
  return (
    <ul className="flex flex-wrap gap-6">
      {ICONS.map(({ name, Icon }) => (
        <li key={name} className="flex w-28 flex-col items-center gap-2">
          <span className="grid size-11 place-items-center">
            <Icon />
          </span>
          <code className="font-mono text-xs">{name}</code>
        </li>
      ))}
      <li className="flex w-28 flex-col items-center gap-2">
        <span className="grid size-11 place-items-center s7-desktop">
          <BombIcon title="System error" className="bg-paper" />
        </span>
        <code className="font-mono text-xs">with title</code>
      </li>
    </ul>
  )
}
