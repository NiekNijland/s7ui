# s7ui conventions

s7ui is a shadcn/ui registry of 1-bit components in the style of the early-'90s classic Macintosh desktop (System 7). Every icon, glyph, pattern and font is an original drawing "in the spirit of" the era. Read this before adding or changing anything.

## Hard rules

- **No Apple artwork or marks.** No Apple logo, Happy/Sad Mac, Finder face, copied system icons, Chicago/Geneva/Monaco font files, or Mac sounds. Apple names (System 7, Finder, Macintosh, HyperCard…) may appear in prose ("in the style of"), never as product or item names. Draw your own with `<Bitmap>`.
- **English everywhere** in shipped code: comments, default labels, aria-labels, demos. Every user-facing string a component renders must be overridable through a prop (e.g. `closeLabel`, `labels={{…}}`). Demo data is neutral (no real people or private projects).
- **Portable:** registry files must run in any React 19 + Tailwind v4 app (Next, Vite, Inertia). No `next/*` imports in registry files; `"use client"` is fine. Link-like components take an `asChild` or `linkAs` prop for router links. Don't use React APIs newer than 19.0 (no `useEffectEvent`).
- **No JSX `asChild` attribute:** in a `base-*` project, `shadcn add` rewrites every `asChild` attribute into Base UI's `render` prop, which breaks Radix. Spread it instead: `<DialogTrigger {...{ asChild: true }}>`. ESLint enforces this in `components/ui` and `components/retro`. Destructuring and forwarding an `asChild` prop is fine.
- **Primitives:** Radix via the unified `radix-ui` package. Components that share a name with shadcn/ui keep shadcn's export names, props, sizes and `data-slot` attributes.
- **Accessible:** real buttons/links/inputs, WAI-ARIA patterns, visible focus (use `focus-visible:outline-hidden` when you replace the outline — never `outline-none`, it vanishes in forced colors), selection/highlight states that survive `forced-colors: active` (see below), `aria-hidden` on decorative SVG, no motion under `prefers-reduced-motion`, single-pointer alternatives for drag, contrast ≥ 4.5:1 for all live text (use `gray-dark`, not `gray-mid`, for anything a user can act on; placeholders use `#767676`, the lightest gray that still reaches 4.5:1 on white).
- **No hover states.** Buttons invert while pressed (`active:`), menu titles while open, list rows highlight only the name. Hover may add at most a 1px dotted outline.

## Look

- **One pixel scale.** Every line is 1 CSS px. Glyphs and icons are drawn at 1× with `<Bitmap>`: icons 32×32, small icons 16×16, pixel icons 10px tall (8×8 status marks). Pattern tiles are 8×8 at 1 CSS px per bit (`background-size: 8px 8px`). Only big artwork uses integer `scale`.
- **Whole pixels.** Bitmap text that starts at x.5 smears into gray at 1×. Centred single-line labels (buttons, titles, icon names, tabs) contain `<PixelSnap />` from `components/ui/pixel-snap.tsx` (or use `usePixelSnap`), which moves the text to a whole device pixel by trading up to half a pixel of padding; give the element at least 1px of horizontal padding. Don't centre with percentage translates (`-translate-x-1/2`): use `round(down, …, 1px)` (see Dialog). Prose line heights are whole pixels (`leading-6`, not `text-sm leading-relaxed`).
- **Colours** from the tokens in `app/globals.css`: `ink`, `paper`, `gray-light`, `gray-mid`, `gray-dark`, the 16-colour palette `mac-*`, Finder labels `label-*`, `highlight`/`highlight-foreground`. Always give CSS-var colours used in SVG a fallback: `var(--s7-white, #fff)`.
- **Shadows:** 1px (`shadow-s7`, `s7-frame`). Modal frames: `s7-modal-frame` + inner `border-2 border-ink`.
- **Fonts** (original bitmap faces, drawn on a 12px grid, so use only these sizes):
  - `font-chrome` — bold, chunky proportions. Titles, menus, buttons, alert text. `type-chrome` = 12px/16px; `type-chrome-2x` = 24px/32px; `type-chrome-3x` = 36px/48px; `type-chrome-4x` = 48px/64px.
  - `font-text` — regular, for Finder lists, icon names (icon view and desktop), headers, Get Info, small UI text. `type-ui` = 12px/16px.
  - `font-sans` (Inter) only for long prose (docs, blog bodies). `font-mono` only for code.
- **Radius:** 0 everywhere except push buttons (`rounded-(--s7-radius-button)`) and Balloon Help.

## Density and sizes

Sizes come from CSS variables so a site can trade authenticity for target size:

| Token                                            | Default (fine pointer) | `[data-s7-density=comfortable]` | `pointer: coarse` |
| ------------------------------------------------ | ---------------------- | ------------------------------- | ----------------- |
| `--s7-menubar-height`                            | 20px                   | 24px                            | 44px              |
| `--s7-menu-item-height`                          | 18px                   | 24px                            | 32px              |
| `--s7-row-height` (lists)                        | 18px                   | 24px                            | 32px              |
| `--s7-control-height` (buttons, pop-ups, fields) | 20px                   | 24px                            | 32px              |

Use them as `h-(--s7-menu-item-height)` etc. Small controls (close box, check box, radio, arrows) keep their authentic size and get a `before:` hit area of at least 24×24 (44 on coarse pointers). README documents that the default density does not meet WCAG 2.5.8 and that `comfortable` density does: keep it that way (no target under 24×24 at `comfortable`).

## Measurements

| Part              | Size                                                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Title bar         | 18px + 1px bottom line; stripes 11px tall starting 3px from the top, inset 2px                                                      |
| Close / zoom box  | 11×11, top 3px, 8px from the edge, 1px white gap left and right                                                                     |
| Scroll bar        | 16px; arrows 16×16; thumb 16px square; track 50% checker (8px tile)                                                                 |
| Check box / radio | 12×12; X when checked; 6px dot                                                                                                      |
| Push button       | `--s7-control-height`, 1px frame, 6px radius; default button 3px ring with 1px gap                                                  |
| Palette title bar | 9px + 1px bottom line; four stripes (7px) from 1px, inset 1px; 7×7 close box 6px from the left (popover, toast, card-stack palette) |
| Menu              | 1px frame + 1px shadow, no padding, items `--s7-menu-item-height`, gray dotted separators in a 16px row                             |
| Alert             | 1px black + 1px white + 2px black frame, 32×32 icon top-left, buttons bottom-right                                                  |

## Appearances

The 1-bit look is the default. `[data-s7-appearance="color"]` on `<html>` or any subtree switches to the colour look of a colour screen; `[data-s7-appearance="bw"]` switches a subtree back. `AppearanceProvider` (`components/retro/appearance.tsx`) sets the attribute and remembers it in `localStorage` (`s7ui:appearance`). Forced colours always get the 1-bit look (the colour block sits in `@media not (forced-colors: active)`).

- **Colour is drawn with tokens, not variants.** Role tokens are defined for both looks in `app/globals.css` (`:root, [data-s7-appearance="bw"]` holds the exact 1-bit values; the colour block overrides them), so the theme item carries everything and the 1-bit look stays pixel-identical. Don't use a Tailwind custom variant: `@custom-variant` is not exported with the theme.
- **Palette** (colour only): `--s7-chrome-face` #eee, `--s7-chrome-light` #ccf, `--s7-chrome-shadow` #99c, `--s7-chrome-dark` #336, `--s7-chrome-box` #aaa, `--s7-chrome-stripe` #777, `--s7-chrome-bevel-light`/`-shadow` (#fff/#888).
- **Roles:** `--s7-titlebar-face|bevel|stripes|inset`, `--s7-titlebar-box-face|dark|light`, `--s7-scroll-face|track|pattern|bevel|bevel-pressed|arrow-fill|thumb|thumb-bevel|idle-arrows|idle-ink`, `--s7-grow-line|light|face`, `--s7-highlight-color(-foreground)` (text selection), `--s7-selected-icon-filter` (invert in 1-bit, navy tint in colour), `--s7-desktop-pattern`.
- **Colour only on a colour screen.** The 1-bit look has no colour and no flat gray fills where a 1-bit screen would draw black: `--s7-destructive` (ink in 1-bit, red in colour) for destructive buttons, badges and menu items; `--s7-progress-fill` (ink / dark gray); `--s7-icon-led` and `--s7-icon-seal` (the disk light and mail seal in `icons.tsx`); `--s7-note-paper` and `--s7-note-bar-mix` (sticky notes: white in 1-bit, yellow in colour). Use these roles, not `sys-red` or `gray-dark` fills. Validation (`aria-invalid`) keeps `sys-red`.
- **Utilities:** `s7-titlebar` (face + bevel, and hands `--s7-box-*` to the TitleBarBox inside), `s7-titlebar-stripes`, `s7-scroll-track`. A title bar without `s7-titlebar` (e.g. a dialog) keeps the 1-bit box.
- **Bevels** are 1px inset box-shadows (light top/left, dark bottom/right) inside the 1px black lines, or extra palette letters in a `<Bitmap>` whose colours are `var(--token, fallback)` — the fallback draws the 1-bit glyph (see `BOX_PALETTE` in `pixel-glyphs.tsx`). No gradients.
- Inactive windows stay blank (white title bar, empty scroll bars) in both looks. Push buttons, menus, headers and selection inversion do not change. A window behind an open modal dialog draws itself inactive.
- Push buttons invert only while pressed; a button that opens a dialog, sheet or popover lets go, and only menu triggers (`aria-haspopup="menu"`) stay inverted while open.
- Nothing covers the menu bar: sheets start at `--s7-sheet-top` (the site sets it to the menu bar height).

## Forced colors

Selection and highlight drawn with background colour disappear in Windows High Contrast. Every highlighted/selected/pressed state must also set `data-highlighted`, `data-pressed`, `data-selected="true"`, `aria-selected`, `aria-pressed` or `aria-current` on the element that inverts — `app/globals.css` maps those to `Highlight`/`HighlightText` under `@media (forced-colors: active)`. Bitmaps get `forced-color-adjust: none` on a paper background.

## Files

- `components/ui/*.tsx` — shadcn-compatible primitives.
- `components/retro/*.tsx` — blocks without a shadcn equivalent.
- `hooks/*`, `lib/*` — shared hooks and helpers (shared code belongs here, not copied between files).
- `components/demos/<item>.tsx` — one demo per registry item (default export, English, neutral data).
- `registry-items/<group>.json` — the registry entries for a group of items. `registry.json` includes them; never hand-edit generated output.
- Item types: `registry:ui` for primitives, `registry:component` for single-file blocks, `registry:block` for composed multi-file blocks, `registry:hook`, `registry:lib`, `registry:item` (fonts), `registry:theme`. Every item has `title`, `description`, `categories`, and `registryDependencies` as `@s7ui/<name>`.

## Building blocks

- `components/ui/bitmap.tsx` — `<Bitmap rows palette scale title />`; `#` currentColor, `o` white, `-` gray, `.` transparent.
- `components/ui/pixel-glyphs.tsx` — chrome glyphs (close/zoom/grow box, scroll arrows, triangles, check X, menu check, radio dot) plus `rotate`/`fill` helpers.
- `components/ui/pixel-icons.tsx` — small icons for buttons, menus, fields and badges, named like lucide-react (`SearchIcon`, `ChevronDownIcon`), with the older s7ui names kept as aliases. Sizes: inline icons are a box 10px tall and an even 6–12px wide (most 10×10), so they centre on whole pixels in a 16px line or an 18–20px button; a shorter shape (chevron, battery) is centred in the 10px box, one pixel high when the leftover is odd. Status marks (`CheckIcon`, `CrossIcon`, `BangIcon`, `ClockIcon`) are 8px tall for an 18px badge. 1px lines, 2px where a stroke carries weight (plus, minus, arrow shafts, chevrons), fills only where the shape is a fill. `CloseIcon`/`XIcon` is the thin X of an action, `CrossIcon` the bold status X. Named exports only, each icon made in a pure call so unused icons are tree-shaken; a new icon goes in the same file, in its group, with a Lucide name if Lucide has the icon.
- `components/ui/modifier-glyphs.tsx` — ⌘ ⌥ ⇧ ⌃ glyphs and `<Shortcut keys="⌥⌘W" />` (spoken text for screen readers).
- `components/ui/button.tsx`, `components/ui/scroll-area.tsx`.
- `components/retro/window.tsx` (exports `Window` and `TitleBarBox`) + `hooks/use-window-manager.tsx`.
- `components/ui/title-bar-box.tsx` — `TitleBarBox`, plus `TitleBar`, `TitleBarStripes` and `titleBarTitleClass` for any striped title bar (follows the colour appearance; `appearance="bw"` stays 1-bit).
- `components/retro/appearance.tsx` — `AppearanceProvider`, `useAppearance`, `AppearanceToggle`, `<AppearanceScript />`.
- `hooks/use-media-query.ts` — `useMediaQuery`, `useReducedMotion`, `prefersReducedMotion()`; don't write your own matchMedia checks.
- `lib/keyboard.ts` — `isEditableTarget(target, { widgets })` and `isInsideOrBehindModal(target)` for every page-wide or widget-wide shortcut.
- `lib/stored-value.ts` — `createStoredValue` for anything remembered in localStorage (keys `s7ui:<name>`).
- `hooks/use-press-repeat.ts` — press-and-hold auto-repeat for arrows and steppers.
- Inside a window, `group-data-[active=false]/window:` styles inactive parts.
