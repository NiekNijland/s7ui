"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * An integer zoom container: renders `children` at a fixed logical size
 * (say 512×342) and scales it up by the largest whole number that fits,
 * so 1px lines stay 1 logical pixel wide and bitmaps and canvases stay
 * crisp (image-rendering: pixelated).
 *
 * The scale is snapped so that scale × devicePixelRatio is a whole number
 * of device pixels: on a 1.5× screen it picks 2 (3 device px), not 1.
 * When no whole scale is device-exact (a 1.25× screen), it still picks the
 * largest whole CSS scale. When even 1× does not fit (a phone), it shrinks
 * smoothly to fit instead, or to a device-pixel step with snap="device".
 *
 * Content stays live DOM: text, buttons and focus work as usual.
 */

type PixelScaleSnap = "integer" | "device"

type ComputePixelScaleOptions = {
  availableWidth: number
  availableHeight?: number
  width: number
  height: number
  devicePixelRatio?: number
  snap?: PixelScaleSnap
  min?: number
  max?: number
}

/** The largest crisp scale for `width`×`height` in the available space. */
function computePixelScale({
  availableWidth,
  availableHeight = Infinity,
  width,
  height,
  devicePixelRatio = 1,
  snap = "integer",
  min = 0,
  max = Infinity,
}: ComputePixelScaleOptions): { scale: number; crisp: boolean } {
  const dpr = devicePixelRatio > 0 ? devicePixelRatio : 1
  const fit = Math.min(max, availableWidth / width, (availableHeight > 0 ? availableHeight : Infinity) / height)
  if (!Number.isFinite(fit) || fit <= 0) return { scale: 1, crisp: true }
  const epsilon = 1e-6
  if (snap === "integer") {
    for (let k = Math.floor(fit + epsilon); k >= 1; k -= 1) {
      const device = k * dpr
      if (Math.abs(device - Math.round(device)) < epsilon) return { scale: Math.max(min, k), crisp: true }
    }
    // No scale is exact in device pixels (e.g. a 1.25× screen): still use a
    // whole CSS scale, which never blurs; shrink smoothly only below 1×.
    if (fit >= 1) return { scale: Math.max(min, Math.floor(fit + epsilon)), crisp: false }
    return { scale: Math.max(min, fit), crisp: false }
  }
  // Whole device pixels per logical pixel.
  const device = Math.floor(fit * dpr + epsilon)
  if (device >= 1) return { scale: Math.max(min, device / dpr), crisp: true }
  return { scale: Math.max(min, fit), crisp: false }
}

function useDevicePixelRatio() {
  const [dpr, setDpr] = React.useState(1)
  React.useEffect(() => {
    let query: MediaQueryList | null = null
    const update = () => {
      setDpr(window.devicePixelRatio || 1)
      query?.removeEventListener("change", update)
      query = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
      query.addEventListener("change", update)
    }
    update()
    return () => query?.removeEventListener("change", update)
  }, [])
  return dpr
}

type UsePixelScaleOptions = Omit<
  ComputePixelScaleOptions,
  "availableWidth" | "availableHeight" | "devicePixelRatio"
> & {
  /** Fit inside the element's height too ("contain") or only its width. */
  fit?: "contain" | "width"
}

/** Measures `ref` and returns the crisp scale for its size. */
function usePixelScale(
  ref: React.RefObject<HTMLElement | null>,
  { fit = "contain", ...options }: UsePixelScaleOptions,
) {
  const dpr = useDevicePixelRatio()
  const [box, setBox] = React.useState<{ width: number; height: number } | null>(null)

  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof ResizeObserver === "undefined") {
      // Old browsers and test DOMs: measure once.
      const { width, height } = node.getBoundingClientRect()
      setBox({ width, height })
      return
    }
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setBox((current) =>
        current && current.width === width && current.height === height ? current : { width, height },
      )
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])

  return React.useMemo(() => {
    if (!box) return { scale: 1, crisp: true, measured: false }
    const result = computePixelScale({
      ...options,
      availableWidth: box.width,
      availableHeight: fit === "contain" ? box.height : Infinity,
      devicePixelRatio: dpr,
    })
    return { ...result, measured: true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box, dpr, fit, options.width, options.height, options.snap, options.min, options.max])
}

type PixelScaleProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Logical size of the content in CSS px. */
  width?: number
  height?: number
  /** Force a scale instead of measuring. */
  scale?: number
  snap?: PixelScaleSnap
  /** "contain" fits the element's width and height; give it a height. */
  fit?: "contain" | "width"
  min?: number
  max?: number
  onScaleChange?: (scale: number) => void
  contentClassName?: string
  children?: React.ReactNode
}

function PixelScale({
  width = 512,
  height = 342,
  scale: scaleProp,
  snap = "integer",
  fit = "width",
  min,
  max,
  onScaleChange,
  className,
  contentClassName,
  style,
  children,
  ...props
}: PixelScaleProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const measured = usePixelScale(ref, { width, height, snap, fit, min, max })
  const scale = scaleProp ?? measured.scale
  const crisp = scaleProp ? true : measured.crisp

  const onScaleChangeRef = React.useRef(onScaleChange)
  React.useEffect(() => {
    onScaleChangeRef.current = onScaleChange
  })
  React.useEffect(() => {
    if (scaleProp || measured.measured) onScaleChangeRef.current?.(scale)
  }, [scale, scaleProp, measured.measured])

  return (
    <div
      ref={ref}
      data-slot="pixel-scale"
      data-scale={scale}
      data-crisp={crisp}
      className={cn("flex w-full min-w-0 items-center justify-center", className)}
      style={style}
      {...props}
    >
      <div
        className="relative shrink-0 overflow-hidden"
        style={{ width: Math.round(width * scale * 1000) / 1000, height: Math.round(height * scale * 1000) / 1000 }}
      >
        <div
          data-slot="pixel-scale-content"
          className={cn("absolute top-0 left-0 origin-top-left [image-rendering:pixelated]", contentClassName)}
          style={{ width, height, transform: scale === 1 ? undefined : `scale(${scale})` }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export {
  computePixelScale,
  PixelScale,
  useDevicePixelRatio,
  usePixelScale,
  type ComputePixelScaleOptions,
  type PixelScaleProps,
  type PixelScaleSnap,
  type UsePixelScaleOptions,
}
