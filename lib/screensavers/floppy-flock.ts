import { blankRows, mirrorRows, pasteRows, rasterize, type Sprite } from "@/lib/screensavers/sprite"
import type { ScreensaverFactory, ScreensaverRng } from "@/lib/screensavers/types"

/*
 * Floppy Flock: 3.5" disks flock across the night like birds. Their metal
 * shutters have come loose and flap like wings. Classic boids: each disk
 * steers away from close neighbours, matches their heading and drifts
 * toward the middle of the flock, with soft walls at the screen edges.
 *
 * Options: { count?: number; speed?: number }
 */

type FloppyFlockOptions = {
  /** Number of disks; defaults to one per ~9,000 art pixels (6–22). */
  count?: number
  /** Cruising speed in art pixels per second. */
  speed?: number
}

// The disk, seen from the front: shutter channel with the bare media
// showing through, and a label with two lines of writing.
const BODY = [
  ".oooooooooooo...",
  "o###o######o#o..",
  "o###o#o#o##o##o.",
  "o###o##o#o#o###o",
  "o###o#o#o##o###o",
  "o###oooooooo###o",
  "o##############o",
  "o#oooooooooooo#o",
  "o#o##########o#o",
  "o#o#oooooooo#o#o",
  "o#o##########o#o",
  "o#o#oooooo###o#o",
  "o#o##########o#o",
  "o#oooooooooooo#o",
  "o##############o",
  ".oooooooooooooo.",
]

// Left wing (one half of the shutter, with its window) in three poses;
// the last column overlaps the disk's top-left corner.
const WING_UP = ["ooo.....", "oooo....", ".o#oo...", "..o#oo..", "...oooo.", "....oooo", ".....ooo"]
const WING_LEVEL = [".ooooooo", "oo##oooo", "oo##oooo", ".ooooooo"]
const WING_DOWN = [...WING_UP].reverse()

const WIDTH = 30
const HEIGHT = 22

function compose(wing: readonly string[], wingY: number) {
  let rows = blankRows(WIDTH, HEIGHT)
  rows = pasteRows(rows, BODY, 7, 6)
  rows = pasteRows(rows, wing, 0, wingY)
  rows = pasteRows(rows, mirrorRows(wing), 22, wingY)
  return rows
}

// Up, level, down, level: one wing beat.
const FRAMES = [compose(WING_UP, 0), compose(WING_LEVEL, 6), compose(WING_DOWN, 6), compose(WING_LEVEL, 6)]

type Disk = { x: number; y: number; vx: number; vy: number; phase: number; beat: number }

const createFloppyFlock: ScreensaverFactory<FloppyFlockOptions> = (options = {}) => {
  let ctx: CanvasRenderingContext2D | null = null
  let width = 0
  let height = 0
  let disks: Disk[] = []
  let right: Sprite[] = []
  let left: Sprite[] = []
  let rng: ScreensaverRng = Math.random
  const speed = options.speed ?? 34

  return {
    title: "Floppy Flock",
    setup(context, w, h, random) {
      ctx = context
      width = w
      height = h
      rng = random
      right = FRAMES.map((rows) => rasterize(rows))
      left = FRAMES.map((rows) => rasterize(mirrorRows(rows)))
      const count = options.count ?? Math.max(6, Math.min(22, Math.round((w * h) / 9000)))
      const cx = w * (0.3 + rng() * 0.4)
      const cy = h * (0.3 + rng() * 0.4)
      disks = Array.from({ length: count }, () => {
        const angle = rng() * Math.PI * 2
        return {
          x: cx + (rng() - 0.5) * w * 0.4,
          y: cy + (rng() - 0.5) * h * 0.4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.5,
          phase: rng() * FRAMES.length,
          beat: 5 + rng() * 2.5,
        }
      })
      context.fillStyle = "#000"
      context.fillRect(0, 0, w, h)
    },
    frame(dt) {
      if (!ctx) return
      const view = 70
      const near = 26
      const margin = 40
      for (const disk of disks) {
        let ax = 0
        let ay = 0
        let mx = 0
        let my = 0
        let px = 0
        let py = 0
        let neighbours = 0
        for (const other of disks) {
          if (other === disk) continue
          const dx = other.x - disk.x
          const dy = other.y - disk.y
          const dist = Math.hypot(dx, dy)
          if (dist > view) continue
          neighbours += 1
          mx += other.vx
          my += other.vy
          px += other.x
          py += other.y
          if (dist < near && dist > 0) {
            ax -= (dx / dist) * (near - dist) * 3.2
            ay -= (dy / dist) * (near - dist) * 3.2
          }
        }
        if (neighbours) {
          ax += (mx / neighbours - disk.vx) * 0.9
          ay += (my / neighbours - disk.vy) * 0.9
          ax += (px / neighbours - disk.x) * 0.35
          ay += (py / neighbours - disk.y) * 0.35
        }
        // Soft walls (the sprite is 30×22, so keep its whole body inside).
        if (disk.x < margin) ax += (margin - disk.x) * 2.4
        if (disk.x > width - WIDTH - margin) ax -= (disk.x - (width - WIDTH - margin)) * 2.4
        if (disk.y < margin) ay += (margin - disk.y) * 2.4
        if (disk.y > height - HEIGHT - margin) ay -= (disk.y - (height - HEIGHT - margin)) * 2.4
        // A little wandering keeps the flock from settling.
        ax += (rng() - 0.5) * 40
        ay += (rng() - 0.5) * 30

        disk.vx += ax * dt
        disk.vy += ay * dt
        const v = Math.hypot(disk.vx, disk.vy) || 1
        const target = Math.min(speed * 1.5, Math.max(speed * 0.6, v))
        disk.vx = (disk.vx / v) * target
        disk.vy = (disk.vy / v) * target
        disk.x += disk.vx * dt
        disk.y += disk.vy * dt
        // Flap faster when climbing, glide a little when diving.
        disk.phase += dt * disk.beat * (disk.vy < -4 ? 1.25 : disk.vy > 8 ? 0.6 : 1)
      }

      ctx.fillStyle = "#000"
      ctx.fillRect(0, 0, width, height)
      // Paint back to front so lower disks overlap the ones above.
      const order = [...disks].sort((a, b) => a.y - b.y)
      for (const disk of order) {
        const frame = Math.floor(disk.phase) % FRAMES.length
        const sprite = (disk.vx < 0 ? left : right)[frame]
        ctx.drawImage(sprite.image, Math.round(disk.x), Math.round(disk.y))
      }
    },
    dispose() {
      ctx = null
      disks = []
      right = []
      left = []
    },
  }
}

export default createFloppyFlock
export { FRAMES as FLOPPY_FRAMES, type FloppyFlockOptions }
