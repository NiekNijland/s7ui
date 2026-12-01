"use client"

import { ClipboardBook, type ClipboardBookItem } from "@/components/retro/clipboard-book"
import { ComputerIcon } from "@/components/retro/icons"
import { Window } from "@/components/retro/window"
import { Bitmap } from "@/components/ui/bitmap"

const CUP = [
  "....#....#......",
  ".....#....#.....",
  "....#....#......",
  ".....#....#.....",
  "................",
  ".##########.....",
  ".#oooooooo####..",
  ".#oooooooo#..#..",
  ".#oooooooo#..#..",
  ".#oooooooo####..",
  ".#oooooooo#.....",
  "..#oooooo#......",
  "...######.......",
  "##############..",
  ".############...",
  "................",
]

const ITEMS: ClipboardBookItem[] = [
  {
    id: "cup",
    type: "Picture",
    detail: "1K",
    content: <Bitmap rows={CUP} scale={4} title="A steaming cup" />,
  },
  {
    id: "note",
    type: "Text",
    detail: "84 bytes",
    content: (
      <p className="m-0 max-w-56 font-text type-ui">
        Anything you copy can live here. Paste it into the book now, and take it out again whenever you need it.
      </p>
    ),
  },
  {
    id: "computer",
    type: "Picture",
    detail: "2K",
    content: <ComputerIcon scale={3} title="A compact computer" />,
  },
  {
    id: "address",
    type: "Text",
    detail: "52 bytes",
    content: (
      <address className="font-chrome type-chrome not-italic">
        Print Shop
        <br />
        12 Harbour Street
        <br />
        Open 9–5, closed Sundays
      </address>
    ),
  },
  {
    id: "pattern",
    type: "Picture",
    detail: "1K",
    content: <div role="img" aria-label="A gray pattern" className="size-24 border border-ink s7-checker" />,
  },
]

export default function ClipboardBookDemo() {
  return (
    <Window title="Clipboard Book" onClose={() => {}} className="w-80 max-w-full">
      <ClipboardBook items={ITEMS} />
    </Window>
  )
}
