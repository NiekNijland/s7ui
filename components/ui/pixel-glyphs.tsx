import { Bitmap, fill, rotate, type BitmapProps } from "@/components/ui/bitmap"

/*
 * The small glyphs of the window chrome, drawn at 1× on the pixel grid.
 * All are original drawings in the spirit of the early-'90s desktop.
 * `rotate` and `fill` (re-exported from bitmap) turn and fill glyph rows.
 */

type GlyphProps = Omit<BitmapProps, "rows">

const CLOSE_BOX = [
  "AAAAAAAAAAA",
  "ACCCCCCCCCB",
  "AC.......DB",
  "AC.......DB",
  "AC.......DB",
  "AC.......DB",
  "AC.......DB",
  "AC.......DB",
  "AC.......DB",
  "ACDDDDDDDDB",
  "ABBBBBBBBBB",
]

const CLOSE_BOX_PRESSED = [
  "AAAAAAAAAAA",
  "ADDDDADDDDB",
  "ADA..A..ACB",
  "AD.A.A.A.CB",
  "AD.......CB",
  "AAAAA.AAAAB",
  "AD.......CB",
  "AD.A.A.A.CB",
  "ADA..A..ACB",
  "ADCCCACCCCB",
  "ABBBBBBBBBB",
]

const ZOOM_BOX = [
  "AAAAAAAAAAA",
  "ACCCCCACCCB",
  "AC....A..DB",
  "AC....A..DB",
  "AC....A..DB",
  "AAAAAAA..DB",
  "AC.......DB",
  "AC.......DB",
  "AC.......DB",
  "ACDDDDDDDDB",
  "ABBBBBBBBBB",
]

/*
 * Title bar boxes and the grow box carry their colour-appearance bevel in
 * extra palette letters. Without the colour tokens (the 1-bit look) the
 * outer ring and the glyph ("A", "B", "#") are ink and the bevel letters
 * ("C", "D", "l", "g") are transparent, so the drawing is the plain box.
 *
 *   A  outer ring top/left, and the glyph       → --s7-box-dark
 *   B  outer ring bottom/right                  → --s7-box-light
 *   C  inner ring light side                    → --s7-box-light
 *   D  inner ring dark side                     → --s7-box-dark
 */
const BOX_PALETTE: Record<string, string> = {
  A: "var(--s7-box-dark, currentColor)",
  B: "var(--s7-box-light, currentColor)",
  C: "var(--s7-box-light, transparent)",
  D: "var(--s7-box-dark, transparent)",
}

/* Grow box: "#" lines, "l" highlight, "g" face (colour appearance only). */
const GROW_PALETTE: Record<string, string> = {
  "#": "var(--s7-grow-line, currentColor)",
  l: "var(--s7-grow-light, transparent)",
  g: "var(--s7-grow-face, transparent)",
}

const GROW_BOX = [
  "...............",
  "..#######......",
  "..#lllll#......",
  "..#lgggg#......",
  "..#lgg#########",
  "..#lgg#lllllll#",
  "..#lgg#lgggggg#",
  "..#####lgggggg#",
  "......#lgggggg#",
  "......#lgggggg#",
  "......#lgggggg#",
  "......#lgggggg#",
  "......#########",
  "...............",
  "...............",
]

const ARROW_UP = [
  "...............",
  "...............",
  ".......#.......",
  "......#o#......",
  ".....#ooo#.....",
  "....#ooooo#....",
  "...#ooooooo#...",
  "..####ooo####..",
  ".....#ooo#.....",
  ".....#ooo#.....",
  ".....#ooo#.....",
  ".....#####.....",
  "...............",
  "...............",
  "...............",
]

const POPUP_TRIANGLE = ["###########", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."]

const SUBMENU_TRIANGLE = [
  "#.....",
  "##....",
  "###...",
  "####..",
  "#####.",
  "######",
  "#####.",
  "####..",
  "###...",
  "##....",
  "#.....",
]

const CHECK_X = [
  "#........#",
  ".#......#.",
  "..#....#..",
  "...#..#...",
  "....##....",
  "....##....",
  "...#..#...",
  "..#....#..",
  ".#......#.",
  "#........#",
]

const MENU_CHECK = ["......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."]

const RADIO_DOT = [".####.", "######", "######", "######", "######", ".####."]

const ARROWS = {
  up: ARROW_UP,
  right: rotate(ARROW_UP, 1),
  down: rotate(ARROW_UP, 2),
  left: rotate(ARROW_UP, 3),
}

function CloseBoxGlyph({ pressed, palette, ...props }: GlyphProps & { pressed?: boolean }) {
  return <Bitmap rows={pressed ? CLOSE_BOX_PRESSED : CLOSE_BOX} palette={{ ...BOX_PALETTE, ...palette }} {...props} />
}

function ZoomBoxGlyph({ pressed, palette, ...props }: GlyphProps & { pressed?: boolean }) {
  return <Bitmap rows={pressed ? CLOSE_BOX_PRESSED : ZOOM_BOX} palette={{ ...BOX_PALETTE, ...palette }} {...props} />
}

function GrowBoxGlyph({ palette, ...props }: GlyphProps) {
  return <Bitmap rows={GROW_BOX} palette={{ ...GROW_PALETTE, ...palette }} {...props} />
}

function ScrollArrowGlyph({
  direction = "up",
  pressed,
  ...props
}: GlyphProps & { direction?: keyof typeof ARROWS; pressed?: boolean }) {
  const rows = ARROWS[direction]
  return <Bitmap rows={pressed ? fill(rows) : rows} {...props} />
}

function PopupTriangleGlyph(props: GlyphProps) {
  return <Bitmap rows={POPUP_TRIANGLE} {...props} />
}

function SubmenuTriangleGlyph(props: GlyphProps) {
  return <Bitmap rows={SUBMENU_TRIANGLE} {...props} />
}

function CheckXGlyph(props: GlyphProps) {
  return <Bitmap rows={CHECK_X} {...props} />
}

function MenuCheckGlyph(props: GlyphProps) {
  return <Bitmap rows={MENU_CHECK} {...props} />
}

function RadioDotGlyph(props: GlyphProps) {
  return <Bitmap rows={RADIO_DOT} {...props} />
}

export {
  CloseBoxGlyph,
  ZoomBoxGlyph,
  GrowBoxGlyph,
  ScrollArrowGlyph,
  PopupTriangleGlyph,
  SubmenuTriangleGlyph,
  CheckXGlyph,
  MenuCheckGlyph,
  RadioDotGlyph,
  rotate,
  fill,
  type GlyphProps,
}
