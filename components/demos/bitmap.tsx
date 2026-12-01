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

export default function BitmapDemo() {
  return (
    <div className="flex items-end gap-8">
      <Bitmap rows={FLOPPY} title="Floppy disk, 1×" />
      <Bitmap rows={FLOPPY} scale={2} title="Floppy disk, 2×" />
      <Bitmap rows={FLOPPY} scale={4} palette={{ "#": "var(--s7-blue, #0000d4)" }} title="Floppy disk, 4×, blue" />
    </div>
  )
}
