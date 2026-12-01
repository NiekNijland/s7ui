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

const glyphs = [
  ["Close box", <CloseBoxGlyph key="c" />],
  ["Close box (pressed)", <CloseBoxGlyph key="cp" pressed />],
  ["Zoom box", <ZoomBoxGlyph key="z" />],
  ["Zoom box (pressed)", <ZoomBoxGlyph key="zp" pressed />],
  ["Grow box", <GrowBoxGlyph key="g" />],
  ["Scroll arrow", <ScrollArrowGlyph key="s" />],
  ["Scroll arrow (pressed)", <ScrollArrowGlyph key="sp" direction="down" pressed />],
  ["Pop-up triangle", <PopupTriangleGlyph key="p" />],
  ["Submenu triangle", <SubmenuTriangleGlyph key="sm" />],
  ["Check X", <CheckXGlyph key="x" />],
  ["Menu check", <MenuCheckGlyph key="m" />],
  ["Radio dot", <RadioDotGlyph key="r" />],
] as const

export default function PixelGlyphsDemo() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-4">
      {glyphs.map(([name, glyph]) => (
        <li key={name} className="flex flex-col items-center gap-3 border border-ink p-4">
          <span className="grid h-12 place-items-center">{glyph}</span>
          <span className="font-text type-ui">{name}</span>
        </li>
      ))}
    </ul>
  )
}
