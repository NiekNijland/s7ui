/*
 * Zoom rectangles: the outline boxes that fly out of an icon when a window
 * opens (and back into it when the window closes).
 *
 *   await zoomRects(icon.getBoundingClientRect(), window.getBoundingClientRect())
 *
 * ~12 one-pixel outlines step from `from` to `to` in about 180 ms. The
 * steps follow t^1.5, so they bunch up near the source and spread out as
 * they fly. Each outline stays for `trail` steps, then goes. They are drawn
 * in white with mix-blend-mode: difference, which inverts whatever is
 * underneath (an XOR, like the original), so they read on any pattern.
 *
 * One fixed, pointer-events: none, aria-hidden overlay per call; removed
 * when the promise resolves. Resolves at once under prefers-reduced-motion
 * and on the server, and on time in a hidden tab (where animation frames
 * do not run).
 */

import { prefersReducedMotion } from "@/hooks/use-media-query"

type RectLike = { left: number; top: number; width: number; height: number }

type ZoomRectsOptions = {
  /** Number of outlines. Default 12. */
  steps?: number
  /** Total time in ms. Default 180. */
  duration?: number
  /** How many outlines stay visible at once. Default 3. */
  trail?: number
  /** Play the same outlines backwards: they run from `to` back into `from` (a close). */
  reverse?: boolean
}

function zoomRects(from: RectLike, to: RectLike, options: ZoomRectsOptions = {}): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined" || prefersReducedMotion()) {
    return Promise.resolve()
  }
  const steps = Math.max(1, Math.round(options.steps ?? 12))
  const duration = Math.max(0, options.duration ?? 180)
  const trail = Math.max(1, Math.round(options.trail ?? 3))

  // Outline i sits at t = (i + 1) / steps, eased so steps bunch near `from`.
  const frames = Array.from({ length: steps }, (_, index) => {
    const t = Math.pow((index + 1) / steps, 1.5)
    const left = from.left + (to.left - from.left) * t
    const top = from.top + (to.top - from.top) * t
    const right = from.left + from.width + (to.left + to.width - from.left - from.width) * t
    const bottom = from.top + from.height + (to.top + to.height - from.top - from.height) * t
    return {
      left: Math.round(left),
      top: Math.round(top),
      width: Math.max(1, Math.round(right) - Math.round(left)),
      height: Math.max(1, Math.round(bottom) - Math.round(top)),
    }
  })
  if (options.reverse) frames.reverse()

  const overlay = document.createElement("div")
  overlay.setAttribute("aria-hidden", "true")
  overlay.dataset.slot = "zoom-rects"
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: "2147483647",
    mixBlendMode: "difference",
    overflow: "hidden",
    contain: "strict",
  } satisfies Partial<CSSStyleDeclaration>)
  document.body.appendChild(overlay)

  const boxes = frames.map((frame) => {
    const box = document.createElement("div")
    Object.assign(box.style, {
      position: "absolute",
      boxSizing: "border-box",
      left: `${frame.left}px`,
      top: `${frame.top}px`,
      width: `${frame.width}px`,
      height: `${frame.height}px`,
      border: "1px solid #fff",
      display: "none",
    } satisfies Partial<CSSStyleDeclaration>)
    overlay.appendChild(box)
    return box
  })

  return new Promise<void>((resolve) => {
    const interval = duration / steps
    const start = performance.now()
    let done = false
    let frame = 0
    let fallback = 0
    const finish = () => {
      if (done) return
      done = true
      window.clearTimeout(fallback)
      cancelAnimationFrame(frame)
      overlay.remove()
      resolve()
    }
    const tick = (now: number) => {
      // Step `shown` outlines in so far; the last `trail` of them are visible.
      const shown = Math.min(steps + trail, Math.floor((now - start) / Math.max(1, interval)) + 1)
      boxes.forEach((box, index) => {
        box.style.display = index < shown && index >= shown - trail ? "block" : "none"
      })
      if (shown >= steps + trail) finish()
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    // Hidden tabs run no animation frames: finish on a timer as well.
    fallback = window.setTimeout(finish, duration + (trail * duration) / steps + 100)
  })
}

/**
 * Adapter for `<WindowManagerProvider animate={zoomRectsAnimate}>`. The
 * manager passes the rects in the direction of motion: icon → window on
 * "open", window → icon on "close". Either way the outlines bunch up at
 * the icon end, like the original.
 */
function zoomRectsAnimate(from: DOMRect, to: DOMRect, kind: "open" | "close"): Promise<void> {
  return kind === "close" ? zoomRects(to, from, { reverse: true }) : zoomRects(from, to)
}

export { zoomRects, zoomRectsAnimate, type RectLike, type ZoomRectsOptions }
