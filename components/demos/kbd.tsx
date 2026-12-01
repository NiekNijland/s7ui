import { Kbd, KbdGroup, KbdShortcut } from "@/components/ui/kbd"
import { Shortcut } from "@/components/ui/modifier-glyphs"

const SHORTCUTS = ["⌘N", "⌘O", "⌥⌘W", "⇧⌘Z", "⌃⌘Q"]

const MENU = [
  ["New Folder", "⌘N"],
  ["Open", "⌘O"],
  ["Close Window", "⌘W"],
]

export default function KbdDemo() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Kbd>A</Kbd>
        <Kbd>Esc</Kbd>
        <Kbd>Return</Kbd>
        <KbdGroup>
          <Kbd>Shift</Kbd>
          <span className="font-chrome type-chrome">+</span>
          <Kbd>Tab</Kbd>
        </KbdGroup>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {SHORTCUTS.map((keys) => (
          <KbdShortcut key={keys} keys={keys} variant="keys" />
        ))}
        {/* Spoken names can be replaced, e.g. for a keyboard that says "Alt". */}
        <KbdShortcut keys="⌥⌘W" variant="keys" names={{ "⌥": "Alt" }} />
      </div>
      <div className="w-56 s7-frame font-chrome type-chrome">
        {MENU.map(([label, keys], index) => (
          <div
            key={label}
            data-highlighted={index === 1 ? "" : undefined}
            className="flex h-(--s7-menu-item-height) items-center justify-between pr-3 pl-4 data-highlighted:bg-highlight data-highlighted:text-highlight-foreground"
          >
            <span>{label}</span>
            <Shortcut keys={keys} />
          </div>
        ))}
      </div>
    </div>
  )
}
