# s7ui conventions

s7ui is a shadcn/ui registry of 1-bit components in the style of the early-'90s classic Macintosh desktop (System 7). Every icon, glyph, pattern and font is an original drawing "in the spirit of" the era. Read this before adding or changing anything.

## Hard rules

- **No Apple artwork or marks.** No Apple logo, Happy/Sad Mac, Finder face, copied system icons, Chicago/Geneva/Monaco font files, or Mac sounds. Apple names (System 7, Finder, Macintosh, HyperCard…) may appear in prose ("in the style of"), never as product or item names. Draw your own with `<Bitmap>`.
- **English everywhere** in shipped code: comments, default labels, aria-labels, demos. Every user-facing string a component renders must be overridable through a prop (e.g. `closeLabel`, `labels={{…}}`). Demo data is neutral (no real people or private projects).
- **Portable:** registry files must run in any React 19 + Tailwind v4 app (Next, Vite, Inertia). No `next/*` imports in registry files; `"use client"` is fine. Link-like components take an `asChild` or `linkAs` prop for router links. Don't use React APIs newer than 19.0 (no `useEffectEvent`).
- **Primitives:** Radix via the unified `radix-ui` package. Components that share a name with shadcn/ui keep shadcn's export names, props, sizes and `data-slot` attributes.
- **Accessible:** real buttons/links/inputs, WAI-ARIA patterns, visible focus (use `focus-visible:outline-hidden` when you replace the outline — never `outline-none`, it vanishes in forced colors), selection/highlight states that survive `forced-colors: active` (see below), `aria-hidden` on decorative SVG, no motion under `prefers-reduced-motion`, single-pointer alternatives for drag, contrast ≥ 4.5:1 for all live text (use `gray-dark`, not `gray-mid`, for anything a user can act on).
- **No hover states.** Buttons invert while pressed (`active:`), menu titles while open, list rows highlight only the name. Hover may add at most a 1px dotted outline.

## Look

- **One pixel scale.** Every line is 1 CSS px. Glyphs and icons are drawn at 1× with `<Bitmap>`: icons 32×32, small icons 16×16. Pattern tiles are 8×8 at 1 CSS px per bit (`background-size: 8px 8px`). Only big artwork uses integer `scale`.
- **Colours** from the tokens in `app/globals.css`: `ink`, `paper`, `gray-light`, `gray-mid`, `gray-dark`, the 16-colour palette `mac-*`, Finder labels `label-*`, `highlight`/`highlight-foreground`. Always give CSS-var colours used in SVG a fallback: `var(--s7-white, #fff)`.
- **Shadows:** 1px (`shadow-s7`, `s7-frame`). Modal frames: `s7-modal-frame` + inner `border-2 border-ink`.
- **Fonts** (original bitmap faces, drawn on a 12px grid, so use only these sizes):
  - `font-chrome` — bold, chunky proportions. Titles, menus, buttons, alert text. `type-chrome` = 12px/16px; `type-chrome-2x` = 24px/32px; `type-chrome-3x` = 36px/48px; `type-chrome-4x` = 48px/64px.
  - `font-text` — regular, for Finder lists, headers, Get Info, small UI text. `type-ui` = 12px/16px.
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

Use them as `h-(--s7-menu-item-height)` etc. Small controls (close box, check box, radio, arrows) keep their authentic size and get a `before:` hit area of at least 24×24 (44 on coarse pointers). README documents that `comfortable` density meets WCAG 2.5.8 everywhere.

## Measurements

| Part              | Size                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| Title bar         | 18px + 1px bottom line; stripes 11px tall starting 3px from the top, inset 2px                          |
| Close / zoom box  | 11×11, top 3px, 8px from the edge, 1px white gap left and right                                         |
| Scroll bar        | 16px; arrows 16×16; thumb 16px square; track 50% checker (8px tile)                                     |
| Check box / radio | 12×12; X when checked; 6px dot                                                                          |
| Push button       | `--s7-control-height`, 1px frame, 6px radius; default button 3px ring with 1px gap                      |
| Menu              | 1px frame + 1px shadow, no padding, items `--s7-menu-item-height`, gray dotted separators in a 16px row |
| Alert             | 1px black + 1px white + 2px black frame, 32×32 icon top-left, buttons bottom-right                      |

## Appearances

The 1-bit look is the default. `[data-s7-appearance="color"]` on `<html>` or any subtree switches to the colour look of a colour screen; `[data-s7-appearance="bw"]` switches a subtree back. `AppearanceProvider` (`components/retro/appearance.tsx`) sets the attribute and remembers it in `localStorage` (`s7ui:appearance`). Forced colours always get the 1-bit look (the colour block sits in `@media not (forced-colors: active)`).

- **Colour is drawn with tokens, not variants.** Role tokens are defined for both looks in `app/globals.css` (`:root, [data-s7-appearance="bw"]` holds the exact 1-bit values; the colour block overrides them), so the theme item carries everything and the 1-bit look stays pixel-identical. Don't use a Tailwind custom variant: `@custom-variant` is not exported with the theme.
- **Palette** (colour only): `--s7-chrome-face` #eee, `--s7-chrome-light` #ccf, `--s7-chrome-shadow` #99c, `--s7-chrome-dark` #336, `--s7-chrome-box` #aaa, `--s7-chrome-stripe` #777, `--s7-chrome-bevel-light`/`-shadow` (#fff/#888).
- **Roles:** `--s7-titlebar-face|bevel|stripes|inset`, `--s7-titlebar-box-face|dark|light`, `--s7-scroll-face|track|pattern|bevel|bevel-pressed|arrow-fill|thumb|thumb-bevel|idle-arrows|idle-ink`, `--s7-grow-line|light|face`, `--s7-highlight-color(-foreground)` (text selection), `--s7-selected-icon-filter`, `--s7-desktop-pattern`.
- **Utilities:** `s7-titlebar` (face + bevel, and hands `--s7-box-*` to the TitleBarBox inside), `s7-titlebar-stripes`, `s7-scroll-track`. A title bar without `s7-titlebar` (e.g. a dialog) keeps the 1-bit box.
- **Bevels** are 1px inset box-shadows (light top/left, dark bottom/right) inside the 1px black lines, or extra palette letters in a `<Bitmap>` whose colours are `var(--token, fallback)` — the fallback draws the 1-bit glyph (see `BOX_PALETTE` in `pixel-glyphs.tsx`). No gradients.
- Inactive windows stay blank (white title bar, empty scroll bars) in both looks. Push buttons, menus, headers and selection inversion do not change.

## Forced colors

Selection and highlight drawn with background colour disappear in Windows High Contrast. Every highlighted/selected/pressed state must also set `data-highlighted`, `data-selected="true"`, `aria-selected`, `aria-pressed` or `aria-current` on the element that inverts — `app/globals.css` maps those to `Highlight`/`HighlightText` under `@media (forced-colors: active)`. Bitmaps get `forced-color-adjust: none` on a paper background.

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
- `components/ui/modifier-glyphs.tsx` — ⌘ ⌥ ⇧ ⌃ glyphs and `<Shortcut keys="⌥⌘W" />` (spoken text for screen readers).
- `components/ui/button.tsx`, `components/ui/scroll-area.tsx`.
- `components/retro/window.tsx` (exports `Window` and `TitleBarBox`) + `hooks/use-window-manager.tsx`.
- `components/retro/appearance.tsx` — `AppearanceProvider`, `useAppearance`, `AppearanceToggle`.
- Inside a window, `group-data-[active=false]/window:` styles inactive parts.
