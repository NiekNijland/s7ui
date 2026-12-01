/*
 * The screensaver module contract.
 *
 * A module draws on a 2D canvas in logical "art pixels": the canvas is as
 * many pixels wide as the art, and the browser scales it up by a whole
 * number with image-rendering: pixelated, so every sprite stays crisp.
 * Draw at integer coordinates (Math.round) and never smooth.
 *
 *   const createMine: ScreensaverFactory<{ speed?: number }> = (options) => {
 *     let ctx: CanvasRenderingContext2D
 *     return {
 *       title: "Mine",
 *       setup(context, width, height, rng) { ctx = context },
 *       frame(dt) { … },          // dt in seconds, capped at 0.1
 *       dispose() { … },
 *     }
 *   }
 *   export default createMine
 *
 * Rules for modules: no full-screen flashes or anything that alternates
 * light and dark more than three times a second; keep motion slow; draw
 * only black and white (the page may theme the canvas with CSS).
 */

/** Seeded random number in [0, 1). */
type ScreensaverRng = () => number

type ScreensaverModule = {
  /** Shown in the control panel. */
  title: string
  /** Called once per size; the canvas is `width`×`height` art pixels and black. */
  setup(ctx: CanvasRenderingContext2D, width: number, height: number, rng: ScreensaverRng): void
  /** Draw the next frame. `dt` is the time since the last frame in seconds. */
  frame(dt: number): void
  /** Release timers and references; the canvas may be reused. */
  dispose(): void
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ScreensaverFactory<Options = any> = (options?: Options) => ScreensaverModule

type ScreensaverLoader = {
  title: string
  /** Lazy import, so a module's code only loads when it is shown. */
  load: () => Promise<{ default: ScreensaverFactory }>
}

/** Small, fast, seedable PRNG (mulberry32). */
function createRng(seed = Date.now()): ScreensaverRng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export { createRng, type ScreensaverFactory, type ScreensaverLoader, type ScreensaverModule, type ScreensaverRng }
