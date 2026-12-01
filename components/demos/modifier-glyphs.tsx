import { ModifierGlyph, Shortcut, type Modifier } from "@/components/ui/modifier-glyphs"
import { menuContentClass, menuItemClass, menuShortcutClass } from "@/lib/menu-styles"

const GLYPHS: { modifier: Modifier; name: string }[] = [
  { modifier: "⌘", name: "Command" },
  { modifier: "⌥", name: "Option" },
  { modifier: "⇧", name: "Shift" },
  { modifier: "⌃", name: "Control" },
]

const ITEMS = [
  { label: "New", keys: "⌘N" },
  { label: "Close", keys: "⌥⌘W" },
  { label: "Redo", keys: "⇧⌘Z" },
  { label: "Show Clipboard", keys: "⌃⌘C" },
]

export default function ModifierGlyphsDemo() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <ul className="m-0 flex list-none flex-col gap-2 p-0 font-text type-ui">
        {GLYPHS.map((glyph) => (
          <li key={glyph.modifier} className="flex items-center gap-2">
            <span className="grid size-4 place-items-center">
              <ModifierGlyph modifier={glyph.modifier} />
            </span>
            {glyph.name}
          </li>
        ))}
      </ul>
      <div className={`${menuContentClass} w-56`}>
        {ITEMS.map((item) => (
          <div key={item.keys} className={menuItemClass}>
            {item.label}
            <Shortcut keys={item.keys} className={menuShortcutClass} />
          </div>
        ))}
      </div>
    </div>
  )
}
