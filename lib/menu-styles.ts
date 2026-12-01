/*
 * Shared look of every System 7 menu: menu bar menus, drop-down menus,
 * context menus and the pop-up menu of <Select>.
 *
 * - The menu: 1px frame and 1px shadow, no padding, the chrome face.
 * - Items: `--s7-menu-item-height` tall; the highlighted item (Radix sets
 *   `data-highlighted`, which globals.css also maps for forced colors)
 *   inverts. Disabled items are gray.
 * - Separators: a gray dotted line in a 16px row.
 *
 * Colour classes come before `type-chrome`/`type-ui` on purpose, so the
 * font size always survives class merging.
 */

const menuContentClass =
  "z-50 min-w-36 overflow-x-hidden overflow-y-auto s7-frame p-0 text-ink font-chrome type-chrome focus-visible:outline-hidden select-none"

const menuItemClass = [
  "relative flex h-(--s7-menu-item-height) w-full cursor-default items-center gap-2 pr-3 pl-4 whitespace-nowrap focus-visible:outline-hidden select-none",
  "data-highlighted:bg-highlight data-highlighted:text-highlight-foreground",
  "data-[variant=destructive]:text-(--s7-destructive) data-[variant=destructive]:data-highlighted:text-highlight-foreground",
  "data-disabled:pointer-events-none data-disabled:text-gray-mid",
  "data-inset:pl-6 [&_svg]:pointer-events-none [&_svg]:shrink-0",
].join(" ")

/** A submenu title also stays inverted while its submenu is open. */
const menuSubTriggerClass = [
  menuItemClass,
  "data-[state=open]:bg-highlight data-[state=open]:text-highlight-foreground",
].join(" ")

/** Holds the check mark of checkbox and radio items, left of the text. */
const menuIndicatorClass = "pointer-events-none absolute inset-y-0 left-1 flex items-center"

/** A non-interactive heading inside a menu. */
const menuLabelClass =
  "flex h-(--s7-menu-item-height) items-center pr-3 pl-4 text-gray-dark font-text type-ui data-inset:pl-6"

/** Gray dotted line in a 16px row (7px + 1px + 8px). */
const menuSeparatorClass = "pointer-events-none mt-[7px] mb-2 s7-dotted"

/** Keyboard equivalent, pushed to the right edge of the item. */
const menuShortcutClass = "ml-auto inline-flex items-center pl-6"

export {
  menuContentClass,
  menuIndicatorClass,
  menuItemClass,
  menuLabelClass,
  menuSeparatorClass,
  menuShortcutClass,
  menuSubTriggerClass,
}
