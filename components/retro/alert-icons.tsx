import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"

/*
 * Alert icons, drawn at 1× on the pixel grid: 32×32 for alerts and a
 * 16×16 Balloon Help icon for the menu bar. Original drawings in the
 * spirit of the era — not copies of the system icons.
 *
 * Decorative by default (aria-hidden). Pass `title` to give one a name.
 */

type AlertIconProps = Omit<BitmapProps, "rows">

const STOP = [
  ".........##############.........",
  "........################........",
  ".......###oooooooooooo###.......",
  "......###o############o###......",
  ".....###o##############o###.....",
  "....###o################o###....",
  "...###o##################o###...",
  "..###o####################o###..",
  ".###o######################o###.",
  "###o########################o###",
  "##o##########################o##",
  "##o##########################o##",
  "##o##########################o##",
  "##o####oooooooooooooooooo####o##",
  "##o####oooooooooooooooooo####o##",
  "##o####oooooooooooooooooo####o##",
  "##o####oooooooooooooooooo####o##",
  "##o####oooooooooooooooooo####o##",
  "##o####oooooooooooooooooo####o##",
  "##o##########################o##",
  "##o##########################o##",
  "##o##########################o##",
  "###o########################o###",
  ".###o######################o###.",
  "..###o####################o###..",
  "...###o##################o###...",
  "....###o################o###....",
  ".....###o##############o###.....",
  "......###o############o###......",
  ".......###oooooooooooo###.......",
  "........################........",
  ".........##############.........",
]

const NOTE = [
  "................................",
  ".....######################.....",
  "...##oooooooooooooooooooooo##...",
  "..##oooooooooooooooooooooooo##..",
  "..#oooooooooooooooooooooooooo#..",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooo######oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooooo####oooooooooooo#.",
  ".#oooooooooo########oooooooooo#.",
  ".#oooooooooo########oooooooooo#.",
  "..#oooooooooooooooooooooooooo#..",
  "..##oooooooooooooooooooooooo##..",
  "...##oooooooooooooooooooooo##...",
  ".....####ooooo#############.....",
  "........#ooooo#.................",
  "........#oooo#..................",
  "........#ooo#...................",
  "........#oo#....................",
  "........#o#.....................",
  "........##......................",
  "........#.......................",
  "................................",
  "................................",
]

const CAUTION = [
  "...............##...............",
  "...............##...............",
  "..............####..............",
  "..............####..............",
  ".............##oo##.............",
  ".............##oo##.............",
  "............##oooo##............",
  "............##oooo##............",
  "...........##oooooo##...........",
  "...........##oooooo##...........",
  "..........##oo####oo##..........",
  "..........##oo####oo##..........",
  ".........##ooo####ooo##.........",
  ".........##ooo####ooo##.........",
  "........##oooo####oooo##........",
  "........##oooo####oooo##........",
  ".......##ooooo####ooooo##.......",
  ".......##ooooo####ooooo##.......",
  "......##ooooooo##ooooooo##......",
  "......##ooooooo##ooooooo##......",
  ".....##oooooooo##oooooooo##.....",
  ".....##oooooooooooooooooo##.....",
  "....##oooooooooooooooooooo##....",
  "....##oooooooo####oooooooo##....",
  "...##ooooooooo####ooooooooo##...",
  "...##ooooooooo####ooooooooo##...",
  "..##oooooooooooooooooooooooo##..",
  "..##oooooooooooooooooooooooo##..",
  ".##oooooooooooooooooooooooooo##.",
  ".##############################.",
  "################################",
  "................................",
]

const BOMB = [
  "...........................#....",
  ".........................#.#.#..",
  "..........................###...",
  "........................###.###.",
  "........................#.###...",
  "......................##...#.#..",
  ".....................#.....#....",
  "...................##...........",
  "..................####..........",
  ".........######..######.........",
  ".......#########o#######........",
  ".....############o######........",
  "....#####oo#######o####.........",
  "...####ooo#########o#...........",
  "...###oo#############...........",
  "..###oo###############..........",
  "..###o################..........",
  ".###oo#################.........",
  ".###o##################.........",
  ".######################.........",
  ".######################.........",
  ".######################.........",
  ".######################.........",
  "..####################..........",
  "..####################..........",
  "...##################...........",
  "...##################...........",
  "....################............",
  ".....##############.............",
  ".......##########...............",
  ".........######.................",
  "................................",
]

const BALLOON_HELP = [
  "...##########...",
  ".##..........##.",
  ".#....###.....#.",
  "#....#...#.....#",
  "#........#.....#",
  "#.......#......#",
  "#......#.......#",
  "#..............#",
  "#......#.......#",
  ".#............#.",
  ".##..........##.",
  "...#..########..",
  "...#.#..........",
  "...##...........",
  "...#............",
  "................",
]

/** Octagon with a white bar: something cannot be done. */
function StopIcon(props: AlertIconProps) {
  return <Bitmap rows={STOP} {...props} />
}

/** Speech balloon with an "i": information. */
function NoteIcon(props: AlertIconProps) {
  return <Bitmap rows={NOTE} {...props} />
}

/** Triangle with "!": the next step may lose data. */
function CautionIcon(props: AlertIconProps) {
  return <Bitmap rows={CAUTION} {...props} />
}

/** Round bomb with a lit fuse: a system error. */
function BombIcon(props: AlertIconProps) {
  return <Bitmap rows={BOMB} {...props} />
}

/**
 * 16×16 speech balloon with "?", the title of the Balloon Help menu. Its
 * inside is transparent so it inverts with the menu title.
 */
function HelpBalloonIcon(props: AlertIconProps) {
  return <Bitmap rows={BALLOON_HELP} {...props} />
}

export { StopIcon, NoteIcon, CautionIcon, BombIcon, HelpBalloonIcon, type AlertIconProps }
