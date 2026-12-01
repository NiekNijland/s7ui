import type * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"

const FLOPPY = [
  "################",
  "#oo#oooooooo#oo#",
  "#oo#oooooooo#oo#",
  "#oo#ooooo##o#oo#",
  "#oo#ooooo##o#oo#",
  "#oo##########oo#",
  "#oooooooooooooo#",
  "#oooooooooooooo#",
  "#oo##########oo#",
  "#oo#oooooooo#oo#",
  "#oo#--------#oo#",
  "#oo#oooooooo#oo#",
  "#oo#--------#oo#",
  "#oo#oooooooo#oo#",
  "#oo#oooooooo#oo#",
  "################",
]

/* A 32×32 icon: "#" ink, "o" white, "." transparent (the desktop shows through). */
const NOTE = [
  "................................",
  "................................",
  "......###################.......",
  "......#ooooooooooooooooo##......",
  "......#ooooooooooooooooo#o#.....",
  "......#ooooooooooooooooo#oo#....",
  "......#ooooooooooooooooo#ooo#...",
  "......#ooooooooooooooooo######..",
  "......#oooooooooooooooooooooo#..",
  "......#oo################oooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oo##############oooooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oo################oooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oo###########ooooooooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oo################oooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oo#############ooooooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oo################oooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oo#########ooooooooooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oooooooooooooooooooooo#..",
  "......#oooooooooooooooooooooo#..",
  "......########################..",
  "................................",
  "................................",
  "................................",
  "................................",
]

function Caption({ children }: { children: React.ReactNode }) {
  return <span className="font-text type-ui text-gray-dark">{children}</span>
}

export default function BitmapDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-8">
        <figure className="m-0 flex flex-col items-center gap-2">
          <Bitmap rows={FLOPPY} title="Floppy disk, 1×" />
          <Caption>16×16, 1×</Caption>
        </figure>
        <figure className="m-0 flex flex-col items-center gap-2">
          <Bitmap rows={FLOPPY} scale={4} title="Floppy disk, 4×" />
          <Caption>scale 4</Caption>
        </figure>
        <figure className="m-0 flex flex-col items-center gap-2">
          <span className="grid place-items-center s7-desktop p-1">
            <Bitmap rows={NOTE} title="Note, 32×32" />
          </span>
          <Caption>32×32 on the desktop</Caption>
        </figure>
        <figure className="m-0 flex flex-col items-center gap-2">
          <Bitmap
            rows={FLOPPY}
            scale={4}
            palette={{ "#": "var(--s7-blue, #0000d4)", "-": "var(--s7-cyan, #02abea)" }}
            title="Floppy disk, 4×, recoloured"
          />
          <Caption>palette: # blue, - cyan</Caption>
        </figure>
      </div>
    </div>
  )
}
