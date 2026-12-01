import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * The modifier key signs ⌘ ⌥ ⇧ ⌃, drawn at 1× on a 9×9 grid (the pixel
 * fonts have no such glyphs), and <Shortcut>, which writes a keyboard
 * equivalent the way System 7 menus did.
 *
 *   <Shortcut keys="⌥⌘W" />
 *
 * Sighted users see the glyphs; screen readers hear words instead
 * ("Option Command W"). Every spoken name can be replaced through `names`
 * (e.g. for another language), or the whole phrase through `label`.
 */

type Modifier = "⌘" | "⌥" | "⇧" | "⌃"

const MODIFIER_GLYPHS: Record<Modifier, readonly string[]> = {
  "⌘": [
    ".##...##.",
    "#..#.#..#",
    "#..#.#..#",
    ".#######.",
    "...#.#...",
    ".#######.",
    "#..#.#..#",
    "#..#.#..#",
    ".##...##.",
  ],
  "⌥": [
    ".........",
    ".........",
    "###...###",
    "...#.....",
    "....#....",
    ".....#...",
    "......###",
    ".........",
    ".........",
  ],
  "⇧": [
    "....#....",
    "...#.#...",
    "..#...#..",
    ".#.....#.",
    "###...###",
    "..#...#..",
    "..#...#..",
    "..#...#..",
    "..#####..",
  ],
  "⌃": [
    ".........",
    "....#....",
    "...#.#...",
    "..#...#..",
    ".#.....#.",
    "#.......#",
    ".........",
    ".........",
    ".........",
  ],
}

/** English names read out for modifiers and special keys. */
const DEFAULT_KEY_NAMES: Record<string, string> = {
  "⌘": "Command",
  "⌥": "Option",
  "⇧": "Shift",
  "⌃": "Control",
  "↩": "Return",
  "⌅": "Enter",
  "⌫": "Delete",
  "⌦": "Forward Delete",
  "⎋": "Escape",
  "⇥": "Tab",
  "←": "Left Arrow",
  "→": "Right Arrow",
  "↑": "Up Arrow",
  "↓": "Down Arrow",
  " ": "Space",
}

function isModifier(char: string): char is Modifier {
  return char in MODIFIER_GLYPHS
}

/**
 * Splits a shortcut into its leading modifier signs and the key that
 * follows: "⌥⌘W" → { modifiers: ["⌥", "⌘"], key: "W" }. Anything that
 * does not start with a sign ("F5", "Ctrl+N") is kept whole as the key.
 */
function parseShortcut(keys: string): { modifiers: Modifier[]; key: string } {
  const chars = Array.from(keys)
  const modifiers: Modifier[] = []
  while (chars.length > 0 && isModifier(chars[0])) modifiers.push(chars.shift() as Modifier)
  return { modifiers, key: chars.join("") }
}

/** The words a screen reader should say for a shortcut, e.g. "Option Command W". */
function speakShortcut(keys: string, names?: Record<string, string>): string {
  const lookup = { ...DEFAULT_KEY_NAMES, ...names }
  const { modifiers, key } = parseShortcut(keys)
  const spokenKey = key === "" ? [] : [lookup[key] ?? (Array.from(key).length === 1 ? key.toUpperCase() : key)]
  return [...modifiers.map((modifier) => lookup[modifier]), ...spokenKey].join(" ")
}

/**
 * Menu shorthand: a single key gets the command sign ("N" → "⌘N", "⌫" →
 * "⌘⌫"). Anything longer ("⇧⌘Z", "F5", "Ctrl+N") is used as written.
 */
function withCommandKey(keys: string): string {
  const trimmed = keys.trim()
  const chars = Array.from(trimmed)
  return chars.length === 1 && !isModifier(chars[0]) ? `⌘${trimmed}` : keys
}

type ModifierGlyphProps = Omit<BitmapProps, "rows"> & { modifier: Modifier }

/** One modifier sign as a 9×9 bitmap (decorative unless you pass `title`). */
function ModifierGlyph({ modifier, ...props }: ModifierGlyphProps) {
  return <Bitmap data-slot="modifier-glyph" rows={MODIFIER_GLYPHS[modifier]} {...props} />
}

type ShortcutProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The shortcut as written in a menu, e.g. "⌘N", "⇧⌘Z" or "F5". */
  keys: string
  /** Spoken names merged over the English defaults, e.g. `{ "⌥": "Alt" }`. */
  names?: Record<string, string>
  /** Replaces the whole spoken text. */
  label?: string
}

function Shortcut({ keys, names, label, className, ...props }: ShortcutProps) {
  const { modifiers, key } = parseShortcut(keys)

  return (
    <span
      data-slot="shortcut"
      className={cn("inline-flex items-center gap-px whitespace-nowrap", className)}
      {...props}
    >
      <span aria-hidden="true" className="inline-flex items-center gap-px">
        {modifiers.map((modifier, index) => (
          <ModifierGlyph key={index} modifier={modifier} />
        ))}
        {key !== "" && <span>{key}</span>}
      </span>
      <span className="sr-only">{label ?? speakShortcut(keys, names)}</span>
    </span>
  )
}

export {
  DEFAULT_KEY_NAMES,
  MODIFIER_GLYPHS,
  ModifierGlyph,
  Shortcut,
  isModifier,
  parseShortcut,
  speakShortcut,
  withCommandKey,
  type Modifier,
  type ModifierGlyphProps,
  type ShortcutProps,
}
