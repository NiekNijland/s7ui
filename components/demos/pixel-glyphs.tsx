import type * as React from "react"

import {
  CheckXGlyph,
  CloseBoxGlyph,
  GrowBoxGlyph,
  MenuCheckGlyph,
  PopupTriangleGlyph,
  RadioDotGlyph,
  ScrollArrowGlyph,
  SubmenuTriangleGlyph,
  ZoomBoxGlyph,
} from "@/components/ui/pixel-glyphs"

/* Each glyph at 1× (as used) and at 4× (to see the pixels). */
const glyphs: [string, (scale: number) => React.ReactNode][] = [
  ["Close box", (scale) => <CloseBoxGlyph scale={scale} />],
  ["Close box (pressed)", (scale) => <CloseBoxGlyph scale={scale} pressed />],
  ["Zoom box", (scale) => <ZoomBoxGlyph scale={scale} />],
  ["Zoom box (pressed)", (scale) => <ZoomBoxGlyph scale={scale} pressed />],
  ["Grow box", (scale) => <GrowBoxGlyph scale={scale} />],
  ["Scroll arrow", (scale) => <ScrollArrowGlyph scale={scale} />],
  ["Scroll arrow (pressed)", (scale) => <ScrollArrowGlyph scale={scale} pressed />],
  ["Pop-up triangle", (scale) => <PopupTriangleGlyph scale={scale} />],
  ["Submenu triangle", (scale) => <SubmenuTriangleGlyph scale={scale} />],
  ["Check X", (scale) => <CheckXGlyph scale={scale} />],
  ["Menu check", (scale) => <MenuCheckGlyph scale={scale} />],
  ["Radio dot", (scale) => <RadioDotGlyph scale={scale} />],
]

export default function PixelGlyphsDemo() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-4">
      {glyphs.map(([name, glyph]) => (
        <li key={name} className="flex flex-col items-center gap-3 border border-ink p-4">
          <span className="flex h-16 items-center gap-4">
            <span className="grid place-items-center">{glyph(1)}</span>
            <span className="grid place-items-center">{glyph(4)}</span>
          </span>
          <span className="font-text type-ui">{name}</span>
        </li>
      ))}
    </ul>
  )
}
