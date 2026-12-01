"use client"

import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { Input } from "@/components/ui/input"
import { ModifierGlyph, Shortcut, parseShortcut, type Modifier } from "@/components/ui/modifier-glyphs"
import { isEditableTarget, isInsideOrBehindModal } from "@/lib/keyboard"
import { cn } from "@/lib/utils"

/*
 * An on-screen keyboard in the spirit of the Key Caps desk accessory: a
 * text field at the top and a compact ANSI keyboard (the 60% block: no
 * function row, arrows or keypad) underneath. Put it in a <Window>.
 *
 * - Keys invert while they are held on the physical keyboard. It listens
 *   on window keydown/keyup (by KeyboardEvent.code, so it follows key
 *   positions, not the typed character) only while mounted and
 *   `listening` is true, and lets go of every key when the window blurs.
 * - Holding Shift or Option (Alt) switches the legends to that layer, as
 *   does Caps Lock for letters. Legends follow a US layout; replace any
 *   of them through `layout`.
 * - Typed characters show in the field. It is a real text field, so it
 *   takes typing, pasting and screen readers as usual. With `typeAnywhere`
 *   (off by default) keys typed while nothing else has focus land in it
 *   too, except Space, IME composition and keys behind a modal layer.
 *   Clicking an on-screen key types its character; clicking Shift or
 *   Option latches that layer for one character.
 * - `highlight={["⌘K", { keys: "⇧⌘P", label: "Command palette" }]}` marks
 *   the keys of shortcuts with a heavy frame. The drawn keyboard is
 *   aria-hidden; the highlighted shortcuts are also listed as text below
 *   it, with their spoken names.
 */

type KeySpec = {
  code: string
  /** Width in key units (1 = a letter key). */
  width?: number
  /** Drawn instead of a legend (modifiers and special keys). */
  glyph?: "shift" | "option" | "command" | "control" | "capsLock" | "tab" | "delete" | "return"
}

const keys = (codes: string) => codes.split(" ").map((code) => ({ code }))

// The ANSI 60% block, 15 units wide.
const ROWS: readonly (readonly KeySpec[])[] = [
  [
    ...keys("Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal"),
    { code: "Backspace", width: 2, glyph: "delete" },
  ],
  [
    { code: "Tab", width: 1.5, glyph: "tab" },
    ...keys("KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight"),
    { code: "Backslash", width: 1.5 },
  ],
  [
    { code: "CapsLock", width: 1.75, glyph: "capsLock" },
    ...keys("KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote"),
    { code: "Enter", width: 2.25, glyph: "return" },
  ],
  [
    { code: "ShiftLeft", width: 2.25, glyph: "shift" },
    ...keys("KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash"),
    { code: "ShiftRight", width: 2.75, glyph: "shift" },
  ],
  [
    { code: "ControlLeft", width: 1.5, glyph: "control" },
    { code: "AltLeft", width: 1.25, glyph: "option" },
    { code: "MetaLeft", width: 1.5, glyph: "command" },
    { code: "Space", width: 6.5 },
    { code: "MetaRight", width: 1.5, glyph: "command" },
    { code: "AltRight", width: 1.25, glyph: "option" },
    { code: "ControlRight", width: 1.5, glyph: "control" },
  ],
]

type KeyboardLayer = Record<string, string>

type KeyboardLayout = {
  base: KeyboardLayer
  shift: KeyboardLayer
  option: KeyboardLayer
}

const LETTERS = "qwertyuiopasdfghjklzxcvbnm"
const letterLayer = (upper: boolean) =>
  Object.fromEntries(
    [...LETTERS].map((letter) => [`Key${letter.toUpperCase()}`, upper ? letter.toUpperCase() : letter]),
  )

const zip = (codes: string, chars: string) => {
  const list = codes.split(" ")
  return Object.fromEntries([...chars].map((char, index) => [list[index], char]))
}

const SYMBOL_CODES =
  "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal BracketLeft BracketRight Backslash Semicolon Quote Comma Period Slash"

/** US layout, with the Option layer of the US keyboard of the era. */
const US_LAYOUT: KeyboardLayout = {
  base: { ...letterLayer(false), ...zip(SYMBOL_CODES, "`1234567890-=[]\\;',./"), Space: " " },
  shift: { ...letterLayer(true), ...zip(SYMBOL_CODES, '~!@#$%^&*()_+{}|:"<>?'), Space: " " },
  option: {
    ...zip(`${SYMBOL_CODES} ${"KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP"}`, "`¡™£¢∞§¶•ªº–≠“‘«…æ≤≥÷œ∑´®†¥¨ˆøπ"),
    ...zip("KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL KeyZ KeyX KeyC KeyV KeyB KeyN KeyM", "åß∂ƒ©˙∆˚¬Ω≈ç√∫˜µ"),
    Space: " ",
  },
}

/* Glyphs for the special keys (original 1× drawings). */
const KEY_GLYPHS: Record<string, readonly string[]> = {
  capsLock: [
    "....#....",
    "...#.#...",
    "..#...#..",
    ".#.....#.",
    "###...###",
    "..#...#..",
    "..#####..",
    ".........",
    "..#####..",
  ],
  tab: [
    ".........",
    ".........",
    ".....#..#",
    "......#.#",
    "#########",
    "......#.#",
    ".....#..#",
    ".........",
    ".........",
  ],
  delete: [
    "...########",
    "..#.......#",
    ".#..#...#.#",
    "#....#.#..#",
    "#.....#...#",
    "#....#.#..#",
    ".#..#...#.#",
    "..#.......#",
    "...########",
  ],
  return: [
    "........#",
    "........#",
    "..#.....#",
    ".##.....#",
    "#########",
    ".##......",
    "..#......",
    ".........",
    ".........",
  ],
}

const MODIFIER_FOR_GLYPH: Partial<Record<NonNullable<KeySpec["glyph"]>, Modifier>> = {
  shift: "⇧",
  option: "⌥",
  command: "⌘",
  control: "⌃",
}

const MODIFIER_CODES: Record<Modifier, string[]> = {
  "⌘": ["MetaLeft", "MetaRight"],
  "⌥": ["AltLeft", "AltRight"],
  "⇧": ["ShiftLeft", "ShiftRight"],
  "⌃": ["ControlLeft", "ControlRight"],
}

const NAMED_CODES: Record<string, string> = {
  "↩": "Enter",
  "⌅": "Enter",
  "⇥": "Tab",
  "⌫": "Backspace",
  " ": "Space",
  Space: "Space",
  Tab: "Tab",
  Return: "Enter",
  Enter: "Enter",
  Delete: "Backspace",
}

/** Codes of every key in a shortcut such as "⇧⌘K". */
function shortcutCodes(keysText: string, layout: KeyboardLayout): string[] {
  const { modifiers, key } = parseShortcut(keysText)
  const codes = modifiers.flatMap((modifier) => MODIFIER_CODES[modifier])
  if (key in NAMED_CODES) return [...codes, NAMED_CODES[key]]
  const match = Object.keys(layout.base).find(
    (code) => layout.base[code] === key.toLowerCase() || layout.shift[code] === key,
  )
  return match ? [...codes, match] : codes
}

type HighlightEntry = string | { keys: string; label?: string }

type KeyboardViewerLabels = {
  /** Name of the whole viewer. */
  viewer: string
  /** Accessible name of the text field. */
  field: string
  placeholder: string
  /** Heading of the list of highlighted shortcuts. */
  shortcuts: string
}

const DEFAULT_LABELS: KeyboardViewerLabels = {
  viewer: "Keyboard viewer",
  field: "Typed text",
  placeholder: "Type something…",
  shortcuts: "Shortcuts",
}

type KeyboardViewerProps = Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  /** Watch the physical keyboard (window keydown/keyup). */
  listening?: boolean
  /** Text in the field. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /**
   * Keys typed inside the viewer, or while nothing on the page has focus,
   * go into the field. Off by default: it takes keys from the whole page.
   * Space, IME composition and keys behind a modal layer are never taken.
   */
  typeAnywhere?: boolean
  /** Shortcuts to mark, e.g. ["⌘K", { keys: "⇧⌘P", label: "Command palette" }]. */
  highlight?: readonly HighlightEntry[]
  /** Legends merged over the US layout, per layer, keyed by KeyboardEvent.code. */
  layout?: { [Layer in keyof KeyboardLayout]?: KeyboardLayer }
  /** Size of one key unit in CSS pixels. */
  unit?: number
  labels?: Partial<KeyboardViewerLabels>
}

function KeyboardViewer({
  listening = true,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  typeAnywhere = false,
  highlight = [],
  layout: layoutProp,
  unit = 24,
  labels: labelsProp,
  className,
  ...props
}: KeyboardViewerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const layout: KeyboardLayout = {
    base: { ...US_LAYOUT.base, ...layoutProp?.base },
    shift: { ...US_LAYOUT.shift, ...layoutProp?.shift },
    option: { ...US_LAYOUT.option, ...layoutProp?.option },
  }
  const [localValue, setLocalValue] = React.useState(defaultValue)
  const value = valueProp ?? localValue
  const [held, setHeld] = React.useState<ReadonlySet<string>>(() => new Set())
  const [capsLock, setCapsLock] = React.useState(false)
  // On-screen modifiers latched by a click, for one character.
  const [latched, setLatched] = React.useState<{ shift: boolean; option: boolean }>({ shift: false, option: false })
  const [clicked, setClicked] = React.useState<string | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)

  const setValue = (next: string) => {
    if (valueProp === undefined) setLocalValue(next)
    onValueChange?.(next)
  }
  // The listeners below read the latest value without re-subscribing.
  const latest = React.useRef({ value, setValue, typeAnywhere })
  React.useEffect(() => {
    latest.current = { value, setValue, typeAnywhere }
  })

  React.useEffect(() => {
    if (!listening) return
    const down = (event: KeyboardEvent) => {
      setCapsLock(event.getModifierState?.("CapsLock") ?? false)
      if (event.code) setHeld((current) => (current.has(event.code) ? current : new Set(current).add(event.code)))
      const { value: text, setValue: write, typeAnywhere: anywhere } = latest.current
      const target = event.target
      const inside = target instanceof Node && rootRef.current?.contains(target) === true
      const free =
        ((target === document.body || target === document.documentElement) && !isInsideOrBehindModal(target)) ||
        (inside && !isEditableTarget(target))
      if (!anywhere || !free || event.metaKey || event.ctrlKey || event.defaultPrevented || event.isComposing) return
      if ((event.key.length === 1 && event.key !== " ") || event.key === "Backspace") {
        event.preventDefault()
        write(event.key === "Backspace" ? text.slice(0, -1) : text + event.key)
      }
    }
    const up = (event: KeyboardEvent) => {
      setCapsLock(event.getModifierState?.("CapsLock") ?? false)
      setHeld((current) => {
        // Releasing Command can swallow the keyup of keys pressed with it.
        if (event.key === "Meta")
          return new Set(
            [...current].filter(
              (code) => code.startsWith("Shift") || code.startsWith("Alt") || code.startsWith("Control"),
            ),
          )
        if (!current.has(event.code)) return current
        const next = new Set(current)
        next.delete(event.code)
        return next
      })
    }
    const release = () => setHeld(new Set())
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", release)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", release)
      setHeld(new Set())
    }
  }, [listening])

  const shift = latched.shift || held.has("ShiftLeft") || held.has("ShiftRight")
  const option = latched.option || held.has("AltLeft") || held.has("AltRight")

  const legend = (code: string) => {
    if (option) return layout.option[code] ?? layout.base[code] ?? ""
    const letter = code.startsWith("Key")
    if (shift !== (letter && capsLock)) return layout.shift[code] ?? layout.base[code] ?? ""
    return layout.base[code] ?? ""
  }

  const entries = highlight.map((entry) => (typeof entry === "string" ? { keys: entry } : entry))
  const marked = new Set(entries.flatMap((entry) => shortcutCodes(entry.keys, layout)))

  const clickKey = (spec: KeySpec) => {
    if (spec.glyph === "shift") return setLatched((current) => ({ ...current, shift: !current.shift }))
    if (spec.glyph === "option") return setLatched((current) => ({ ...current, option: !current.option }))
    if (spec.glyph === "capsLock") return setCapsLock((current) => !current)
    if (spec.glyph === "delete") return setValue(value.slice(0, -1))
    if (spec.glyph) return
    const char = legend(spec.code)
    if (char) setValue(value + char)
    setLatched({ shift: false, option: false })
  }

  const gap = Math.max(2, Math.round(unit / 8))
  const width = 15 * unit
  const height = ROWS.length * unit

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={labels.viewer}
      data-slot="keyboard-viewer"
      className={cn("inline-flex flex-col gap-2 bg-paper p-2 text-ink", className)}
      {...props}
    >
      <Input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label={labels.field}
        placeholder={labels.placeholder}
        spellCheck={false}
        autoComplete="off"
        data-slot="keyboard-viewer-field"
      />

      <div aria-hidden="true" data-slot="keyboard-viewer-keys" className="border border-ink p-1.5 select-none">
        <div className="relative" style={{ width: width - gap, height: height - gap }}>
          {ROWS.flatMap((row, rowIndex) => {
            let x = 0
            return row.map((spec) => {
              const left = x * unit
              const keyWidth = (spec.width ?? 1) * unit - gap
              x += spec.width ?? 1
              const modifier = spec.glyph ? MODIFIER_FOR_GLYPH[spec.glyph] : undefined
              const latchedKey =
                (spec.glyph === "shift" && latched.shift) ||
                (spec.glyph === "option" && latched.option) ||
                (spec.glyph === "capsLock" && capsLock)
              const down = held.has(spec.code) || clicked === spec.code || latchedKey
              const isMarked = marked.has(spec.code)
              return (
                <div
                  key={spec.code}
                  data-code={spec.code}
                  data-pressed={down || undefined}
                  data-highlighted={down || undefined}
                  data-marked={isMarked || undefined}
                  onPointerDown={(event) => {
                    if (event.button !== 0) return
                    event.preventDefault()
                    setClicked(spec.code)
                    clickKey(spec)
                  }}
                  onPointerUp={() => setClicked(null)}
                  onPointerLeave={() => setClicked(null)}
                  className={cn(
                    "absolute flex cursor-default items-center justify-center border border-ink bg-paper font-text type-ui whitespace-nowrap text-ink",
                    "shadow-[0_1px_0_var(--s7-black,#000)]",
                    "data-marked:font-chrome data-marked:shadow-[inset_0_0_0_1px_var(--s7-black,#000),0_1px_0_var(--s7-black,#000)]",
                    "data-pressed:translate-y-px data-pressed:bg-ink data-pressed:text-paper data-pressed:shadow-none",
                  )}
                  style={{ left, top: rowIndex * unit, width: keyWidth, height: unit - gap - 1 }}
                >
                  {modifier ? (
                    <ModifierGlyph modifier={modifier} />
                  ) : spec.glyph ? (
                    <Bitmap rows={KEY_GLYPHS[spec.glyph]} />
                  ) : (
                    legend(spec.code)
                  )}
                </div>
              )
            })
          })}
        </div>
      </div>

      {entries.length > 0 && (
        <div
          data-slot="keyboard-viewer-shortcuts"
          className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-text type-ui"
        >
          <span className="text-gray-dark">{labels.shortcuts}:</span>
          <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0">
            {entries.map((entry, index) => (
              <li key={`${entry.keys}-${index}`} className="inline-flex items-center gap-1.5">
                <Shortcut keys={entry.keys} className="font-chrome type-chrome" />
                {entry.label && <span>{entry.label}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export { KeyboardViewer, US_LAYOUT, type KeyboardViewerProps, type KeyboardViewerLabels, type KeyboardLayout }
