"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { prefersReducedMotion } from "@/hooks/use-media-query"
import { bitsToRgba, createDitherer, type DitherAlgorithm, type DitherOptions } from "@/lib/dither"
import { cn } from "@/lib/utils"

/*
 * An image shown as a 1-bit dither, the way a black-and-white screen of
 * the early '90s would show a scanned photo.
 *
 *   <DitherImage src="/photo.jpg" alt="Harbour at dusk" width={320} height={200} colorToggle />
 *
 * - Server render and no-JS: a plain <img> with the same box. Once the
 *   image is near the viewport it is dithered and a <canvas> is laid over
 *   the <img> (which stays in place, hidden, so nothing moves).
 * - The work runs in a Web Worker built from a Blob (no bundler setup,
 *   no `new URL(import.meta.url)`), with OffscreenCanvas. Without those —
 *   or when a Content-Security-Policy blocks `worker-src blob:` — it runs
 *   on the main thread in small slices between frames.
 * - Crisp on HiDPI screens: every dot is round(devicePixelRatio ×
 *   pixelSize) device pixels, drawn nearest-neighbour.
 * - Ink and paper come from `ink`/`paper`, else the theme's --s7-black and
 *   --s7-white, else black and white.
 * - Results are cached per src + settings + size, so remounts are free.
 *
 * Cross-origin images: the server must send CORS headers
 * (Access-Control-Allow-Origin) and you must pass crossOrigin="anonymous".
 * Otherwise the browser refuses to hand over the pixels; the component then
 * keeps showing the original image and logs one warning.
 */

type DitherImageProps = Omit<React.ComponentProps<"img">, "src" | "alt" | "width" | "height" | "children"> & {
  src: string
  /** Also the accessible name of the dithered canvas. Use "" for decorative images. */
  alt: string
  /** Box size in CSS px. Give both to reserve the space before the image loads. */
  width?: number
  height?: number
  algorithm?: DitherAlgorithm
  /** CSS px per dot (integer). Default 1. */
  pixelSize?: number
  /** Luma cut-off, 0–255. Default 128. */
  threshold?: number
  /** Contrast multiplier around mid-gray. Default 1. */
  contrast?: number
  /** Above 1 lightens midtones, below 1 darkens them. Default 1. */
  gamma?: number
  /** Serpentine scanning for error diffusion. Default true. */
  serpentine?: boolean
  /** Dot colour (any CSS colour). Default var(--s7-black). */
  ink?: string
  /** Background colour. Default var(--s7-white). */
  paper?: string
  /** Show a small button that switches between the original and the dither. */
  colorToggle?: boolean
  /** "scan" draws the rows top-down (instant under reduced motion). */
  reveal?: "instant" | "scan"
  /** Toggle button labels: what pressing it switches to. */
  labels?: { color?: string; oneBit?: string }
  /** Class names for the wrapper (the box). */
  className?: string
  /** Called once the dithered image is on screen. */
  onDithered?: () => void
}

type Size = { cols: number; rows: number; dot: number; dpr: number }
type Result = Size & { key: string; src: string; bits: Uint8Array }

/* ------------------------------------------------------------------ */
/* Worker                                                             */
/* ------------------------------------------------------------------ */

const WORKER_SOURCE = `"use strict";
var createDitherer = ${String(createDitherer)};
self.onmessage = function (event) {
  var job = event.data;
  try {
    var canvas = new OffscreenCanvas(job.cols, job.rows);
    var context = canvas.getContext("2d");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(job.bitmap, 0, 0, job.cols, job.rows);
    if (job.bitmap.close) job.bitmap.close();
    var pixels;
    try {
      pixels = context.getImageData(0, 0, job.cols, job.rows).data;
    } catch (error) {
      self.postMessage({ id: job.id, error: "tainted", message: String((error && error.message) || error) });
      return;
    }
    var ditherer = createDitherer(pixels, job.cols, job.rows, job.options);
    ditherer.run();
    self.postMessage({ id: job.id, bits: ditherer.bits }, [ditherer.bits.buffer]);
  } catch (error) {
    self.postMessage({ id: job.id, error: "failed", message: String((error && error.message) || error) });
  }
};`

class DitherError extends Error {
  readonly reason: "tainted" | "failed" | "worker"

  constructor(reason: "tainted" | "failed" | "worker", message: string) {
    super(message)
    this.reason = reason
  }
}

type Job = { resolve: (bits: Uint8Array) => void; reject: (error: DitherError) => void }

let worker: Worker | null | undefined
let nextJobId = 1
const jobs = new Map<number, Job>()

function failWorker(message: string) {
  worker?.terminate()
  worker = null
  for (const job of jobs.values()) job.reject(new DitherError("worker", message))
  jobs.clear()
}

function getWorker(): Worker | null {
  if (worker !== undefined) return worker
  worker = null
  if (
    typeof Worker === "undefined" ||
    typeof OffscreenCanvas === "undefined" ||
    typeof createImageBitmap === "undefined"
  ) {
    return null
  }
  try {
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }))
    const instance = new Worker(url)
    // The worker has its script once it answers (or fails): free the URL.
    let revoked = false
    const revoke = () => {
      if (revoked) return
      revoked = true
      URL.revokeObjectURL(url)
    }
    instance.onmessage = (
      event: MessageEvent<{ id: number; bits?: Uint8Array; error?: "tainted" | "failed"; message?: string }>,
    ) => {
      revoke()
      const job = jobs.get(event.data.id)
      if (!job) return
      jobs.delete(event.data.id)
      if (event.data.bits) job.resolve(event.data.bits)
      else job.reject(new DitherError(event.data.error ?? "failed", event.data.message ?? "Dither failed"))
    }
    instance.onerror = (event) => {
      revoke()
      event.preventDefault()
      failWorker(event.message || "Worker failed")
    }
    worker = instance
  } catch {
    worker = null
  }
  return worker
}

async function ditherInWorker(img: HTMLImageElement, cols: number, rows: number, options: DitherOptions) {
  const instance = getWorker()
  if (!instance) throw new DitherError("worker", "No worker")
  const bitmap = await createImageBitmap(img)
  return new Promise<Uint8Array>((resolve, reject) => {
    const id = nextJobId++
    jobs.set(id, { resolve, reject })
    instance.postMessage({ id, bitmap, cols, rows, options }, [bitmap])
  })
}

/* ------------------------------------------------------------------ */
/* Main-thread fallback, a few rows per idle slice                    */
/* ------------------------------------------------------------------ */

function nextSlice() {
  return new Promise<() => number>((resolve) => {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback((deadline) => resolve(() => deadline.timeRemaining()), { timeout: 100 })
    } else {
      const start = performance.now()
      setTimeout(() => resolve(() => 8 - (performance.now() - start)), 0)
    }
  })
}

async function ditherOnMainThread(img: HTMLImageElement, cols: number, rows: number, options: DitherOptions) {
  const canvas = document.createElement("canvas")
  canvas.width = cols
  canvas.height = rows
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new DitherError("failed", "No 2D context")
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = "high"
  context.drawImage(img, 0, 0, cols, rows)
  let pixels: Uint8ClampedArray
  try {
    pixels = context.getImageData(0, 0, cols, rows).data
  } catch (error) {
    throw new DitherError("tainted", error instanceof Error ? error.message : String(error))
  }
  const ditherer = createDitherer(pixels, cols, rows, options)
  const rowsPerStep = Math.max(1, Math.floor(20000 / cols))
  for (;;) {
    const timeLeft = await nextSlice()
    do {
      if (ditherer.run(rowsPerStep)) return ditherer.bits
    } while (timeLeft() > 2)
  }
}

/* ------------------------------------------------------------------ */
/* Cache                                                              */
/* ------------------------------------------------------------------ */

const CACHE_LIMIT = 48
const cache = new Map<string, Promise<Uint8Array>>()

function dither(key: string, img: HTMLImageElement, cols: number, rows: number, options: DitherOptions) {
  const hit = cache.get(key)
  if (hit) {
    cache.delete(key)
    cache.set(key, hit)
    return hit
  }
  const promise = (async () => {
    await img.decode()
    try {
      return await ditherInWorker(img, cols, rows, options)
    } catch (error) {
      if (error instanceof DitherError && error.reason === "tainted") throw error
      return ditherOnMainThread(img, cols, rows, options)
    }
  })()
  cache.set(key, promise)
  promise.catch(() => cache.delete(key))
  while (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value as string)
  return promise
}

let warnedTainted = false

/* ------------------------------------------------------------------ */
/* Painting                                                           */
/* ------------------------------------------------------------------ */

type Rgba = [number, number, number, number]

function resolveColor(element: Element, value: string | undefined, variable: string, fallback: Rgba): Rgba {
  const color = value ?? getComputedStyle(element).getPropertyValue(variable).trim()
  if (!color) return fallback
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) return fallback
  context.fillStyle = `rgb(${fallback[0]} ${fallback[1]} ${fallback[2]})`
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a]
}

/** Draws the bits onto `canvas`; returns a function that stops a running scan. */
function paint(
  canvas: HTMLCanvasElement,
  result: Result,
  ink: Rgba,
  paper: Rgba,
  scan: boolean,
  onDone: () => void,
): () => void {
  const { cols, rows, dot, dpr, bits } = result
  canvas.width = cols * dot
  canvas.height = rows * dot
  canvas.style.width = `${(cols * dot) / dpr}px`
  canvas.style.height = `${(rows * dot) / dpr}px`

  const source = document.createElement("canvas")
  source.width = cols
  source.height = rows
  const sourceContext = source.getContext("2d")
  const context = canvas.getContext("2d")
  if (!sourceContext || !context) return () => {}
  const image = sourceContext.createImageData(cols, rows)
  bitsToRgba(bits, ink, paper, image.data)
  sourceContext.putImageData(image, 0, 0)
  context.imageSmoothingEnabled = false

  const drawRows = (from: number, to: number) =>
    context.drawImage(source, 0, from, cols, to - from, 0, from * dot, cols * dot, (to - from) * dot)

  if (!scan) {
    drawRows(0, rows)
    onDone()
    return () => {}
  }

  context.fillStyle = `rgba(${paper[0]}, ${paper[1]}, ${paper[2]}, ${paper[3] / 255})`
  context.fillRect(0, 0, canvas.width, canvas.height)
  // Time-based, so a throttled (background) tab still finishes on schedule.
  const duration = Math.min(1200, Math.max(400, rows * 4))
  const start = performance.now()
  let row = 0
  let frame = 0
  const step = (now: number) => {
    const next = Math.min(rows, Math.max(row + 1, Math.ceil(((now - start) / duration) * rows)))
    drawRows(row, next)
    row = next
    if (row < rows) frame = requestAnimationFrame(step)
    else onDone()
  }
  frame = requestAnimationFrame(step)
  return () => cancelAnimationFrame(frame)
}

/* ------------------------------------------------------------------ */
/* Component                                                          */
/* ------------------------------------------------------------------ */

function measure(img: HTMLImageElement, pixelSize: number): Size | null {
  const box = img.getBoundingClientRect()
  if (!box.width || !box.height) return null
  const dpr = window.devicePixelRatio || 1
  const dot = Math.max(1, Math.round(dpr * Math.max(1, Math.round(pixelSize))))
  return {
    cols: Math.max(1, Math.round((box.width * dpr) / dot)),
    rows: Math.max(1, Math.round((box.height * dpr) / dot)),
    dot,
    dpr,
  }
}

function DitherImage({
  src,
  alt,
  width,
  height,
  algorithm = "atkinson",
  pixelSize = 1,
  threshold,
  contrast,
  gamma,
  serpentine,
  ink,
  paper,
  colorToggle = false,
  reveal = "instant",
  labels,
  className,
  style,
  crossOrigin,
  loading = "lazy",
  decoding = "async",
  onDithered,
  ...imgProps
}: DitherImageProps) {
  const wrapperRef = React.useRef<HTMLSpanElement>(null)
  const imgRef = React.useRef<HTMLImageElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const revealedKey = React.useRef<string | null>(null)
  const onDitheredRef = React.useRef(onDithered)
  const [visible, setVisible] = React.useState(false)
  const [size, setSize] = React.useState<Size | null>(null)
  const [result, setResult] = React.useState<Result | null>(null)
  const [showColor, setShowColor] = React.useState(false)

  React.useEffect(() => {
    onDitheredRef.current = onDithered
  })

  // Start once the image is near the viewport.
  React.useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "200px" },
    )
    observer.observe(wrapper)
    return () => observer.disconnect()
  }, [])

  // Track the box size in dots.
  React.useEffect(() => {
    const img = imgRef.current
    if (!visible || !img) return
    const update = () =>
      setSize((current) => {
        const next = measure(img, pixelSize)
        if (!next) return current
        if (
          current &&
          current.cols === next.cols &&
          current.rows === next.rows &&
          current.dot === next.dot &&
          current.dpr === next.dpr
        ) {
          return current
        }
        return next
      })
    update()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(img)
    return () => observer.disconnect()
  }, [visible, pixelSize])

  // Dither (or fetch from the cache).
  React.useEffect(() => {
    const img = imgRef.current
    if (!size || !img) return
    const options: DitherOptions = { algorithm, threshold, contrast, gamma, serpentine }
    const key = JSON.stringify([src, options, size.cols, size.rows])
    let cancelled = false
    dither(key, img, size.cols, size.rows, options).then(
      (bits) => {
        if (!cancelled) setResult({ ...size, key, src, bits })
      },
      (error: unknown) => {
        if (cancelled) return
        setResult(null)
        if (error instanceof DitherError && error.reason === "tainted" && !warnedTainted) {
          warnedTainted = true
          console.warn(
            `DitherImage: cannot read the pixels of "${src}" (cross-origin without CORS). Showing the original image. Serve it with Access-Control-Allow-Origin and pass crossOrigin="anonymous".`,
          )
        }
      },
    )
    return () => {
      cancelled = true
    }
  }, [src, size, algorithm, threshold, contrast, gamma, serpentine])

  // Paint. Layout effect, so the canvas is never shown empty.
  React.useLayoutEffect(() => {
    const canvas = canvasRef.current
    const wrapper = wrapperRef.current
    if (!result || !canvas || !wrapper) return
    const scan = reveal === "scan" && revealedKey.current !== result.key && !prefersReducedMotion()
    revealedKey.current = result.key
    return paint(
      canvas,
      result,
      resolveColor(wrapper, ink, "--s7-black", [0, 0, 0, 255]),
      resolveColor(wrapper, paper, "--s7-white", [255, 255, 255, 255]),
      scan,
      () => onDitheredRef.current?.(),
    )
  }, [result, ink, paper, reveal])

  // A result for another src is stale; one for other settings stays up until the new one lands.
  const shown = result && result.src === src ? result : null
  const dithered = shown !== null && !showColor

  return (
    <span
      ref={wrapperRef}
      data-slot="dither-image"
      data-state={shown ? (showColor ? "color" : "dithered") : "original"}
      className={cn(
        "relative inline-block max-w-full overflow-hidden align-top leading-none forced-color-adjust-none",
        width !== undefined && "w-(--s7-dither-width)",
        className,
      )}
      style={
        { ...(width !== undefined ? { "--s7-dither-width": `${width}px` } : null), ...style } as React.CSSProperties
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- portable: no next/image */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        crossOrigin={crossOrigin}
        loading={loading}
        decoding={decoding}
        className={cn("block h-auto", width !== undefined ? "w-full" : "max-w-full", dithered && "invisible")}
        {...imgProps}
      />
      <canvas
        ref={canvasRef}
        hidden={!dithered}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className="absolute top-0 left-0 pixelated"
      />
      {colorToggle && shown && (
        <Button
          type="button"
          size="sm"
          onClick={() => setShowColor((value) => !value)}
          className="absolute right-1 bottom-1 min-w-0 px-2"
        >
          {showColor ? (labels?.oneBit ?? "1-bit") : (labels?.color ?? "Color")}
        </Button>
      )}
    </span>
  )
}

export { DitherImage, type DitherImageProps }
