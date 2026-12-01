"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Renders whatever it wraps — video, an iframe, a canvas, any DOM — in
 * live 1-bit (or a few gray levels), through an inline SVG filter:
 *
 *   1. feColorMatrix: Rec. 601 luma into R, G and B.
 *   2. feImage + feTile: an 8×8 Bayer threshold tile (a generated SVG data
 *      URI), repeated over the box at 1 CSS px per cell.
 *   3. feComposite (arithmetic): (luma × (n−1) + threshold) / n.
 *   4. feComponentTransfer (discrete): floor to n levels — ordered dither.
 *   5. feComponentTransfer (table): map the levels onto ink → paper.
 *
 *   <OneBit><video src="/clip.mp4" autoPlay muted loop /></OneBit>
 *
 * The content stays fully interactive: a filter only changes pixels. It is
 * static, so reduced motion does not apply (the content's own motion is
 * the content's business). It turns itself off in forced-colors mode.
 *
 * Browser notes:
 * - Chrome, Edge, Firefox and Safari support SVG filters on HTML through
 *   CSS `filter: url(#id)`. Safari is the weakest: feImage tiling can be
 *   blurry or offset when the page is zoomed, and filtered <video> is
 *   expensive everywhere (it runs per frame, often on the CPU).
 * - Like any CSS filter, the wrapper becomes a containing block for
 *   position: fixed descendants and starts a stacking context.
 * - Cross-origin iframes are filtered too; the filter never reads their
 *   pixels back into script, so no CORS is involved.
 * - The dither grid is fixed to the wrapper, not to the screen, so content
 *   that scrolls inside it moves under a still pattern — like a real
 *   1-bit screen.
 */

type OneBitProps = React.ComponentProps<"div"> & {
  /** Apply the effect. Default true. */
  enabled?: boolean
  /** Output levels from ink to paper: 2 is 1-bit, 4 is 2-bit gray. Default 2. */
  levels?: number
  /** Dark colour, as hex (#000, #000000) or rgb(). Default the theme's --s7-black. */
  ink?: string
  /** Light colour. Default the theme's --s7-white. */
  paper?: string
}

type Rgb = [number, number, number]

/* 8×8 Bayer matrix, row-major, 0…63. */
function bayer8() {
  let size = 1
  let matrix = [0]
  while (size < 8) {
    const next: number[] = []
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = matrix[y * size + x] * 4
        next[y * size * 2 + x] = v
        next[y * size * 2 + x + size] = v + 2
        next[(y + size) * size * 2 + x] = v + 3
        next[(y + size) * size * 2 + x + size] = v + 1
      }
    }
    matrix = next
    size *= 2
  }
  return matrix
}

/** The threshold tile: 8×8 gray cells, each (index + 0.5) / 64 bright. */
const BAYER_TILE = (() => {
  const cells = bayer8()
    .map((value, index) => {
      const gray = Math.round(((value + 0.5) / 64) * 255)
      return `<rect x='${index % 8}' y='${Math.floor(index / 8)}' width='1' height='1' fill='rgb(${gray},${gray},${gray})'/>`
    })
    .join("")
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8' shape-rendering='crispEdges'>${cells}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
})()

function parseColor(value: string | undefined): Rgb | null {
  if (!value) return null
  const color = value.trim()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join("") : hex[1]
    return [0, 2, 4].map((start) => parseInt(digits.slice(start, start + 2), 16)) as Rgb
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(color)
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]
  return null
}

function table(from: number, to: number, levels: number) {
  return Array.from({ length: levels }, (_, index) => {
    const value = (from + ((to - from) * index) / (levels - 1)) / 255
    return Number(value.toFixed(4))
  }).join(" ")
}

function OneBit({ enabled = true, levels = 2, ink, paper, className, style, children, ...props }: OneBitProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const filterId = `s7-one-bit-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const [theme, setTheme] = React.useState<{ ink: Rgb; paper: Rgb } | null>(null)

  // Theme colours, read once on the client when no explicit colours are given.
  React.useEffect(() => {
    if (!ref.current || (ink && paper)) return
    const computed = getComputedStyle(ref.current)
    const themeInk = parseColor(computed.getPropertyValue("--s7-black"))
    const themePaper = parseColor(computed.getPropertyValue("--s7-white"))
    if (themeInk && themePaper) setTheme({ ink: themeInk, paper: themePaper })
  }, [ink, paper])

  const n = Math.max(2, Math.min(16, Math.round(levels)))
  const dark = parseColor(ink) ?? theme?.ink ?? [0, 0, 0]
  const light = parseColor(paper) ?? theme?.paper ?? [255, 255, 255]
  const steps = Array.from({ length: n }, (_, index) => Number((index / (n - 1)).toFixed(4))).join(" ")

  return (
    <div
      ref={ref}
      data-slot="one-bit"
      data-enabled={enabled}
      className={cn(
        "relative isolate bg-paper",
        enabled && "[filter:var(--s7-one-bit-filter)] forced-colors:[filter:none]",
        className,
      )}
      style={{ "--s7-one-bit-filter": `url(#${filterId})`, ...style } as React.CSSProperties}
      {...props}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        width="0"
        height="0"
        className="pointer-events-none absolute size-0 overflow-hidden"
      >
        <filter
          id={filterId}
          x="0"
          y="0"
          width="100%"
          height="100%"
          filterUnits="objectBoundingBox"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 0 1"
            result="luma"
          />
          <feImage href={BAYER_TILE} x="0" y="0" width="8" height="8" preserveAspectRatio="none" result="cell" />
          <feTile in="cell" result="bayer" />
          <feComposite
            in="luma"
            in2="bayer"
            operator="arithmetic"
            k1="0"
            k2={(n - 1) / n}
            k3={1 / n}
            k4="0"
            result="mixed"
          />
          <feComponentTransfer in="mixed" result="levels">
            <feFuncR type="discrete" tableValues={steps} />
            <feFuncG type="discrete" tableValues={steps} />
            <feFuncB type="discrete" tableValues={steps} />
          </feComponentTransfer>
          <feComponentTransfer in="levels">
            <feFuncR type="table" tableValues={table(dark[0], light[0], 2)} />
            <feFuncG type="table" tableValues={table(dark[1], light[1], 2)} />
            <feFuncB type="table" tableValues={table(dark[2], light[2], 2)} />
            <feFuncA type="linear" slope="0" intercept="1" />
          </feComponentTransfer>
        </filter>
      </svg>
      {children}
    </div>
  )
}

export { OneBit, type OneBitProps }
