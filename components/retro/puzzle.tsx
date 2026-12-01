"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * The Puzzle desk accessory: a sliding puzzle (4×4 by default) with
 * numbered tiles, or your own picture through `renderTile`.
 *
 * - Shuffled with ~200 random legal moves from the solved board, so it is
 *   always solvable. The first shuffle is seeded so server and client
 *   render the same board; "Shuffle" uses fresh randomness.
 * - Click a tile in the gap's row or column to slide it (and the tiles
 *   between) into the gap. Tiles that cannot move are aria-disabled.
 * - The board is one Tab stop (roving tabindex): the tile moved last, or
 *   the first tile next to the gap. Arrow keys slide the tile next to the
 *   gap in that direction, and focus follows it.
 * - Changing `size`, `seed` or `shuffleMoves` starts a new game.
 * - Tiles slide only without prefers-reduced-motion.
 */

type PuzzleLabels = {
  /** Board name for screen readers. */
  board: string
  /** Accessible name of a tile. */
  tile: (tile: number, row: number, column: number) => string
  moves: (moves: number) => string
  solved: (moves: number) => string
  shuffle: string
}

const DEFAULT_LABELS: PuzzleLabels = {
  board: "Puzzle",
  tile: (tile, row, column) => `${tile}, row ${row}, column ${column}`,
  moves: (moves) => `Moves: ${moves}`,
  solved: (moves) => `Solved in ${moves} ${moves === 1 ? "move" : "moves"}`,
  shuffle: "Shuffle",
}

type PuzzleTileInfo = {
  tile: number
  /** Where the tile belongs on the solved board (0-based). */
  row: number
  column: number
  size: number
}

type PuzzleProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Tiles per side. */
  size?: number
  /** Random moves used to shuffle. */
  shuffleMoves?: number
  /** Seed of the first shuffle. */
  seed?: number
  /** Draw a tile yourself, e.g. a slice of a picture. */
  renderTile?: (info: PuzzleTileInfo) => React.ReactNode
  /** Hide the Shuffle button. */
  hideShuffle?: boolean
  onSolve?: (moves: number) => void
  labels?: Partial<PuzzleLabels>
}

const TILE = 44

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function solvedBoard(size: number) {
  return Array.from({ length: size * size }, (_, index) => (index + 1) % (size * size))
}

function isSolved(tiles: readonly number[]) {
  return tiles.every((tile, index) => tile === (index + 1) % tiles.length)
}

function neighbours(index: number, size: number) {
  const row = Math.floor(index / size)
  const column = index % size
  const result: number[] = []
  if (row > 0) result.push(index - size)
  if (row < size - 1) result.push(index + size)
  if (column > 0) result.push(index - 1)
  if (column < size - 1) result.push(index + 1)
  return result
}

function shuffle(size: number, moves: number, random: () => number) {
  const tiles = solvedBoard(size)
  let gap = tiles.length - 1
  let previous = -1
  for (let count = 0; count < moves || isSolved(tiles); count += 1) {
    const options = neighbours(gap, size).filter((index) => index !== previous)
    const next = options[Math.floor(random() * options.length)]
    tiles[gap] = tiles[next]
    tiles[next] = 0
    previous = gap
    gap = next
  }
  return tiles
}

/** Slide the tile at `index` (and those between) into the gap, if in line. */
function slide(tiles: readonly number[], index: number, size: number) {
  let gap = tiles.indexOf(0)
  const sameRow = Math.floor(gap / size) === Math.floor(index / size)
  const sameColumn = gap % size === index % size
  if (index === gap || (!sameRow && !sameColumn)) return null
  const stride = sameRow ? 1 : size
  const direction = index > gap ? stride : -stride
  const next = [...tiles]
  while (gap !== index) {
    next[gap] = next[gap + direction]
    next[gap + direction] = 0
    gap += direction
  }
  return next
}

const ARROW_OFFSET: Record<string, (size: number) => number> = {
  // The tile on the far side of the gap moves towards it.
  ArrowUp: (size) => size,
  ArrowDown: (size) => -size,
  ArrowLeft: () => 1,
  ArrowRight: () => -1,
}

function newGame(size: number, shuffleMoves: number, random: () => number) {
  return { tiles: shuffle(size, shuffleMoves, random), moves: 0, lastMoved: null as number | null }
}

function inLine(index: number, gap: number, size: number) {
  return index !== gap && (Math.floor(index / size) === Math.floor(gap / size) || index % size === gap % size)
}

function Puzzle({
  size = 4,
  shuffleMoves = 200,
  seed = 7,
  renderTile,
  hideShuffle = false,
  onSolve,
  labels: labelsProp,
  className,
  onKeyDown,
  ...props
}: PuzzleProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [state, setState] = React.useState(() => newGame(size, shuffleMoves, mulberry32(seed)))
  // A new board when the game's props change (adjusting state during render).
  const [game, setGame] = React.useState({ size, seed, shuffleMoves })
  if (game.size !== size || game.seed !== seed || game.shuffleMoves !== shuffleMoves) {
    setGame({ size, seed, shuffleMoves })
    setState(newGame(size, shuffleMoves, mulberry32(seed)))
  }
  const buttons = React.useRef(new Map<number, HTMLButtonElement>())
  const { tiles, moves } = state
  const solved = moves > 0 && isSolved(tiles)
  const gap = tiles.indexOf(0)
  // One Tab stop: the tile moved last, else the first tile next to the gap.
  const tabStop =
    state.lastMoved !== null && tiles.includes(state.lastMoved)
      ? state.lastMoved
      : tiles[Math.min(...neighbours(gap, size))]

  const move = (index: number) => {
    if (solved) return false
    const next = slide(tiles, index, size)
    if (!next) return false
    const count = moves + 1
    setState({ tiles: next, moves: count, lastMoved: tiles[index] })
    if (isSolved(next)) onSolve?.(count)
    return true
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    const offset = ARROW_OFFSET[event.key]
    if (event.defaultPrevented || !offset) return
    event.preventDefault()
    const source = gap + offset(size)
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight"
    if (source < 0 || source >= tiles.length) return
    if (horizontal && Math.floor(source / size) !== Math.floor(gap / size)) return
    const tile = tiles[source]
    if (move(source)) buttons.current.get(tile)?.focus()
  }

  const reshuffle = () => setState(newGame(size, shuffleMoves, Math.random))

  const order = Array.from({ length: size * size - 1 }, (_, index) => index + 1)

  return (
    <div
      data-slot="puzzle"
      className={cn("inline-flex flex-col items-center gap-3 font-chrome type-chrome text-ink", className)}
      {...props}
    >
      <div
        role="group"
        aria-label={labels.board}
        onKeyDown={handleKeyDown}
        className="relative border border-ink s7-checker"
        style={{ width: size * TILE + 2, height: size * TILE + 2 }}
      >
        {order.map((tile) => {
          const index = tiles.indexOf(tile)
          const row = Math.floor(index / size)
          const column = index % size
          const home = { row: Math.floor((tile - 1) / size), column: (tile - 1) % size }
          const movable = !solved && inLine(index, gap, size)
          return (
            <button
              key={tile}
              ref={(element) => {
                if (element) buttons.current.set(tile, element)
                else buttons.current.delete(tile)
              }}
              type="button"
              tabIndex={tile === tabStop ? 0 : -1}
              aria-label={labels.tile(tile, row + 1, column + 1)}
              aria-disabled={movable ? undefined : true}
              onClick={() => move(index)}
              className={cn(
                "absolute top-0 left-0 grid cursor-default place-items-center overflow-hidden border border-ink bg-paper p-0 font-chrome type-chrome-2x text-ink",
                "transition-transform duration-100 ease-linear motion-reduce:transition-none",
                "focus-visible:z-10 focus-visible:outline-offset-[-4px]",
                movable && "active:bg-ink active:text-paper",
              )}
              style={{
                width: TILE,
                height: TILE,
                transform: `translate(${column * TILE}px, ${row * TILE}px)`,
              }}
            >
              {renderTile ? renderTile({ tile, ...home, size }) : tile}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-3">
        <span>{labels.moves(moves)}</span>
        {!hideShuffle && (
          <Button type="button" size="sm" onClick={reshuffle}>
            {labels.shuffle}
          </Button>
        )}
      </div>
      {/* The live region stays mounted; it only takes room once the puzzle is solved. */}
      <p aria-live="polite" className={cn("m-0", !solved && "sr-only")}>
        {solved ? labels.solved(moves) : ""}
      </p>
    </div>
  )
}

export { Puzzle, type PuzzleProps, type PuzzleLabels, type PuzzleTileInfo }
