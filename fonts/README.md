# s7 Chrome and s7 Text

Two original 1-bit bitmap fonts for s7ui, drawn pixel by pixel for this project (they don't copy or trace any existing font).

| Font          | Weight | Use                                     | Grid                                      |
| ------------- | ------ | --------------------------------------- | ----------------------------------------- |
| **s7 Chrome** | 700    | titles, menus, buttons, alerts          | cap 9, x-height 7, descender 3, 2px stems |
| **s7 Text**   | 400    | lists, headers, Get Info, small UI text | cap 8, x-height 6, descender 3, 1px stems |

Both are drawn for **12px with a 16px line**: one font pixel is one CSS pixel (`unitsPerEm` 1200, 100 units per pixel; ascent 12px, descent 4px). Use only 12, 24, 36 or 48px. Other sizes work but won't land on whole pixels.

Coverage: printable ASCII; the accented letters for Dutch, German, French and Spanish (`ÀÁÂÃÄÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝ àáâãäçèéêëìíîïñòóôõöùúûüýÿ ß ı ¡ ¿`; the Dutch ij/IJ is set as two letters); `€ £ © ® ™ ° · × • … – — ‘ ’ ‚ “ ” „ ‹ › « »`; `← → ↑ ↓ ◂ ▸ ▴ ▾ ✓ ✗`; and the key symbols `⌘ ⌥ ⇧ ⌃ ⌫ ⏎`. Advances are proportional and the digits are tabular (all digits have the same advance). There is a small `kern` table for pairs like To, AV and LT. Browsers skip it under `font-kerning: none`.

## Files

```
fonts/src/s7-chrome.txt    glyph sources (the editable drawings)
fonts/src/s7-text.txt
scripts/build-fonts.mjs    build script (Node 22+, no dependencies)
public/fonts/*.woff2       built web fonts (served at /fonts/…)
public/fonts/*.ttf         built TrueType, for installing on a desktop
fonts/s7-fonts.css         generated @font-face rules with the woff2 inlined (for the registry)
fonts/OFL.txt              license
```

## Edit a glyph

1. Open `fonts/src/s7-chrome.txt` or `s7-text.txt` and find the glyph by its code point, for example `U+0061 a`. The format is documented at the top of each file:

   ```
   U+0061 a
   .####.
   ....##
   .#####
   ##..##
   ##..##
   ##..##
   .#####
   ------
   ```

   `#` is ink and `.` is blank. The `-` row marks the baseline: rows above it sit on the baseline, rows below it are descenders. Without a `-` row, the bottom row sits on the baseline. Column 0 is the pen position. The advance is the bitmap width plus 1px (`tracking`) unless the header says `advance=N`. `x=N` and `y=N` shift the bitmap.

2. Accented letters are built from a base and a mark, for example `U+00E9 é compose=e+@acute`. Marks are `@name` blocks, placed by `y=` and centred over the base (nudge them with `dx=`/`dy=`). If you edit `e`, `é è ê ë` change with it. To draw one by hand, replace the `compose=` line with pixel rows.

3. To add a character, add a block with its code point. Only the Basic Multilingual Plane is supported.

4. Rebuild:

   ```sh
   node scripts/build-fonts.mjs          # or: pnpm fonts:build
   node scripts/build-fonts.mjs --check  # parse and validate only
   ```

   The build is reproducible: the same sources always give byte-identical files. Commit the sources and the outputs together.

## How the build works

Each glyph's pixels are traced into rectilinear TrueType contours, with outer contours clockwise and holes counter-clockwise. Pixels that touch share edges, so the outlines have no seams at any zoom. The script writes the sfnt tables itself (`head hhea maxp OS/2 hmtx cmap glyf loca name post gasp kern`) and packs WOFF2 with the Brotli encoder in `node:zlib`. It needs no npm packages. The fonts pass the OpenType Sanitizer that Chrome and Firefox use.

## Using the fonts

```css
@font-face {
  font-family: "s7 Chrome";
  src: url("/fonts/s7-chrome.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "s7 Text";
  src: url("/fonts/s7-text.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

For crisp pixels:

- Use `font-size` 12/24/36/48px with line-height 16/32/48/64px.
- Set `-webkit-font-smoothing: antialiased`. On macOS, Chrome and Safari otherwise thicken the glyphs, which adds gray fringes and an extra pixel row at large sizes.
- Set `font-synthesis: none`, so that `font-weight: bold` on s7 Text doesn't produce a smeared fake bold.
- Keep text on whole-pixel positions. Avoid transforms and fractional offsets.

## License

The fonts and their sources in `fonts/src` are licensed under the SIL Open Font License 1.1; the build script is MIT like the rest of the repository.
