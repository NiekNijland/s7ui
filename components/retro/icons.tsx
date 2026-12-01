import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"

/*
 * The s7ui icon set: original 32×32 drawings with 16×16 small versions,
 * in the spirit of System 7 Finder icons. Mostly 1-bit; a few pixels use
 * the system palette (the hard disk's light, the seal on the envelope).
 *
 * "#" pixels follow currentColor, so a Finder label can tint an icon by
 * setting `color`. White ("o") pixels stay white, which keeps icons opaque
 * on desktop patterns. Drawn at 1×: never scale the small versions up.
 *
 * None of these are Apple artwork: the computer is a generic compact
 * machine with a tiny desktop (menu bar and one window) on its screen, the
 * application is a cog on a tile, the folder and trash are drawn fresh.
 */

type IconSize = 16 | 32

type IconProps = Omit<BitmapProps, "rows" | "name"> & {
  /** 32 for icon views and Get Info, 16 for list views and menus. */
  size?: IconSize
}

const ICON_PALETTE: Record<string, string> = {
  // The disk light and the mail seal are coloured on a colour screen only.
  g: "var(--s7-icon-led, #fff)",
  r: "var(--s7-icon-seal, #000)",
}

const FOLDER_32 = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "...#########....................",
  "..#ooooooooo#...................",
  ".#oooooooooo###################.",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".###############################",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".#oooooooooooooooooooooooooooo##",
  ".###############################",
  "..##############################",
  "................................",
  "................................",
  "................................",
]

const FOLDER_16 = [
  "................",
  "................",
  "..#####.........",
  ".#ooooo#........",
  "#oooooo#########",
  "#oooooooooooooo#",
  "################",
  "#oooooooooooooo#",
  "#oooooooooooooo#",
  "#oooooooooooooo#",
  "#oooooooooooooo#",
  "#oooooooooooooo#",
  "#oooooooooooooo#",
  "################",
  "................",
  "................",
]

const FOLDER_OPEN_32 = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "...#########....................",
  "..#ooooooooo#...................",
  ".#oooooooooo#################...",
  ".#oooooooooooooooooooooooooo#...",
  ".#oo#o#o#o#o#o#o#o#o#o#o#o#o#...",
  ".#o#o#o#o#o#o#o#o#o#o#o#o#oo#...",
  ".#oo#o#o#o#o#o#o#o#o#o#o#o#o#...",
  ".#o#o#o#o#o#o#o#o#o#o#o#o#oo#...",
  ".#oo#o##########################",
  ".#ooooo#ooooooooooooooooooooooo#",
  ".#oooo#ooooooooooooooooooooooo#.",
  ".#oooo#ooooooooooooooooooooooo#.",
  ".#ooo#ooooooooooooooooooooooo#..",
  ".#ooo#ooooooooooooooooooooooo#..",
  ".#oo#oooooooooooooooooooooooo#..",
  ".#oo#ooooooooooooooooooooooo#...",
  ".#o#oooooooooooooooooooooooo#...",
  ".#o#oooooooooooooooooooooooo#...",
  ".##oooooooooooooooooooooooo##...",
  ".##oooooooooooooooooooooooo##...",
  ".#oooooooooooooooooooooooo#o#...",
  ".############################...",
  "................................",
  "................................",
  "................................",
  "................................",
]

const FOLDER_OPEN_16 = [
  "................",
  "................",
  "..#####.........",
  ".#ooooo#........",
  "#oooooo########.",
  "#ooooooooooooo#.",
  "#o-----------o#.",
  "#ooooooooooooo#.",
  "#ooo############",
  "#oo#ooooooooooo#",
  "#o#ooooooooooo#.",
  "#o#ooooooooooo#.",
  "##ooooooooooo##.",
  "###############.",
  "................",
  "................",
]

const DOCUMENT_32 = [
  "................................",
  "......##############............",
  "......#oooooooooooo##...........",
  "......#oooooooooooo#o#..........",
  "......#oooooooooooo#oo#.........",
  "......#oooooooooooo#ooo#........",
  "......#oooooooooooo#oooo#.......",
  "......#oooooooooooo#######......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oo#############ooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oo###########ooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oo#############ooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oo#########ooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oo############oooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......#oooooooooooooooooo#......",
  "......####################......",
  "................................",
]

const DOCUMENT_16 = [
  "..########......",
  "..#oooooo##.....",
  "..#oooooo#o#....",
  "..#oooooo#oo#...",
  "..#oooooo#####..",
  "..#oooooooooo#..",
  "..#oooooooooo#..",
  "..#o#######oo#..",
  "..#oooooooooo#..",
  "..#o#####oooo#..",
  "..#oooooooooo#..",
  "..#o#######oo#..",
  "..#oooooooooo#..",
  "..#o####ooooo#..",
  "..#oooooooooo#..",
  "..############..",
]

const DOCUMENTS_32 = [
  "................................",
  "...........##################...",
  "...........#oooooooooooooooo#...",
  "...........#oooooooooooooooo#...",
  "........##################oo#...",
  "........#oooooooooooooooo#oo#...",
  "........#oooooooooooooooo#oo#...",
  "....#############oooooooo#oo#...",
  "....#ooooooooooo##ooooooo#oo#...",
  "....#ooooooooooo#o#oooooo#oo#...",
  "....#ooooooooooo#oo#ooooo#oo#...",
  "....#ooooooooooo#ooo#oooo#oo#...",
  "....#ooooooooooo######ooo#oo#...",
  "....#oooooooooooooooo#ooo#oo#...",
  "....#oooooooooooooooo#ooo#oo#...",
  "....#oo###########ooo#ooo#oo#...",
  "....#oooooooooooooooo#ooo#oo#...",
  "....#oooooooooooooooo#ooo#oo#...",
  "....#oo#########ooooo#ooo#oo#...",
  "....#oooooooooooooooo#ooo#oo#...",
  "....#oooooooooooooooo#ooo#oo#...",
  "....#oo###########ooo#ooo#oo#...",
  "....#oooooooooooooooo#ooo#oo#...",
  "....#oooooooooooooooo#ooo####...",
  "....#oo#######ooooooo#ooo#......",
  "....#oooooooooooooooo#ooo#......",
  "....#oooooooooooooooo#####......",
  "....#oooooooooooooooo#..........",
  "....#oooooooooooooooo#..........",
  "....#oooooooooooooooo#..........",
  "....##################..........",
  "................................",
]

const DOCUMENTS_16 = [
  "......##########",
  "......#oooooooo#",
  "....##########o#",
  "....#oooooooo#o#",
  ".########oooo#o#",
  ".#oooooo##ooo#o#",
  ".#oooooo#o#oo#o#",
  ".#oooooo####o#o#",
  ".#ooooooooo#o#o#",
  ".#o######oo#o#o#",
  ".#ooooooooo#o###",
  ".#o####oooo#o#..",
  ".#ooooooooo###..",
  ".#o######oo#....",
  ".#ooooooooo#....",
  ".###########....",
]

const APPLICATION_32 = [
  "................................",
  "................................",
  "..#########################.....",
  "..#ooooooooooooooooooooooo#.....",
  "..#o---------------------o#.....",
  "..#oooooooooo###oooooooooo###...",
  "..#oooooooooo###oooooooooo###...",
  "..#oooooo#ooo###ooo#oooooo###...",
  "..#ooooo###oo###oo###ooooo###...",
  "..#oooo####o#####o####oooo###...",
  "..#ooooo#############ooooo###...",
  "..#ooooooo#########ooooooo###...",
  "..#oooooo####ooo####oooooo###...",
  "..#oo#######ooooo#######oo###...",
  "..#oo#######ooooo#######oo###...",
  "..#oo#######ooooo#######oo###...",
  "..#oooooo####ooo####oooooo###...",
  "..#ooooooo#########ooooooo###...",
  "..#ooooo#############ooooo###...",
  "..#oooo####o#####o####oooo###...",
  "..#ooooo###oo###oo###ooooo###...",
  "..#oooooo#ooo###ooo#oooooo###...",
  "..#oooooooooo###oooooooooo###...",
  "..#oooooooooo###oooooooooo###...",
  "..#ooooooooooooooooooooooo###...",
  "..#ooooooooooooooooooooooo###...",
  "..###########################...",
  ".....########################...",
  ".....########################...",
  "................................",
  "................................",
  "................................",
]

const APPLICATION_16 = [
  "##############..",
  "#oooooooooooo#..",
  "#ooooo#oooooo#..",
  "#oo#o###o#ooo###",
  "#ooo#####oooo###",
  "#oo###o###ooo###",
  "#o###ooo###oo###",
  "#oo###o###ooo###",
  "#ooo#####oooo###",
  "#oo#o###o#ooo###",
  "#ooooo#oooooo###",
  "#oooooooooooo###",
  "#oooooooooooo###",
  "################",
  "...#############",
  "...#############",
]

const HARD_DISK_32 = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "....########################....",
  "...#oooooooooooooooooooooooo#...",
  "...--------------------------#..",
  "..#oooooooooooooooooooooooooo#..",
  ".##############################.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oo#o#o#o#ooooooooooooo#####o#.",
  ".#oo#o#o#o#ooooooooooooo#ggg#o#.",
  ".#oo#o#o#o#ooooooooooooo#ggg#o#.",
  ".#oo#o#o#o#ooooooooooooo#####o#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".##############################.",
  "...###....................###...",
  "...###....................###...",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
]

const HARD_DISK_16 = [
  "................",
  "................",
  "................",
  "................",
  "..############..",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  "################",
  "#oooooooooo###o#",
  "#o#o#o#oooo#g#o#",
  "#o#o#o#oooo#g#o#",
  "#oooooooooo###o#",
  "################",
  ".##..........##.",
  "................",
  "................",
]

const FLOPPY_32 = [
  "................................",
  "................................",
  "................................",
  "...########################.....",
  "...#oo####------------######....",
  "...#oo####-------###--#######...",
  "...#######-------###--#######...",
  "...#######-------###--#######...",
  "...#######-------###--#######...",
  "...#######-------###--#######...",
  "...#######-------###--#######...",
  "...#######------------#######...",
  "...##########################...",
  "...##########################...",
  "...##########################...",
  "...##########################...",
  "...##########################...",
  "...####oooooooooooooooooo####...",
  "...####oooooooooooooooooo####...",
  "...####o----------------o####...",
  "...####oooooooooooooooooo####...",
  "...####oooooooooooooooooo####...",
  "...####o----------------o####...",
  "...####oooooooooooooooooo####...",
  "...####oooooooooooooooooo####...",
  "...####o----------------o####...",
  "...####oooooooooooooooooo####...",
  "...####oooooooooooooooooo####...",
  "...##########################...",
  "................................",
  "................................",
  "................................",
]

const FLOPPY_16 = [
  "................",
  ".#############..",
  ".####---#######.",
  ".####---#######.",
  ".####---#######.",
  ".####---#######.",
  ".##############.",
  ".##############.",
  ".##############.",
  ".###oooooooo###.",
  ".###--------###.",
  ".###oooooooo###.",
  ".###--------###.",
  ".###oooooooo###.",
  ".##############.",
  "................",
]

const COMPUTER_32 = [
  "......####################......",
  ".....#oooooooooooooooooooo#.....",
  ".....#oooooooooooooooooooo#.....",
  ".....#ooo##############ooo#.....",
  ".....#oo#oo#o##o###oooo#oo#.....",
  ".....#oo################oo#.....",
  ".....#oo#oooooooooooooo#oo#.....",
  ".....#oo#oo#########ooo#oo#.....",
  ".....#oo#oo#-------##oo#oo#.....",
  ".....#oo#oo##########oo#oo#.....",
  ".....#oo#oo#ooooooo##oo#oo#.....",
  ".....#oo#oo#ooooooo##oo#oo#.....",
  ".....#oo#oo#ooooooo##oo#oo#.....",
  ".....#oo#oo##########oo#oo#.....",
  ".....#oo#ooo#########oo#oo#.....",
  ".....#oo#oooooooooooooo#oo#.....",
  ".....#ooo##############ooo#.....",
  ".....#oooooooooooooooooooo#.....",
  ".....#oooooooooooooooooooo#.....",
  ".....#oo----oooooooooooooo#.....",
  ".....#ooooooooo########ooo#.....",
  ".....#oo----oooo------oooo#.....",
  ".....#oooooooooooooooooooo#.....",
  ".....#oo----oooooooooooooo#.....",
  ".....#oooooooooooooooooooo#.....",
  ".....######################.....",
  "........################........",
  "........#--------------#........",
  "........#oooooooooooooo#........",
  "........#oooooooooooooo#........",
  "........################........",
  "................................",
]

const COMPUTER_16 = [
  "...##########...",
  "..#oooooooooo#..",
  "..#o########o#..",
  "..#o#o#o#oo#o#..",
  "..#o########o#..",
  "..#o#o###oo#o#..",
  "..#o#o#o##o#o#..",
  "..#o#o####o#o#..",
  "..#o########o#..",
  "..#oooooooooo#..",
  "..#ooooo####o#..",
  "..#oooooooooo#..",
  "..############..",
  "....########....",
  "....#oooooo#....",
  "....########....",
]

const TRASH_32 = [
  "................................",
  "................................",
  "............########............",
  "............#oooooo#............",
  "............#oooooo#............",
  "....########################....",
  "....#oooooooooooooooooooooo#....",
  "....#oooooooooooooooooooooo#....",
  "....########################....",
  ".......#oooooooooooooooo#.......",
  ".......#oooooooooooooooo#.......",
  ".......#oooo#ooo#oo#oooo#.......",
  ".......#oooo#ooo#oo#oooo#.......",
  ".......#oooo#ooo#oo#oooo#.......",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  "........#ooo#ooo#oo#ooo#........",
  ".........#oo#ooo#oo#oo#.........",
  ".........#oo#ooo#oo#oo#.........",
  ".........#oo#ooo#oo#oo#.........",
  ".........#oooooooooooo#.........",
  ".........#oooooooooooo#.........",
  ".........##############.........",
  "................................",
]

const TRASH_16 = [
  "......####......",
  "......#oo#......",
  ".##############.",
  ".#oooooooooooo#.",
  ".##############.",
  "...#oooooooo#...",
  "...#oo#oo#oo#...",
  "...#oo#oo#oo#...",
  "...#oo#oo#oo#...",
  "...#oo#oo#oo#...",
  "....#o#oo#o#....",
  "....#o#oo#o#....",
  "....#o#oo#o#....",
  "....#o#oo#o#....",
  "....#oooooo#....",
  "....########....",
]

const TRASH_FULL_32 = [
  ".................##.............",
  "..............###oo#....###.....",
  "............##oooo######oo#.....",
  "............#oo#####ooooooo#....",
  "..........#####oooooooooo###....",
  "......####ooooooooooo#####......",
  "...###oooooooooo#####-ooo#......",
  "...#ooooooo#####..#ooo-oo#......",
  "....#oo####o#oo#.#ooooo-o#......",
  "....############.#########......",
  ".......##################.......",
  ".......#ooooooooooooooooo#......",
  "......#oooooooo#ooooooooo#......",
  "......#oooo#ooo#ooo#oooooo#.....",
  ".....#ooooo#ooo#ooo#oooooo#.....",
  ".....#ooooo#ooo#ooo#ooooooo#....",
  "....#oooooo#ooo#ooo#ooooooo#....",
  "....#oooooo#ooo#ooo#ooooooo#....",
  "....#oooooo#ooo#ooo#ooooooo#....",
  "....#oooooo#ooo#ooo#ooooooo#....",
  "....#oooooo#ooo#ooo#oooooo#.....",
  ".....#ooooo#ooo#ooo#oooooo#.....",
  ".....#ooooo#ooo#ooo#oooooo#.....",
  ".....#ooooo#ooo#ooo#oooooo#.....",
  ".....#ooooo#ooo#ooo#oooooo#.....",
  "......#oooo#ooo#ooo#ooooo#......",
  "......#oooo#ooo#ooo#ooooo#......",
  ".......#ooo#ooo#ooo#oooo#.......",
  "........#oooooo#ooooooo#........",
  "........#oooooooooooooo#........",
  ".........##############.........",
  "................................",
]

const TRASH_FULL_16 = [
  "............##..",
  ".........###oo#.",
  ".....####oooo##.",
  "...###oooo###...",
  ".##oooo####oo#..",
  ".#oo####.#####..",
  "..###########...",
  "...#ooooooooo#..",
  "..#ooo#oo#ooo#..",
  "..#ooo#oo#oooo#.",
  ".#oooo#oo#oooo#.",
  "..#ooo#oo#ooo#..",
  "..#ooo#oo#ooo#..",
  "...#oo#oo#oo#...",
  "...#oooooooo#...",
  "....########....",
]

const MAIL_32 = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  ".##############################.",
  ".##oooooooooooooooooooooooooo##.",
  ".#o##oooooooooooooooooooooo##o#.",
  ".#ooo#oooooooooooooooooooo#ooo#.",
  ".#oooo#oooooooooooooooooo#oooo#.",
  ".#ooooo##ooooooooooooooo#ooooo#.",
  ".#ooooooo#oooooooooooo##oooooo#.",
  ".#oooooooo#oooooooooo#oooooooo#.",
  ".#ooooooooo#ooo##ooo#ooooooooo#.",
  ".#oooooooooo###rr###oooooooooo#.",
  ".#oooooooo##o#rrrr#o##oooooooo#.",
  ".#ooooooo#ooo#rrrr#ooo#ooooooo#.",
  ".#oooooo#oooo#rrrr#oooo#oooooo#.",
  ".#oooo##oooooo#rr#oooooo##oooo#.",
  ".#ooo#ooooooooo##ooooooooo#ooo#.",
  ".#oo#oooooooooooooooooooooo#oo#.",
  ".###oooooooooooooooooooooooo###.",
  ".#oooooooooooooooooooooooooooo#.",
  ".##############################.",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
]

const MAIL_16 = [
  "................",
  "................",
  "................",
  "################",
  "###oooooooooo###",
  "#oo#oooooooo#oo#",
  "#ooo#oooooo#ooo#",
  "#oooo##oo##oooo#",
  "#oooooorroooooo#",
  "#oooooorroooooo#",
  "#oooooooooooooo#",
  "#oooooooooooooo#",
  "################",
  "................",
  "................",
  "................",
]

const PERSON_CARD_32 = [
  "................................",
  "................................",
  "................................",
  ".............######.............",
  ".............#oooo#.............",
  ".............######.............",
  "..############################..",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oo##########oooooooooooooooo#.",
  ".#oo#oooooooo#oo############oo#.",
  ".#oo#oo####oo#oo##########oooo#.",
  ".#oo#oo####oo#oooooooooooooooo#.",
  ".#oo#oo####oo#oooooooooooooooo#.",
  ".#oo#oo####oo#oo-----------ooo#.",
  ".#oo#oooooooo#oooooooooooooooo#.",
  ".#oo#oo####oo#oo--------oooooo#.",
  ".#oo#o######o#oooooooooooooooo#.",
  ".#oo##########oo----------oooo#.",
  ".#oo##########oooooooooooooooo#.",
  ".#oo##########oo------oooooooo#.",
  ".#oo##########oooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  ".#oooooooooooooooooooooooooooo#.",
  "..############################..",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
]

const PERSON_CARD_16 = [
  "................",
  "................",
  "................",
  "################",
  "#oooooooooooooo#",
  "#o######ooooooo#",
  "#o#o##o#o#####o#",
  "#o#o##o#ooooooo#",
  "#o#oooo#o----oo#",
  "#o######ooooooo#",
  "#o######o-----o#",
  "#o######ooooooo#",
  "#oooooooooooooo#",
  "################",
  "................",
  "................",
]

const ICON_ROWS = {
  folder: { 32: FOLDER_32, 16: FOLDER_16 },
  "folder-open": { 32: FOLDER_OPEN_32, 16: FOLDER_OPEN_16 },
  document: { 32: DOCUMENT_32, 16: DOCUMENT_16 },
  documents: { 32: DOCUMENTS_32, 16: DOCUMENTS_16 },
  application: { 32: APPLICATION_32, 16: APPLICATION_16 },
  "hard-disk": { 32: HARD_DISK_32, 16: HARD_DISK_16 },
  floppy: { 32: FLOPPY_32, 16: FLOPPY_16 },
  computer: { 32: COMPUTER_32, 16: COMPUTER_16 },
  trash: { 32: TRASH_32, 16: TRASH_16 },
  "trash-full": { 32: TRASH_FULL_32, 16: TRASH_FULL_16 },
  mail: { 32: MAIL_32, 16: MAIL_16 },
  "person-card": { 32: PERSON_CARD_32, 16: PERSON_CARD_16 },
} as const satisfies Record<string, Record<IconSize, readonly string[]>>

type SystemIconName = keyof typeof ICON_ROWS

const SYSTEM_ICON_NAMES = Object.keys(ICON_ROWS) as SystemIconName[]

/** Any icon of the set by name, e.g. for data-driven Finder views. */
function SystemIcon({ name, size = 32, palette, ...props }: IconProps & { name: SystemIconName }) {
  return (
    <Bitmap
      data-icon={name}
      rows={ICON_ROWS[name][size]}
      palette={palette ? { ...ICON_PALETTE, ...palette } : ICON_PALETTE}
      {...props}
    />
  )
}

function FolderIcon({ open = false, ...props }: IconProps & { open?: boolean }) {
  return <SystemIcon name={open ? "folder-open" : "folder"} {...props} />
}

function DocumentIcon(props: IconProps) {
  return <SystemIcon name="document" {...props} />
}

/** A stack of documents: several files, a selection, a batch. */
function DocumentsIcon(props: IconProps) {
  return <SystemIcon name="documents" {...props} />
}

/** Generic application: a cog on a raised tile. */
function ApplicationIcon(props: IconProps) {
  return <SystemIcon name="application" {...props} />
}

function HardDiskIcon(props: IconProps) {
  return <SystemIcon name="hard-disk" {...props} />
}

function FloppyIcon(props: IconProps) {
  return <SystemIcon name="floppy" {...props} />
}

/** An original compact computer showing a tiny desktop: menu bar and one window. */
function ComputerIcon(props: IconProps) {
  return <SystemIcon name="computer" {...props} />
}

/** Trash can; `full` bulges, with the lid pushed up by paper. */
function TrashIcon({ full = false, ...props }: IconProps & { full?: boolean }) {
  return <SystemIcon name={full ? "trash-full" : "trash"} {...props} />
}

function MailIcon(props: IconProps) {
  return <SystemIcon name="mail" {...props} />
}

function PersonCardIcon(props: IconProps) {
  return <SystemIcon name="person-card" {...props} />
}

export {
  SystemIcon,
  FolderIcon,
  DocumentIcon,
  DocumentsIcon,
  ApplicationIcon,
  HardDiskIcon,
  FloppyIcon,
  ComputerIcon,
  TrashIcon,
  MailIcon,
  PersonCardIcon,
  SYSTEM_ICON_NAMES,
  type SystemIconName,
  type IconProps,
  type IconSize,
}
