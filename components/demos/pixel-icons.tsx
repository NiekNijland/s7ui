import { Button } from "@/components/ui/button"
import { icons, type IconName } from "@/components/ui/pixel-icons"

const names = Object.keys(icons) as IconName[]

/* Each icon at 1× (as used), at 4× (to see the pixels) and in front of a button label. */
export default function PixelIconsDemo() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 lg:grid-cols-4">
      {names.map((name) => {
        const Icon = icons[name]
        return (
          <li key={name} className="flex flex-col items-center gap-3 border border-ink p-4">
            <span className="flex h-12 items-center gap-4">
              <Icon />
              <Icon scale={4} />
            </span>
            <Button size="sm">
              <Icon />
              {name}
            </Button>
            <code className="font-mono text-xs">{name}Icon</code>
          </li>
        )
      })}
    </ul>
  )
}
