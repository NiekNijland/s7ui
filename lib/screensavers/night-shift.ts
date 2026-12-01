import { rasterize, type Sprite } from "@/lib/screensavers/sprite"
import type { ScreensaverFactory, ScreensaverRng } from "@/lib/screensavers/types"

/*
 * Night Shift: steaming coffee mugs drift slowly across a night sky with a
 * crescent moon. Now and then the steam of one mug curls up into a word
 * (pass `word`), hangs there for a moment and drifts apart.
 *
 * Options: { word?: string; mugs?: number; wordEvery?: number }
 */

type NightShiftOptions = {
  /** Spelled in steam now and then (A–Z, 0–9, space, ! ? . - '). */
  word?: string
  /** Number of mugs; defaults to the screen area (3–9). */
  mugs?: number
  /** Seconds between words. */
  wordEvery?: number
}

const MUGS = [
  [
    ".oooooooooooo.....",
    "o#o#o#o#o#o#oo....",
    "oooooooooooooo....",
    "o############oooo.",
    "o############o..o.",
    "o#oooooooooo#o..o.",
    "o#oooooooooo#o..o.",
    "o############o..o.",
    "o############o..o.",
    "o############oooo.",
    "o############o....",
    "o############o....",
    ".o##########o.....",
    "..oooooooooo......",
  ],
  [
    ".oooooooooooo.....",
    "o#o#o#o#o#o#oo....",
    "oooooooooooooo....",
    "o############oooo.",
    "o####o#o#####o..o.",
    "o###ooooo####o..o.",
    "o###ooooo####o..o.",
    "o####ooo#####o..o.",
    "o#####o######o..o.",
    "o############oooo.",
    "o############o....",
    "o############o....",
    ".o##########o.....",
    "..oooooooooo......",
  ],
  [
    ".oooooooooooo.....",
    "o#o#o#o#o#o#oo....",
    "oooooooooooooo....",
    "o############oooo.",
    "o#o###o###o##o..o.",
    "o############o..o.",
    "o##o###o###o#o..o.",
    "o############o..o.",
    "o#o###o###o##o..o.",
    "o############oooo.",
    "o##o###o###o#o....",
    "o############o....",
    ".o##########o.....",
    "..oooooooooo......",
  ],
]

const MOON = [
  "....oooo....",
  "..oooo......",
  ".oooo.......",
  ".ooo........",
  "oooo........",
  "oooo........",
  "oooo........",
  "oooo........",
  ".ooo........",
  ".oooo.......",
  "..oooo......",
  "....oooo....",
]

const STAR = ["..o..", "..o..", "oo.oo", "..o..", "..o.."]

// A 5×7 pixel face for the steam lettering.
const FONT: Record<string, string> = {
  A: ".###.#...##...#######...##...##...#",
  B: "####.#...##...#####.#...##...#####.",
  C: ".###.#...##....#....#....#...#.###.",
  D: "####.#...##...##...##...##...#####.",
  E: "######....#....####.#....#....#####",
  F: "######....#....####.#....#....#....",
  G: ".###.#...##....#.####...##...#.####",
  H: "#...##...##...#######...##...##...#",
  I: ".###...#....#....#....#....#...###.",
  J: "..###...#....#....#....#.#..#..##..",
  K: "#...##..#.#.#..##...#.#..#..#.#...#",
  L: "#....#....#....#....#....#....#####",
  M: "#...###.###.#.##.#.##...##...##...#",
  N: "#...##...###..##.#.##..###...##...#",
  O: ".###.#...##...##...##...##...#.###.",
  P: "####.#...##...#####.#....#....#....",
  Q: ".###.#...##...##...##.#.##..#..##.#",
  R: "####.#...##...#####.#.#..#..#.#...#",
  S: ".#####....#.....###.....#....#####.",
  T: "#####..#....#....#....#....#....#..",
  U: "#...##...##...##...##...##...#.###.",
  V: "#...##...##...##...##...#.#.#...#..",
  W: "#...##...##...##.#.##.#.##.#.#.#.#.",
  X: "#...##...#.#.#...#...#.#.#...##...#",
  Y: "#...##...#.#.#...#....#....#....#..",
  Z: "#####....#...#...#...#...#....#####",
  "0": ".###.#...##..###.#.###..##...#.###.",
  "1": "..#...##....#....#....#....#...###.",
  "2": ".###.#...#....#...#...#...#...#####",
  "3": "#####...#...#.....#.....##...#.###.",
  "4": "...#...##..#.#.#..#.#####...#....#.",
  "5": "######....####.....#....##...#.###.",
  "6": "..##..#...#....####.#...##...#.###.",
  "7": "#####....#...#...#...#....#....#...",
  "8": ".###.#...##...#.###.#...##...#.###.",
  "9": ".###.#...##...#.####....#...#..##..",
  "!": "..#....#....#....#....#.........#..",
  "?": ".###.#...#....#...#...#.........#..",
  ".": "................................#..",
  "-": "................###................",
  "'": "..#....#...........................",
}

function glyph(char: string): string[] {
  const bits = FONT[char] ?? FONT["?"]
  return Array.from({ length: 7 }, (_, row) => bits.slice(row * 5, row * 5 + 5).padEnd(5, "."))
}

/** Pixel positions of a word in the 5×7 face (1px between letters). */
function wordPixels(word: string) {
  const points: { x: number; y: number }[] = []
  let cursor = 0
  for (const char of word.toUpperCase()) {
    if (char === " ") {
      cursor += 4
      continue
    }
    glyph(char).forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) if (row[x] === "#") points.push({ x: cursor + x, y })
    })
    cursor += 6
  }
  return { points, width: Math.max(0, cursor - 1) }
}

type Mug = { x: number; y: number; speed: number; bob: number; sprite: number; puff: number }
type Puff = { x: number; y: number; vx: number; life: number; age: number; wobble: number }
type Letter = { sx: number; sy: number; tx: number; ty: number; vy: number; vx: number; gone: number }
type Word = { letters: Letter[]; age: number; form: number; hold: number }
type Star = { x: number; y: number; big: boolean; blink: number; period: number }

const createNightShift: ScreensaverFactory<NightShiftOptions> = (options = {}) => {
  let ctx: CanvasRenderingContext2D | null = null
  let width = 0
  let height = 0
  let rng: ScreensaverRng = Math.random
  let mugSprites: Sprite[] = []
  let moon: Sprite | null = null
  let star: Sprite | null = null
  let mugs: Mug[] = []
  let puffs: Puff[] = []
  let stars: Star[] = []
  let word: Word | null = null
  let nextWord = 3
  let time = 0
  const text = (options.word ?? "BREW").slice(0, 24)
  const wordEvery = options.wordEvery ?? 14

  const spawnMug = (mug: Mug, fromEdge: boolean) => {
    mug.sprite = Math.floor(rng() * MUGS.length)
    mug.speed = 7 + rng() * 9
    mug.x = fromEdge ? width + rng() * 40 : rng() * width
    mug.y = 30 + rng() * Math.max(10, height - 60)
    mug.bob = rng() * Math.PI * 2
  }

  const spell = () => {
    const { points, width: wordWidth } = wordPixels(text)
    if (!points.length) return
    // Pick a mug with room above it for the word.
    const candidates = mugs.filter((mug) => mug.y > 40 && mug.x > 10 && mug.x < width - 30)
    const mug = candidates[Math.floor(rng() * candidates.length)]
    if (!mug) return
    const cell = wordWidth * 2 > width - 20 ? 1 : 2
    const left = Math.max(4, Math.min(width - wordWidth * cell - 4, mug.x + 8 - (wordWidth * cell) / 2))
    const top = Math.max(4, mug.y - 7 * cell - 22)
    word = {
      age: 0,
      form: 1.8,
      hold: 2.6,
      letters: points.flatMap((point) => {
        // At 2× each letter pixel is a checkered 2×2 puff: it reads as vapour.
        const cells = cell === 2 ? [0, 3] : [0]
        return cells.map((c) => ({
          sx: mug.x + 3 + rng() * 10,
          sy: mug.y,
          tx: left + point.x * cell + (c % 2),
          ty: top + point.y * cell + Math.floor(c / 2),
          vx: (rng() - 0.5) * 6,
          vy: -6 - rng() * 10,
          gone: 0.2 + rng() * 1.6,
        }))
      }),
    }
  }

  return {
    title: "Night Shift",
    setup(context, w, h, random) {
      ctx = context
      width = w
      height = h
      rng = random
      mugSprites = MUGS.map((rows) => rasterize(rows))
      moon = rasterize(MOON)
      star = rasterize(STAR)
      const count = options.mugs ?? Math.max(3, Math.min(9, Math.round((w * h) / 26000)))
      mugs = Array.from({ length: count }, () => {
        const mug = { x: 0, y: 0, speed: 0, bob: 0, sprite: 0, puff: 0 }
        spawnMug(mug, false)
        return mug
      })
      stars = Array.from({ length: Math.round((w * h) / 2200) }, () => ({
        x: Math.floor(rng() * w),
        y: Math.floor(rng() * h),
        big: rng() < 0.08,
        blink: rng() * 6,
        // Twinkles are slow (one change every 1.5–4 s), never a flicker.
        period: 1.5 + rng() * 2.5,
      }))
      puffs = []
      word = null
      nextWord = 3
      time = 0
    },
    frame(dt) {
      if (!ctx || !moon || !star) return
      time += dt
      ctx.fillStyle = "#000"
      ctx.fillRect(0, 0, width, height)

      ctx.fillStyle = "#fff"
      for (const s of stars) {
        const on = Math.floor((time + s.blink) / s.period) % 5 !== 0
        if (!on) continue
        if (s.big) ctx.drawImage(star.image, s.x - 2, s.y - 2)
        else ctx.fillRect(s.x, s.y, 1, 1)
      }
      ctx.drawImage(moon.image, width - 40, 18)

      // Steam: a few pixels per mug, rising and swaying.
      for (const mug of mugs) {
        mug.x -= mug.speed * dt
        mug.bob += dt * 0.9
        if (mug.x < -24) spawnMug(mug, true)
        mug.puff -= dt
        if (mug.puff <= 0) {
          mug.puff = 0.12 + rng() * 0.15
          puffs.push({
            x: mug.x + 3 + rng() * 9,
            y: mug.y - 1,
            vx: -mug.speed * 0.6,
            life: 1.4 + rng() * 1.2,
            age: 0,
            wobble: rng() * 6,
          })
        }
      }
      ctx.fillStyle = "#fff"
      puffs = puffs.filter((puff) => {
        puff.age += dt
        puff.y -= 11 * dt
        puff.x += puff.vx * dt
        if (puff.age > puff.life) return false
        const sway = Math.round(Math.sin(puff.age * 3 + puff.wobble) * 1.5)
        // Thin out toward the end of their life (a dither, not a fade).
        if (puff.age > puff.life * 0.7 && (Math.floor(puff.y) + Math.floor(puff.x)) % 2) return true
        ctx!.fillRect(Math.round(puff.x) + sway, Math.round(puff.y), 1, 1)
        return true
      })

      for (const mug of mugs) {
        const y = mug.y + Math.round(Math.sin(mug.bob) * 2)
        ctx.drawImage(mugSprites[mug.sprite].image, Math.round(mug.x), y)
      }

      // The word: steam pixels gather, hold, then drift up and thin out.
      nextWord -= dt
      if (!word && nextWord <= 0 && text.trim()) {
        spell()
        nextWord = wordEvery
      }
      if (word) {
        word.age += dt
        const t = Math.min(1, word.age / word.form)
        const ease = 1 - (1 - t) ** 3
        const after = word.age - word.form - word.hold
        let visible = 0
        for (const letter of word.letters) {
          let x = letter.sx + (letter.tx - letter.sx) * ease
          let y = letter.sy + (letter.ty - letter.sy) * ease
          if (t < 1) x += Math.sin(word.age * 5 + letter.sx) * (1 - t) * 3
          if (after > 0) {
            if (after > letter.gone) continue
            x += letter.vx * after
            y += letter.vy * after
          }
          visible += 1
          ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
        }
        if (after > 0 && visible === 0) word = null
      }
    },
    dispose() {
      ctx = null
      mugs = []
      puffs = []
      stars = []
      word = null
    },
  }
}

export default createNightShift
export { MUGS as NIGHT_SHIFT_MUGS, wordPixels, type NightShiftOptions }
