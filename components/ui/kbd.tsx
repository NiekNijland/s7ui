import * as React from "react"

import { ModifierGlyph, parseShortcut, speakShortcut } from "@/components/ui/modifier-glyphs"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * Key caps for keyboard shortcuts: a white key with a 1px frame and a 1px
 * shadow, label in the chrome face.
 *
 * <KbdShortcut keys="⇧⌘P" /> writes a shortcut the way System 7 menus did
 * (glyphs in a row) or, with variant="keys", as a row of key caps. The
 * modifier signs come from modifier-glyphs and the whole shortcut is read
 * out as words ("Shift Command P"); pass `names` to change the spoken
 * names or `label` to replace the whole phrase.
 */

function Kbd({ className, children, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-0.5 border border-ink bg-paper px-1 font-chrome type-chrome text-ink shadow-s7 select-none",
        "[&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
      <PixelSnap />
    </kbd>
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd-group" className={cn("inline-flex items-center gap-1", className)} {...props} />
}

type KbdShortcutProps = Omit<React.ComponentProps<"kbd">, "children"> & {
  /** The shortcut as written in a menu, e.g. "⌘K" or "⌥⌘W". */
  keys: string
  /** "plain": menu style. "keys": one key cap per key. */
  variant?: "plain" | "keys"
  /** Spoken names merged over the English defaults, e.g. `{ "⌥": "Alt" }`. */
  names?: Record<string, string>
  /** Replaces the whole spoken text. */
  label?: string
}

function KbdShortcut({ keys, variant = "plain", names, label, className, ...props }: KbdShortcutProps) {
  const { modifiers, key } = parseShortcut(keys)
  const parts: React.ReactNode[] = [
    ...modifiers.map((modifier) => <ModifierGlyph key={modifier} modifier={modifier} />),
    ...(key === "" ? [] : [key === " " ? "Space" : key]),
  ]

  return (
    <kbd
      data-slot="kbd-shortcut"
      data-variant={variant}
      className={cn(
        "inline-flex items-center font-chrome type-chrome whitespace-nowrap",
        variant === "keys" ? "gap-1" : "gap-px",
        className,
      )}
      {...props}
    >
      <span className="sr-only">{label ?? speakShortcut(keys, names)}</span>
      {parts.map((part, index) =>
        variant === "keys" ? (
          <Kbd key={index} aria-hidden="true">
            {part}
          </Kbd>
        ) : (
          <span key={index} aria-hidden="true" className="inline-flex items-center">
            {part}
          </span>
        ),
      )}
    </kbd>
  )
}

export { Kbd, KbdGroup, KbdShortcut, type KbdShortcutProps }
