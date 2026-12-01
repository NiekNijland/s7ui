import { ditherPattern, rasterize, rotateRows, type Sprite, type SpriteRows } from "@/lib/screensavers/sprite"
import type { ScreensaverFactory, ScreensaverRng } from "@/lib/screensavers/types"

/*
 * Cable Garden: cables creep in from the edges and grow across the screen
 * like vines, turning, branching and putting out little tags and beads.
 * Each one ends in a plug. When the garden is full it dissolves away in a
 * slow ordered dither and starts again.
 *
 * The canvas is never cleared between frames: every step only adds a few
 * pixels, which keeps it cheap on large screens.
 *
 * Options: { speed?: number; vines?: number }
 */

type CableGardenOptions = {
  /** Growth in art pixels per second, per cable. */
  speed?: number
  /** How many cables grow at once. */
  vines?: number
}

// Plugs point right; the cable comes in at the middle of the left edge.
const PLUGS: SpriteRows[] = [
  [
    "....ooooo....",
    "...o#####o...",
    "..oo#o#o#oooo",
    "ooo##o#o#o...",
    "###o#o#o#o...",
    "ooo##o#o#o...",
    "..oo#o#o#oooo",
    "...o#####o...",
    "....ooooo....",
  ],
  [
    ".....ooooo..",
    "....o#####o.",
    "...o##o#o##o",
    "oooo#######o",
    "###o###o###o",
    "oooo#######o",
    "...o##o#o##o",
    "....o#####o.",
    ".....ooooo..",
  ],
  [
    "...ooooooooo",
    "...o#######o",
    "..oo#o#o#o#o",
    "ooo########o",
    "###o#o#o#o#o",
    "ooo########o",
    "..oo#o#o#o#o",
    "...o#######o",
    "...ooooooooo",
  ],
]

// A ferrite bead across a horizontal cable, and a small cable tag (leaf).
const BEAD: SpriteRows = [".ooo.", "ooooo", "oo#oo", "ooooo", "oo#oo", "ooooo", ".ooo."]
const TAG: SpriteRows = ["oooo.", "o##oo", "oooo."]

// Eight directions, clockwise from east.
const DIRS = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
] as const

type Vine = { x: number; y: number; dir: number; left: number; budget: number; straight: number }

/** Rotations: east, south, west, north (quarter turns clockwise). */
function rotations(rows: SpriteRows): Sprite[] {
  return [
    rasterize(rows),
    rasterize(rotateRows(rows, 1)),
    rasterize(rotateRows(rows, 2)),
    rasterize(rotateRows(rows, 3)),
  ]
}

const createCableGarden: ScreensaverFactory<CableGardenOptions> = (options = {}) => {
  let ctx: CanvasRenderingContext2D | null = null
  let width = 0
  let height = 0
  let rng: ScreensaverRng = Math.random
  let plugs: Sprite[][] = []
  let beads: Sprite[] = []
  let tags: Sprite[] = []
  let vines: Vine[] = []
  let grown = 0
  let fade = -1
  let pause = 0
  const speed = options.speed ?? 42
  const maxVines = options.vines ?? 5

  const clear = () => {
    if (!ctx) return
    ctx.fillStyle = "#000"
    ctx.fillRect(0, 0, width, height)
    vines = []
    grown = 0
  }

  const sprout = () => {
    const side = Math.floor(rng() * 4)
    const along = (n: number) => 12 + Math.floor(rng() * Math.max(1, n - 24))
    const vine: Vine =
      side === 0
        ? { x: 0, y: along(height), dir: 0, left: 0, budget: 0, straight: 0 }
        : side === 1
          ? { x: along(width), y: 0, dir: 2, left: 0, budget: 0, straight: 0 }
          : side === 2
            ? { x: width - 1, y: along(height), dir: 4, left: 0, budget: 0, straight: 0 }
            : { x: along(width), y: height - 1, dir: 6, left: 0, budget: 0, straight: 0 }
    vine.left = 120 + Math.floor(rng() * Math.max(80, (width + height) * 0.6))
    vine.straight = 10 + Math.floor(rng() * 20)
    vines.push(vine)
  }

  // One pixel of cable: a 3px white band with a black core.
  const stamp = (x: number, y: number, px: number, py: number) => {
    if (!ctx) return
    ctx.fillStyle = "#fff"
    ctx.fillRect(x - 1, y - 1, 3, 3)
    ctx.fillStyle = "#000"
    ctx.fillRect(x, y, 1, 1)
    ctx.fillRect(px, py, 1, 1)
  }

  const cardinal = (dir: number) => {
    // East, south, west, north; diagonals pick the nearer horizontal.
    if (dir === 0 || dir === 1 || dir === 7) return 0
    if (dir === 2) return 1
    if (dir === 6) return 3
    return 2
  }

  const finish = (vine: Vine) => {
    if (!ctx) return
    const facing = cardinal(vine.dir)
    const sprite = plugs[Math.floor(rng() * plugs.length)][facing]
    const half = Math.floor(sprite.height / 2)
    const halfW = Math.floor(sprite.width / 2)
    const x = facing === 0 ? vine.x : facing === 2 ? vine.x - sprite.width + 1 : vine.x - halfW
    const y = facing === 1 ? vine.y : facing === 3 ? vine.y - sprite.height + 1 : vine.y - half
    ctx.drawImage(sprite.image, Math.round(x), Math.round(y))
  }

  const decorate = (vine: Vine) => {
    if (!ctx) return
    const vertical = DIRS[vine.dir][0] === 0
    const roll = rng()
    if (roll < 0.4) {
      const bead = beads[vertical ? 1 : 0]
      ctx.drawImage(bead.image, vine.x - Math.floor(bead.width / 2), vine.y - Math.floor(bead.height / 2))
    } else {
      // A tag on one side of the cable.
      const side = rng() < 0.5 ? 1 : -1
      const facing = vertical ? (side > 0 ? 0 : 2) : side > 0 ? 1 : 3
      const tag = tags[facing]
      const x = facing === 0 ? vine.x + 2 : facing === 2 ? vine.x - tag.width - 1 : vine.x - 1
      const y = facing === 1 ? vine.y + 2 : facing === 3 ? vine.y - tag.height - 1 : vine.y - 1
      ctx.drawImage(tag.image, x, y)
    }
  }

  const step = (vine: Vine) => {
    const margin = 14
    const [dx, dy] = DIRS[vine.dir]
    const nx = vine.x + dx
    const ny = vine.y + dy
    // Steer back in before reaching an edge (only once fully inside).
    const inside = vine.x > margin && vine.x < width - margin && vine.y > margin && vine.y < height - margin
    const leaving = nx < margin || nx > width - margin || ny < margin || ny > height - margin
    vine.straight -= 1
    if ((inside && leaving) || (vine.straight <= 0 && rng() < 0.08)) {
      const turn = leaving ? 2 : rng() < 0.5 ? 1 : -1
      vine.dir = (vine.dir + (rng() < 0.5 ? turn : -turn) + 8) % 8
      vine.straight = 6 + Math.floor(rng() * 26)
      return
    }
    if (nx < 0 || ny < 0 || nx >= width || ny >= height) {
      vine.left = 0
      return
    }
    stamp(nx, ny, vine.x, vine.y)
    vine.x = nx
    vine.y = ny
    vine.left -= 1
    grown += 1
    const diagonal = vine.dir % 2 === 1
    // Plugs sit on straight runs: bend a diagonal end square first.
    if (vine.left === 0 && diagonal && inside) {
      vine.dir = (vine.dir + (rng() < 0.5 ? 1 : 7)) % 8
      vine.left = 6
      vine.straight = 6
    }
    if (inside && !diagonal && rng() < 0.014) decorate(vine)
    if (inside && vines.length < maxVines + 2 && rng() < 0.004) {
      vines.push({
        x: vine.x,
        y: vine.y,
        dir: (vine.dir + (rng() < 0.5 ? 2 : 6)) % 8,
        left: 40 + Math.floor(rng() * 120),
        budget: 0,
        straight: 8 + Math.floor(rng() * 12),
      })
    }
  }

  return {
    title: "Cable Garden",
    setup(context, w, h, random) {
      ctx = context
      width = w
      height = h
      rng = random
      plugs = PLUGS.map(rotations)
      beads = [rasterize(BEAD), rasterize(rotateRows(BEAD, 1))]
      tags = rotations(TAG)
      fade = -1
      pause = 0
      clear()
      for (let i = 0; i < Math.min(2, maxVines); i += 1) sprout()
    },
    frame(dt) {
      if (!ctx) return
      if (pause > 0) {
        pause -= dt
        return
      }
      if (fade >= 0) {
        // 16 dither levels over ~3 s: a slow fade to black, never a flash.
        const before = Math.floor(fade)
        fade += dt * 5.5
        const after = Math.min(16, Math.floor(fade))
        for (let level = before + 1; level <= after; level += 1) {
          const pattern = ditherPattern(ctx, level)
          if (pattern) {
            ctx.fillStyle = pattern
            ctx.fillRect(0, 0, width, height)
          }
        }
        if (fade >= 16) {
          fade = -1
          clear()
          pause = 0.8
        }
        return
      }

      for (const vine of vines) {
        vine.budget += speed * dt
        while (vine.budget >= 1 && vine.left > 0) {
          vine.budget -= 1
          step(vine)
        }
        if (vine.left <= 0) finish(vine)
      }
      vines = vines.filter((vine) => vine.left > 0)
      if (vines.length < maxVines && rng() < dt * 0.8) sprout()
      // Full: about a fifth of the screen is cable.
      if (grown * 3 > width * height * 0.2) fade = 0
    },
    dispose() {
      ctx = null
      vines = []
      plugs = []
    },
  }
}

export default createCableGarden
export { PLUGS as CABLE_GARDEN_PLUGS, type CableGardenOptions }
