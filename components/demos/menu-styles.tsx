import { Shortcut } from "@/components/ui/modifier-glyphs"
import {
  menuContentClass,
  menuItemClass,
  menuLabelClass,
  menuSeparatorClass,
  menuShortcutClass,
} from "@/lib/menu-styles"

/*
 * A static menu drawn with the shared class strings: what every menu in the
 * kit (menu bar, drop-down, context menu, pop-up) is built from.
 */
export default function MenuStylesDemo() {
  return (
    <div className={`${menuContentClass} w-56`}>
      <div className={menuLabelClass}>Document</div>
      <div className={menuItemClass}>
        Open…
        <Shortcut keys="⌘O" className={menuShortcutClass} />
      </div>
      <div className={menuItemClass} data-highlighted="">
        Save
        <Shortcut keys="⌘S" className={menuShortcutClass} />
      </div>
      <div className={menuItemClass} data-disabled="" aria-disabled="true">
        Revert
      </div>
      <div role="separator" className={menuSeparatorClass} />
      <div className={menuItemClass}>Page Setup…</div>
      <div className={menuItemClass}>
        Print…
        <Shortcut keys="⌘P" className={menuShortcutClass} />
      </div>
    </div>
  )
}
