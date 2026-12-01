/*
 * Sprites for screensaver modules, drawn like <Bitmap>: one character per
 * pixel. Rasterized once to a small canvas and blitted with drawImage at
 * integer coordinates, so they stay crisp at any scale.
 *
 * Default palette for drawing on black: "o" white, "#" black (opaque, to
 * knock out what is behind), "." and " " transparent.
 */

type SpriteRows = readonly string[]

type Sprite = {
  image: CanvasImageSource
  width: number
  height: number
}

type SpritePalette = Record<string, readonly [number, number, number]>

const SPRITE_PALETTE: SpritePalette = {
  o: [255, 255, 255],
  "#": [0, 0, 0],
}

function createCanvas(width: number, height: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(width, height)
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  return canvas
}

function rasterize(rows: SpriteRows, palette: SpritePalette = SPRITE_PALETTE): Sprite {
  const width = Math.max(1, ...rows.map((row) => row.length))
  const height = Math.max(1, rows.length)
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (ctx) {
    const data = ctx.createImageData(width, height)
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const color = palette[row[x]]
        if (!color) continue
        const i = (y * width + x) * 4
        data.data[i] = color[0]
        data.data[i + 1] = color[1]
        data.data[i + 2] = color[2]
        data.data[i + 3] = 255
      }
    })
    ctx.putImageData(data, 0, 0)
  }
  return { image: canvas, width, height }
}

function drawSprite(ctx: CanvasRenderingContext2D, sprite: Sprite, x: number, y: number) {
  ctx.drawImage(sprite.image, Math.round(x), Math.round(y))
}

function mirrorRows(rows: SpriteRows): string[] {
  return rows.map((row) => [...row].reverse().join(""))
}

function flipRows(rows: SpriteRows): string[] {
  return [...rows].reverse()
}

/** Quarter turns clockwise. */
function rotateRows(rows: SpriteRows, turns: 1 | 2 | 3): string[] {
  let out = [...rows]
  for (let turn = 0; turn < turns; turn += 1) {
    const width = Math.max(...out.map((row) => row.length))
    const height = out.length
    const next: string[] = []
    for (let x = 0; x < width; x += 1) {
      let line = ""
      for (let y = height - 1; y >= 0; y -= 1) line += out[y][x] ?? "."
      next.push(line)
    }
    out = next
  }
  return out
}

/** Paste `rows` onto `base` at (x, y); transparent pixels keep the base. */
function pasteRows(base: SpriteRows, rows: SpriteRows, x: number, y: number): string[] {
  const out = base.map((row) => [...row])
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx += 1) {
      const char = row[dx]
      if (char === "." || char === " ") continue
      const line = out[y + dy]
      if (line && x + dx >= 0 && x + dx < line.length) line[x + dx] = char
    }
  })
  return out.map((row) => row.join(""))
}

function blankRows(width: number, height: number): string[] {
  return Array.from({ length: height }, () => ".".repeat(width))
}

/** A 4×4 ordered-dither threshold matrix, for stepped fades. */
const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** A repeating pattern that covers `level`/16 of the pixels in black. */
function ditherPattern(ctx: CanvasRenderingContext2D, level: number, color = "#000"): CanvasPattern | null {
  const tile = createCanvas(4, 4)
  const tileCtx = tile.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (!tileCtx) return null
  tileCtx.fillStyle = color
  BAYER_4.forEach((threshold, cell) => {
    if (threshold < level) tileCtx.fillRect(cell % 4, Math.floor(cell / 4), 1, 1)
  })
  return ctx.createPattern(tile as CanvasImageSource, "repeat")
}

export {
  BAYER_4,
  blankRows,
  ditherPattern,
  drawSprite,
  flipRows,
  mirrorRows,
  pasteRows,
  rasterize,
  rotateRows,
  SPRITE_PALETTE,
  type Sprite,
  type SpritePalette,
  type SpriteRows,
}
