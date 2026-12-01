import * as React from "react"

/*
 * Original 1-bit mouse pointers in the spirit of the early-'90s desktop:
 * an arrow, an I-beam, a crosshair, an open and a closed hand, and an
 * 8-frame busy cursor (a pocket watch whose hand sweeps round).
 *
 * The drawings are fresh, not copies of any system cursor. Each shape is
 * drawn in black ("#") with white insides ("o"); a 1px white outline is
 * added around it, so every pointer reads on black, white and patterns.
 * The result is at most 16×16 with a hotspot.
 *
 *   element.style.cursor = cursorCss("hand-open")
 *   // url("data:image/svg+xml,…") 8 8, grab
 *
 * For the animated busy cursor use `useBusyCursor` (hooks/use-busy-cursor).
 */

type CursorName = "arrow" | "ibeam" | "crosshair" | "hand-open" | "hand-closed" | "busy"

type CursorShape = {
  /** The drawing without its white outline. */
  rows: readonly string[]
  /** Hotspot in shape coordinates (before the outline is added). */
  hotspot: readonly [number, number]
  /** Built-in CSS cursor used when the image cannot be shown. */
  fallback: string
}

const ARROW = [
  "#........",
  "##.......",
  "###......",
  "####.....",
  "#####....",
  "######...",
  "#######..",
  "########.",
  "#########",
  "####.....",
  "##.##....",
  "#..##....",
  "....##...",
  "....##...",
]

const IBEAM = [
  "##.##",
  "..#..",
  "..#..",
  "..#..",
  "..#..",
  "..#..",
  ".###.",
  "..#..",
  "..#..",
  "..#..",
  "..#..",
  "..#..",
  "##.##",
]

const CROSSHAIR = [
  "......#......",
  "......#......",
  "......#......",
  "......#......",
  "......#......",
  ".............",
  "#####.#.#####",
  ".............",
  "......#......",
  "......#......",
  "......#......",
  "......#......",
  "......#......",
]

const HAND_OPEN = [
  "......##......",
  "...###oo###...",
  "..#oo#oo#oo#..",
  "..#oo#oo#oo##.",
  "..#oo#oo#oo#o#",
  "..#oo#oo#oo#o#",
  "###oo#oo#oo#o#",
  "#o#oo#oo#oo#o#",
  "#oooooooooooo#",
  "#oooooooooooo#",
  ".#ooooooooooo#",
  "..#oooooooooo#",
  "...#oooooooo#.",
  "....########..",
]

const HAND_CLOSED = [
  "...##.##.##...",
  "..#oo#oo#oo##.",
  "..#oo#oo#oo#o#",
  "###oo#oo#oo#o#",
  "#o############",
  "#oooooooooooo#",
  "#oooooooooooo#",
  ".#ooooooooooo#",
  "..#oooooooooo#",
  "...#oooooooo#.",
  "....########..",
]

/* A pocket watch: a bow and stem on top, a round face, one sweeping hand. */
const WATCH_FACE = [
  "....###....",
  ".....#.....",
  "....###....",
  "..##ooo##..",
  ".#ooooooo#.",
  ".#ooooooo#.",
  "#ooooooooo#",
  "#ooooooooo#",
  "#ooooooooo#",
  ".#ooooooo#.",
  ".#ooooooo#.",
  "..##ooo##..",
  "....###....",
]

/** Centre of the watch face, in WATCH_FACE coordinates. */
const WATCH_CENTRE: readonly [number, number] = [5, 7]

/* The hand for each of the eight frames: offsets from the centre, clockwise from 12. */
const WATCH_HANDS: readonly (readonly [number, number])[][] = [
  [
    [0, -1],
    [0, -2],
    [0, -3],
  ],
  [
    [1, -1],
    [2, -2],
  ],
  [
    [1, 0],
    [2, 0],
    [3, 0],
  ],
  [
    [1, 1],
    [2, 2],
  ],
  [
    [0, 1],
    [0, 2],
    [0, 3],
  ],
  [
    [-1, 1],
    [-2, 2],
  ],
  [
    [-1, 0],
    [-2, 0],
    [-3, 0],
  ],
  [
    [-1, -1],
    [-2, -2],
  ],
]

/** Number of frames of the busy cursor. */
const BUSY_FRAMES = WATCH_HANDS.length

/** Milliseconds per busy frame. */
const BUSY_FRAME_MS = 125

function watchFrame(frame: number): string[] {
  const rows = WATCH_FACE.map((row) => row.split(""))
  const [cx, cy] = WATCH_CENTRE
  rows[cy][cx] = "#"
  for (const [dx, dy] of WATCH_HANDS[((frame % BUSY_FRAMES) + BUSY_FRAMES) % BUSY_FRAMES]) {
    rows[cy + dy][cx + dx] = "#"
  }
  return rows.map((row) => row.join(""))
}

const SHAPES: Record<Exclude<CursorName, "busy">, CursorShape> = {
  arrow: { rows: ARROW, hotspot: [0, 0], fallback: "default" },
  ibeam: { rows: IBEAM, hotspot: [2, 6], fallback: "text" },
  crosshair: { rows: CROSSHAIR, hotspot: [6, 6], fallback: "crosshair" },
  "hand-open": { rows: HAND_OPEN, hotspot: [7, 7], fallback: "grab" },
  "hand-closed": { rows: HAND_CLOSED, hotspot: [7, 5], fallback: "grabbing" },
}

const CURSOR_NAMES: readonly CursorName[] = ["arrow", "ibeam", "crosshair", "hand-open", "hand-closed", "busy"]

function shapeOf(name: CursorName, frame = 0): CursorShape {
  if (name === "busy") return { rows: watchFrame(frame), hotspot: WATCH_CENTRE, fallback: "wait" }
  return SHAPES[name]
}

/** Adds a 1px white outline (8 neighbours) around every drawn pixel. */
function outline(rows: readonly string[]): string[] {
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0) + 2
  const height = rows.length + 2
  const at = (x: number, y: number) => rows[y - 1]?.[x - 1] ?? "."
  const out: string[] = []
  for (let y = 0; y < height; y += 1) {
    let line = ""
    for (let x = 0; x < width; x += 1) {
      const char = at(x, y)
      if (char !== ".") {
        line += char
        continue
      }
      let near = false
      for (let dy = -1; dy <= 1 && !near; dy += 1) {
        for (let dx = -1; dx <= 1 && !near; dx += 1) near = at(x + dx, y + dy) !== "."
      }
      line += near ? "o" : "."
    }
    out.push(line)
  }
  return out
}

/** The finished pointer, outline included: "#" black, "o" white, "." clear. */
function cursorRows(name: CursorName, frame = 0): string[] {
  return outline(shapeOf(name, frame).rows)
}

/** Hotspot of the finished pointer (outline included). */
function cursorHotspot(name: CursorName): [number, number] {
  const [x, y] = shapeOf(name).hotspot
  return [x + 1, y + 1]
}

function runs(rows: readonly string[], char: string) {
  let d = ""
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      if (row[x] !== char) {
        x += 1
        continue
      }
      let end = x + 1
      while (end < row.length && row[end] === char) end += 1
      d += `M${x} ${y}h${end - x}v1h-${end - x}z`
      x = end
    }
  })
  return d
}

/** The pointer as a standalone SVG (literal black and white, never themed). */
function cursorSvg(name: CursorName, frame = 0): string {
  const rows = cursorRows(name, frame)
  const width = rows[0]?.length ?? 0
  return (
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${rows.length}' shape-rendering='crispEdges'>` +
    `<path fill='#fff' d='${runs(rows, "o")}'/><path fill='#000' d='${runs(rows, "#")}'/></svg>`
  )
}

/** `data:` URL of the pointer image. */
function cursorDataUrl(name: CursorName, frame = 0): string {
  return `data:image/svg+xml,${cursorSvg(name, frame).replace(/</g, "%3C").replace(/>/g, "%3E").replace(/#/g, "%23")}`
}

/**
 * A value for the CSS `cursor` property: the image, its hotspot and a
 * built-in fallback, e.g. `url("data:…") 1 1, default`.
 */
function cursorCss(name: CursorName, frame = 0): string {
  const [x, y] = cursorHotspot(name)
  return `url("${cursorDataUrl(name, frame)}") ${x} ${y}, ${shapeOf(name, frame).fallback}`
}

type CursorProps = Omit<React.ComponentProps<"img">, "src" | "alt" | "width" | "height"> & {
  name: CursorName
  /** Frame of the busy cursor (0–7). */
  frame?: number
  /** Integer magnification for previews. */
  scale?: number
  /** Accessible name. Without it the image is decorative. */
  title?: string
}

/** Shows a pointer as an image, e.g. in docs. Not a cursor itself. */
function Cursor({ name, frame = 0, scale = 1, title, style, ...props }: CursorProps) {
  const rows = cursorRows(name, frame)
  return React.createElement("img", {
    "data-slot": "cursor",
    "data-cursor": name,
    src: cursorDataUrl(name, frame),
    alt: title ?? "",
    "aria-hidden": title ? undefined : true,
    width: (rows[0]?.length ?? 0) * scale,
    height: rows.length * scale,
    draggable: false,
    style: { imageRendering: "pixelated", ...style },
    ...props,
  })
}

export {
  BUSY_FRAME_MS,
  BUSY_FRAMES,
  CURSOR_NAMES,
  Cursor,
  cursorCss,
  cursorDataUrl,
  cursorHotspot,
  cursorRows,
  cursorSvg,
  type CursorName,
  type CursorProps,
}
