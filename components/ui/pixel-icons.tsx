import type { ComponentType } from "react"

import { Bitmap, rotate, type BitmapProps } from "@/components/ui/bitmap"

/*
 * Small action and status icons for buttons, menus, fields and badges, drawn
 * at 1× on the pixel grid in one ink colour ("#" is currentColor), so they
 * invert with a pressed button and stay crisp next to the bitmap fonts.
 * Original drawings: mostly 1px lines, 2px where a stroke must carry weight
 * (plus, minus, arrow shafts), no shading.
 *
 * Two sizes:
 *   inline  up to 10px tall (most 10–12 wide), in front of a button or menu
 *           label: it sits on whole pixels in a 16px line and an 18–20px button.
 *   status  8px tall (8×8), for an 18px badge or a status cell.
 *
 * Every drawing is padded to an even width and height with transparent
 * pixels (`even`), so centring it in an even box lands on whole pixels.
 * Never scale them: draw a new size instead.
 */

type IconProps = Omit<BitmapProps, "rows">

/**
 * Pads a drawing to an even width and height with transparent pixels, so
 * centring it in an even box (a button, a badge, a line) lands on whole pixels.
 */
function even(rows: readonly string[]): string[] {
  const width = Math.max(...rows.map((row) => row.length))
  const w = width + (width % 2)
  const out = rows.map((row) => row.padEnd(w, "."))
  return out.length % 2 ? [...out, ".".repeat(w)] : out
}

function icon(rows: readonly string[]) {
  const drawn = even(rows)
  return function PixelIcon(props: IconProps) {
    return <Bitmap rows={drawn} {...props} />
  }
}

/** Flips a drawing left to right. */
const mirror = (rows: readonly string[]) => rows.map((row) => [...row].reverse().join(""))

/* Inline: edit and clipboard. */

const TrashIcon = icon([
  "....###....",
  "###########",
  ".#.......#.",
  ".#.#.#.#.#.",
  ".#.#.#.#.#.",
  ".#.#.#.#.#.",
  ".#.#.#.#.#.",
  ".#.#.#.#.#.",
  ".#.......#.",
  ".#########.",
])

const CopyIcon = icon([
  "#######....",
  "#.....#....",
  "#.....#....",
  "#...#######",
  "#...#.....#",
  "#...#.....#",
  "#####.....#",
  "....#.....#",
  "....#.....#",
  "....#######",
])

const ScissorsIcon = icon([
  "..#.....#..",
  "...#...#...",
  "....#.#....",
  ".....#.....",
  "....#.#....",
  "...#...#...",
  ".##.....##.",
  "#..#...#..#",
  "#..#...#..#",
  ".##.....##.",
])

/** Pencil: edit. */
const EditIcon = icon([
  ".......#..",
  "......#.#.",
  ".....#...#",
  "....#...#.",
  "...#...#..",
  "..#...#...",
  ".##..#....",
  "#.#.#.....",
  "#..#......",
  "###.......",
])

const UNDO = [
  "...#......",
  "..#.......",
  ".#######..",
  "..#.....#.",
  "...#.....#",
  ".........#",
  ".........#",
  "........#.",
  ".....###..",
  "..........",
]

const UndoIcon = icon(UNDO)
const RedoIcon = icon(mirror(UNDO))

const PlusIcon = icon([
  "....##....",
  "....##....",
  "....##....",
  "....##....",
  "##########",
  "##########",
  "....##....",
  "....##....",
  "....##....",
  "....##....",
])

const MinusIcon = icon([
  "..........",
  "..........",
  "..........",
  "..........",
  "##########",
  "##########",
  "..........",
  "..........",
  "..........",
  "..........",
])

/** A thin X: close a panel or clear a field. */
const CloseIcon = icon([
  "#........#",
  ".#......#.",
  "..#....#..",
  "...#..#...",
  "....##....",
  "....##....",
  "...#..#...",
  "..#....#..",
  ".#......#.",
  "#........#",
])

const ListPlusIcon = icon([
  "#######....",
  "...........",
  "#######....",
  "...........",
  "#####...#..",
  "........#..",
  "......#####",
  "........#..",
  "........#..",
  "...........",
])

/* Inline: files and transfer. */

const FileIcon = icon([
  "#####...",
  "#...##..",
  "#...#.#.",
  "#...####",
  "#......#",
  "#.####.#",
  "#......#",
  "#.####.#",
  "#......#",
  "########",
])

const FolderIcon = icon([
  ".####.....",
  "#....#####",
  "#........#",
  "#........#",
  "#........#",
  "#........#",
  "#........#",
  "#........#",
  "#........#",
  "##########",
])

/** Floppy disk: save. */
const SaveIcon = icon([
  "#########.",
  "#.#....#.#",
  "#.#....#.#",
  "#.######.#",
  "#........#",
  "#.######.#",
  "#.#....#.#",
  "#.#....#.#",
  "#.#....#.#",
  "##########",
])

const DownloadIcon = icon([
  "....##....",
  "....##....",
  "....##....",
  ".#..##..#.",
  "..#.##.#..",
  "...####...",
  "....##....",
  "#........#",
  "#........#",
  "##########",
])

const UploadIcon = icon([
  "....##....",
  "...####...",
  "..#.##.#..",
  ".#..##..#.",
  "....##....",
  "....##....",
  "....##....",
  "#........#",
  "#........#",
  "##########",
])

const PrinterIcon = icon([
  "..######..",
  "..#....#..",
  "..#....#..",
  "##########",
  "#........#",
  "#......#.#",
  "#.######.#",
  "###....###",
  "..#....#..",
  "..######..",
])

/** Paper plane: send. */
const SendIcon = icon([
  "##.........",
  ".###.......",
  ".######....",
  "..#######..",
  "..#########",
  "..#....##..",
  ".#..###....",
  ".###.......",
  "##.........",
  "...........",
])

const MailIcon = icon([
  "............",
  "############",
  "##........##",
  "#.#......#.#",
  "#..#....#..#",
  "#...#..#...#",
  "#....##....#",
  "#..........#",
  "############",
  "............",
])

/** Two links of a chain. */
const LinkIcon = icon([
  "............",
  "............",
  ".####..####.",
  "#..........#",
  "#..######..#",
  "#..........#",
  ".####..####.",
  "............",
  "............",
  "............",
])

/* Inline: navigation. */

const ARROW_UP = [
  "....##....",
  "...####...",
  "..#.##.#..",
  ".#..##..#.",
  "#...##...#",
  "....##....",
  "....##....",
  "....##....",
  "....##....",
  "....##....",
]

const ArrowUpIcon = icon(ARROW_UP)
const ArrowRightIcon = icon(rotate(ARROW_UP, 1))
const ArrowDownIcon = icon(rotate(ARROW_UP, 2))
const ArrowLeftIcon = icon(rotate(ARROW_UP, 3))

const CHEVRON_LEFT = ["...##.", "..##..", ".##...", "##....", ".##...", "..##..", "...##."]

const ChevronLeftIcon = icon(CHEVRON_LEFT)
const ChevronRightIcon = icon(mirror(CHEVRON_LEFT))

/** Circular arrow, clockwise: refresh or reload. */
const RefreshIcon = icon([
  "..####..#.",
  ".#....#.#.",
  "#......##.",
  "#....####.",
  "#.........",
  "#........#",
  "#........#",
  ".#......#.",
  "..######..",
])

const HomeIcon = icon([
  "....##....",
  "...#..#...",
  "..#....#..",
  ".#......#.",
  "##......##",
  ".#......#.",
  ".#.####.#.",
  ".#.#..#.#.",
  ".#.#..#.#.",
  ".########.",
])

const MenuIcon = icon([
  "..........",
  "##########",
  "..........",
  "..........",
  "##########",
  "..........",
  "..........",
  "##########",
  "..........",
  "..........",
])

const SearchIcon = icon([
  "..####....",
  ".#....#...",
  "#......#..",
  "#......#..",
  "#......#..",
  "#......#..",
  ".#....#...",
  "..####.##.",
  ".......###",
  "........##",
])

/** Funnel: filter a list. */
const FilterIcon = icon([
  "##########",
  "#........#",
  ".#......#.",
  "..#....#..",
  "...#..#...",
  "...#..#...",
  "...#..#...",
  "...#..#...",
  "...#..#...",
  "...####...",
])

/** Gear: settings. */
const SettingsIcon = icon([
  "....##....",
  ".##.##.##.",
  ".########.",
  "..##..##..",
  "###....###",
  "###....###",
  "..##..##..",
  ".########.",
  ".##.##.##.",
  "....##....",
])

const EyeIcon = icon([
  "............",
  "....####....",
  "..##....##..",
  ".#...##...#.",
  "#...####...#",
  "#...####...#",
  ".#...##...#.",
  "..##....##..",
  "....####....",
  "............",
])

/* Inline: people, places, time and marks. */

const UserIcon = icon([
  "...####...",
  "..#....#..",
  "..#....#..",
  "..#....#..",
  "...####...",
  "..........",
  "..######..",
  ".#......#.",
  "#........#",
  "##########",
])

/** Office building. */
const BuildingIcon = icon([
  ".#########.",
  ".#.......#.",
  ".#.#.#.#.#.",
  ".#.......#.",
  ".#.#.#.#.#.",
  ".#.......#.",
  ".#..###..#.",
  ".#..#.#..#.",
  ".#..#.#..#.",
  "###########",
])

const CalendarIcon = icon([
  "..#.....#..",
  "###########",
  "###########",
  "#.........#",
  "#.#.#.#.#.#",
  "#.........#",
  "#.#.#.#.#.#",
  "#.........#",
  "#.#.#.#...#",
  "###########",
])

/** Calendar with a tick: a day that is done. */
const CalendarCheckIcon = icon([
  "..#.....#..",
  "###########",
  "###########",
  "#.........#",
  "#.......#.#",
  "#......#..#",
  "#.#...#...#",
  "#..#.#....#",
  "#...#.....#",
  "###########",
])

const BellIcon = icon([
  "....##....",
  "..##..##..",
  ".#......#.",
  ".#......#.",
  ".#......#.",
  ".#......#.",
  "#........#",
  "##########",
  "....##....",
  "..........",
])

const LockIcon = icon([
  "..####..",
  ".#....#.",
  ".#....#.",
  ".#....#.",
  "########",
  "#......#",
  "#..##..#",
  "#..##..#",
  "#......#",
  "########",
])

const UnlockIcon = icon([
  ".....####.",
  "....#....#",
  "....#....#",
  "....#.....",
  "########..",
  "#......#..",
  "#..##..#..",
  "#..##..#..",
  "#......#..",
  "########..",
])

/** Price tag. */
const TagIcon = icon([
  "#####.....",
  "#....#....",
  "#.##..#...",
  "#.##...#..",
  "#.......#.",
  ".#.......#",
  "..#.....#.",
  "...#...#..",
  "....#.#...",
  ".....#....",
])

const StarIcon = icon([
  ".....#.....",
  "....#.#....",
  "....#.#....",
  "####...####",
  ".#.......#.",
  "..#.....#..",
  "...#...#...",
  "..#..#..#..",
  ".#.##.##.#.",
  ".##.....##.",
])

const HeartIcon = icon([
  ".##....##.",
  "#..#..#..#",
  "#...##...#",
  "#........#",
  "#........#",
  ".#......#.",
  "..#....#..",
  "...#..#...",
  "....##....",
  "..........",
])

const InfoIcon = icon([
  "..######..",
  ".#......#.",
  "#...##...#",
  "#........#",
  "#...##...#",
  "#...##...#",
  "#...##...#",
  "#...##...#",
  ".#......#.",
  "..######..",
])

const QuestionIcon = icon([
  "..######..",
  ".#......#.",
  "#...##...#",
  "#..#..#..#",
  "#.....#..#",
  "#....#...#",
  "#........#",
  "#....#...#",
  ".#......#.",
  "..######..",
])

/** Triangle with an exclamation mark: a warning before a risky step. */
const WarningIcon = icon([
  ".....#.....",
  "....#.#....",
  "....#.#....",
  "...#...#...",
  "...#.#.#...",
  "..#..#..#..",
  "..#..#..#..",
  ".#.......#.",
  ".#...#...#.",
  "###########",
])

const EuroIcon = icon([
  "...#####.",
  "..#.....#",
  ".#.......",
  "#####....",
  ".#.......",
  "#####....",
  ".#.......",
  "..#.....#",
  "...#####.",
])

/** Signal waves: a live feed or broadcast. */
const SignalIcon = icon([
  "#####.....",
  ".....##...",
  "###....#..",
  "...##...#.",
  ".....#..#.",
  "#.....#..#",
  ".##....#.#",
  "...#...#.#",
  "##..#..#.#",
  "##..#..#.#",
])

/* Status: 8px tall, for an 18px badge. */

// prettier-ignore
const CheckIcon = icon([
  ".......#",
  "......##",
  ".....##.",
  "#...##..",
  "##.##...",
  ".###....",
  "..#.....",
  "........",
])

// prettier-ignore
const CrossIcon = icon([
  "##....##",
  ".##..##.",
  "..####..",
  "...##...",
  "..####..",
  ".##..##.",
  "##....##",
  "........",
])

const BangIcon = icon(["##", "##", "##", "##", "##", "..", "##", "##"])

// prettier-ignore
const ClockIcon = icon([
  "..####..",
  ".#....#.",
  "#..#...#",
  "#..#...#",
  "#..###.#",
  "#......#",
  ".#....#.",
  "..####..",
])

/** Every icon by name, e.g. for a gallery or an icon picker. */
const icons = {
  ArrowDown: ArrowDownIcon,
  ArrowLeft: ArrowLeftIcon,
  ArrowRight: ArrowRightIcon,
  ArrowUp: ArrowUpIcon,
  Bang: BangIcon,
  Bell: BellIcon,
  Building: BuildingIcon,
  Calendar: CalendarIcon,
  CalendarCheck: CalendarCheckIcon,
  Check: CheckIcon,
  ChevronLeft: ChevronLeftIcon,
  ChevronRight: ChevronRightIcon,
  Clock: ClockIcon,
  Close: CloseIcon,
  Copy: CopyIcon,
  Cross: CrossIcon,
  Download: DownloadIcon,
  Edit: EditIcon,
  Euro: EuroIcon,
  Eye: EyeIcon,
  File: FileIcon,
  Filter: FilterIcon,
  Folder: FolderIcon,
  Heart: HeartIcon,
  Home: HomeIcon,
  Info: InfoIcon,
  Link: LinkIcon,
  ListPlus: ListPlusIcon,
  Lock: LockIcon,
  Mail: MailIcon,
  Menu: MenuIcon,
  Minus: MinusIcon,
  Plus: PlusIcon,
  Printer: PrinterIcon,
  Question: QuestionIcon,
  Redo: RedoIcon,
  Refresh: RefreshIcon,
  Save: SaveIcon,
  Scissors: ScissorsIcon,
  Search: SearchIcon,
  Send: SendIcon,
  Settings: SettingsIcon,
  Signal: SignalIcon,
  Star: StarIcon,
  Tag: TagIcon,
  Trash: TrashIcon,
  Undo: UndoIcon,
  Unlock: UnlockIcon,
  Upload: UploadIcon,
  User: UserIcon,
  Warning: WarningIcon,
} satisfies Record<string, ComponentType<IconProps>>

type IconName = keyof typeof icons

export {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BangIcon,
  BellIcon,
  BuildingIcon,
  CalendarCheckIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseIcon,
  CopyIcon,
  CrossIcon,
  DownloadIcon,
  EditIcon,
  EuroIcon,
  EyeIcon,
  FileIcon,
  FilterIcon,
  FolderIcon,
  HeartIcon,
  HomeIcon,
  InfoIcon,
  LinkIcon,
  ListPlusIcon,
  LockIcon,
  MailIcon,
  MenuIcon,
  MinusIcon,
  PlusIcon,
  PrinterIcon,
  QuestionIcon,
  RedoIcon,
  RefreshIcon,
  SaveIcon,
  ScissorsIcon,
  SearchIcon,
  SendIcon,
  SettingsIcon,
  SignalIcon,
  StarIcon,
  TagIcon,
  TrashIcon,
  UndoIcon,
  UnlockIcon,
  UploadIcon,
  UserIcon,
  WarningIcon,
  even,
  icons,
  type IconName,
  type IconProps,
}
