import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

/**
 * Draws 1-bit (or few-colour) pixel art from rows of characters, one
 * character per pixel. Runs of the same colour on a row are merged into
 * one path segment, so even 32×32 icons stay small.
 *
 *   <Bitmap rows={["#####", "#...#", "#####"]} />
 *
 * Default palette: "#" ink (currentColor), "o" white, "-" 50% gray,
 * "." and " " transparent. Pass `palette` to add or override colours.
 */
type BitmapProps = Omit<ComponentProps<"svg">, "children"> & {
  rows: readonly string[]
  palette?: Record<string, string>
  /** CSS pixels per bitmap pixel. Keep it an integer to stay crisp. */
  scale?: number
  /** Accessible name. Without it the bitmap is decorative (aria-hidden). */
  title?: string
}

const DEFAULT_PALETTE: Record<string, string> = {
  "#": "currentColor",
  o: "var(--s7-white, #fff)",
  "-": "var(--s7-gray, #808080)",
}

function bitmapPaths(rows: readonly string[], palette: Record<string, string>) {
  const paths = new Map<string, string>()
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const char = row[x]
      const fill = palette[char]
      if (!fill) {
        x += 1
        continue
      }
      let end = x + 1
      while (end < row.length && row[end] === char) end += 1
      paths.set(fill, `${paths.get(fill) ?? ""}M${x} ${y}h${end - x}v1h-${end - x}z`)
      x = end
    }
  })
  return paths
}

/** Width of the widest row (0 for no rows). */
function bitmapWidth(rows: readonly string[]) {
  return rows.reduce((width, row) => Math.max(width, row.length), 0)
}

/** Turns a bitmap a quarter turn clockwise, `turns` times. Ragged rows are padded with ".". */
function rotate(rows: readonly string[], turns: 1 | 2 | 3 = 1): string[] {
  let out = rows.map((row) => row.padEnd(bitmapWidth(rows), "."))
  for (let t = 0; t < turns; t += 1) {
    const height = out.length
    const width = bitmapWidth(out)
    const next: string[] = []
    for (let x = 0; x < width; x += 1) {
      let line = ""
      for (let y = height - 1; y >= 0; y -= 1) line += out[y][x]
      next.push(line)
    }
    out = next
  }
  return out
}

/** Replaces one colour with another, e.g. fills a hollow ("o") glyph with ink ("#"). */
function fill(rows: readonly string[], from = "o", to = "#"): string[] {
  return rows.map((row) => row.split(from).join(to))
}

function Bitmap({ rows, palette, scale = 1, title, className, ...props }: BitmapProps) {
  const width = bitmapWidth(rows)
  const height = rows.length
  const paths = bitmapPaths(rows, palette ? { ...DEFAULT_PALETTE, ...palette } : DEFAULT_PALETTE)
  // Drawn only in currentColor: forced colours let it take the control's text colour (globals.css).
  const inkOnly = paths.size === 1 && paths.has("currentColor")

  return (
    <svg
      data-slot="bitmap"
      data-ink-only={inkOnly ? "" : undefined}
      width={width * scale}
      height={height * scale}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      className={cn("shrink-0", className)}
      {...props}
    >
      {[...paths].map(([color, d]) => (
        // Inline style, so var() fallbacks work in every browser.
        <path key={color} d={d} style={{ fill: color }} />
      ))}
    </svg>
  )
}

export { Bitmap, rotate, fill, type BitmapProps }
