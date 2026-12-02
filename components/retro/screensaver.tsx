"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { useIdle } from "@/hooks/use-idle"
import { useReducedMotion } from "@/hooks/use-media-query"
import { SCREENSAVERS, type ScreensaverName } from "@/lib/screensavers"
import { createRng, type ScreensaverLoader, type ScreensaverModule } from "@/lib/screensavers/types"
import { cn } from "@/lib/utils"

/*
 * A screensaver for the page: after `delay` ms without input a black
 * overlay plays an original 1-bit animation (Floppy Flock, Night Shift,
 * Cable Garden, or your own module) until the user comes back.
 *
 *   <ScreensaverProvider module="floppy-flock" hotCorner="bottom-right">
 *     <App />
 *   </ScreensaverProvider>
 *
 * - Modules load lazily (dynamic import) the first time they are shown.
 * - Sprites are drawn on a small canvas in "art pixels" and scaled up by a
 *   whole number of device pixels with image-rendering: pixelated.
 * - Never starts while a video plays, while focus is in a text field or
 *   while the tab is hidden; the animation pauses when the tab is hidden.
 * - Waking: a key, a click or a deliberate mouse move. The click that
 *   wakes it is swallowed, so it never presses whatever was underneath.
 * - The overlay is aria-hidden, never takes focus and is portalled to
 *   <body> above toasts and dialogs; it also wakes over an open modal.
 * - prefers-reduced-motion: disabled by default, or a still, dimmed
 *   pattern with reducedMotion="static".
 */

type ScreensaverModuleProp = ScreensaverName | ScreensaverLoader

type HotCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right"

/** Identity of a module choice: an inline `{ title, load }` object is new every render, its title is not. */
function moduleKey(module: ScreensaverModuleProp) {
  return typeof module === "string" ? module : `custom:${module.title}`
}

function resolveLoader(module: ScreensaverModuleProp): ScreensaverLoader {
  return typeof module === "string" ? SCREENSAVERS[module] : module
}

const TEXT_INPUT_TYPES = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number",
  "date",
  "datetime-local",
  "month",
  "time",
  "week",
])

function isTyping() {
  const el = document.activeElement as HTMLElement | null
  if (!el) return false
  if (el.isContentEditable) return true
  if (el instanceof HTMLTextAreaElement) return true
  if (el instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(el.type)
  return false
}

function isVideoPlaying() {
  return Array.from(document.querySelectorAll("video")).some(
    (video) => !video.paused && !video.ended && video.readyState > 2,
  )
}

function canStart() {
  return !document.hidden && !isTyping() && !isVideoPlaying()
}

/* ------------------------------------------------------------------ */

type ScreensaverCanvasProps = Omit<React.ComponentProps<"div">, "children"> & {
  module: ScreensaverModuleProp
  /** Options passed to the module factory (e.g. { word: "HELLO" }). */
  options?: Record<string, unknown>
  /** CSS px per art pixel (rounded to whole device pixels). */
  scale?: number
  /** Draw one still frame instead of animating. */
  still?: boolean
  /** Pause the animation (e.g. off screen). */
  paused?: boolean
  seed?: number
}

/**
 * Runs a screensaver module in a canvas that fills its parent. Used by
 * the overlay and by the control panel's preview.
 */
function ScreensaverCanvas({
  module,
  options,
  scale = 2,
  still = false,
  paused = false,
  seed,
  className,
  ...props
}: ScreensaverCanvasProps) {
  const boxRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const loader = resolveLoader(module)
  const loaderRef = React.useRef(loader)
  React.useEffect(() => {
    loaderRef.current = loader
  })
  const loaderKey = moduleKey(module)
  const optionsKey = JSON.stringify(options ?? {})
  const pausedRef = React.useRef(paused)
  React.useEffect(() => {
    pausedRef.current = paused
  })

  React.useEffect(() => {
    const box = boxRef.current
    const canvas = canvasRef.current
    if (!box || !canvas) return
    let cancelled = false
    let instance: ScreensaverModule | null = null
    let factory: ((options?: Record<string, unknown>) => ScreensaverModule) | null = null
    let raf = 0
    let last = 0
    let size = ""

    const layout = () => {
      if (!factory) return
      const dpr = window.devicePixelRatio || 1
      // Whole device pixels per art pixel, so every art pixel is crisp.
      const device = Math.max(1, Math.round(scale * dpr))
      const rect = box.getBoundingClientRect()
      const w = Math.max(1, Math.ceil((rect.width * dpr) / device))
      const h = Math.max(1, Math.ceil((rect.height * dpr) / device))
      const key = `${w}x${h}x${device}`
      if (key === size) return
      size = key
      canvas.width = w
      canvas.height = h
      canvas.style.width = `${(w * device) / dpr}px`
      canvas.style.height = `${(h * device) / dpr}px`
      const ctx = canvas.getContext("2d", { alpha: false })
      if (!ctx) return
      ctx.imageSmoothingEnabled = false
      ctx.fillStyle = "#000"
      ctx.fillRect(0, 0, w, h)
      instance?.dispose()
      instance = factory(JSON.parse(optionsKey))
      instance.setup(ctx, w, h, createRng(seed))
      if (still) {
        // Let a few seconds pass so the still frame has something in it.
        for (let i = 0; i < 40; i += 1) instance.frame(0.1)
      }
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (pausedRef.current || document.hidden || !instance) {
        last = now
        return
      }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
      last = now
      instance.frame(dt)
    }

    // ResizeObserver where there is one (not in jsdom); the window size otherwise.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => layout())
    const onResize = () => layout()
    loaderRef.current
      .load()
      .then((loaded) => {
        if (cancelled) return
        factory = loaded.default
        layout()
        if (observer) observer.observe(box)
        else window.addEventListener("resize", onResize)
        if (!still) raf = requestAnimationFrame(tick)
      })
      .catch(() => {
        // A module that fails to load leaves the canvas black.
      })

    const onVisibility = () => {
      last = 0
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      observer?.disconnect()
      window.removeEventListener("resize", onResize)
      document.removeEventListener("visibilitychange", onVisibility)
      instance?.dispose()
      instance = null
    }
  }, [loaderKey, optionsKey, scale, still, seed])

  return (
    <div
      ref={boxRef}
      data-slot="screensaver-canvas"
      className={cn("relative overflow-hidden bg-black [forced-color-adjust:none]", className)}
      {...props}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute top-0 left-0 block [image-rendering:pixelated]" />
    </div>
  )
}

/* ------------------------------------------------------------------ */

type ScreensaverContextValue = {
  active: boolean
  /** Show the screensaver now (a "Test" button). */
  start: () => void
  stop: () => void
  module: ScreensaverModuleProp
  setModule: (module: ScreensaverModuleProp) => void
  /** Milliseconds; 0 means never. */
  delay: number
  setDelay: (delay: number) => void
  options?: Record<string, unknown>
  reducedMotion: boolean
  /** The provider is off: `disabled`, or reduced motion with reducedMotion="disable". */
  off: boolean
  /** What the provider does under reduced motion. */
  reducedMotionMode: "disable" | "static"
}

const ScreensaverContext = React.createContext<ScreensaverContextValue | null>(null)

function useScreensaver() {
  return React.useContext(ScreensaverContext)
}

type ScreensaverProviderProps = {
  children?: React.ReactNode
  /** Built-in name or a { title, load } loader. Uncontrolled after the first render unless onModuleChange is set. */
  module?: ScreensaverModuleProp
  onModuleChange?: (module: ScreensaverModuleProp) => void
  /** Idle time in ms before it starts; 0 turns idle start off. Default 3 minutes. */
  delay?: number
  onDelayChange?: (delay: number) => void
  /** Options for the module factory. */
  options?: Record<string, unknown>
  /** Park the pointer in this corner for a second to start right away. */
  hotCorner?: HotCorner
  disabled?: boolean
  /** Called when the screensaver goes away. */
  onWake?: () => void
  /** Under prefers-reduced-motion: stay off, or show a still dimmed pattern. */
  reducedMotion?: "disable" | "static"
  /** CSS px per art pixel. */
  scale?: number
  className?: string
}

const WAKE_DISTANCE = 6
const HOT_CORNER_SIZE = 6
const HOT_CORNER_DWELL = 1000

function ScreensaverProvider({
  children,
  module: moduleProp = "floppy-flock",
  onModuleChange,
  delay: delayProp = 180000,
  onDelayChange,
  options,
  hotCorner,
  disabled = false,
  onWake,
  reducedMotion: reducedMotionMode = "disable",
  scale = 2,
  className,
}: ScreensaverProviderProps) {
  const reduced = useReducedMotion()
  const [moduleState, setModuleState] = React.useState(moduleProp)
  const [delayState, setDelayState] = React.useState(delayProp)
  // Follow the props when they change (settings loaded after mount), unless the app controls them.
  const [seenModule, setSeenModule] = React.useState(moduleProp)
  if (moduleKey(seenModule) !== moduleKey(moduleProp)) {
    setSeenModule(moduleProp)
    setModuleState(moduleProp)
  }
  const [seenDelay, setSeenDelay] = React.useState(delayProp)
  if (seenDelay !== delayProp) {
    setSeenDelay(delayProp)
    setDelayState(delayProp)
  }
  const activeModule = onModuleChange ? moduleProp : moduleState
  const delay = onDelayChange ? delayProp : delayState
  const off = disabled || (reduced && reducedMotionMode === "disable")
  // A new options object every render must not churn the context.
  const optionsKey = JSON.stringify(options ?? null)
  const stableOptions = React.useMemo<Record<string, unknown> | undefined>(
    () => JSON.parse(optionsKey) ?? undefined,
    [optionsKey],
  )

  const { idle, reset, activate } = useIdle(delay > 0 ? delay : 2 ** 31 - 1, {
    disabled: off,
    canIdle: canStart,
    wakeOnActivity: false,
  })
  const active = idle && !off

  const onWakeRef = React.useRef(onWake)
  React.useEffect(() => {
    onWakeRef.current = onWake
  })

  const wake = React.useCallback(() => {
    reset()
    onWakeRef.current?.()
  }, [reset])

  // Swallow the click that follows the waking press.
  const swallowClick = React.useCallback(() => {
    const swallow = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }
    window.addEventListener("click", swallow, { capture: true, once: true })
    window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 600)
  }, [])

  // While active: a key, a click or a real mouse move wakes it. Listening on
  // window in the capture phase works even over a Radix modal (which turns
  // pointer events off on <body>), and the waking press reaches nothing else.
  React.useEffect(() => {
    if (!active) return
    let origin: { x: number; y: number } | null = null
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      origin ??= { x: event.clientX, y: event.clientY }
      if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > WAKE_DISTANCE) wake()
    }
    const onKey = (event: KeyboardEvent) => {
      // The waking key does nothing else.
      event.preventDefault()
      event.stopPropagation()
      wake()
    }
    const onPointerDown = (event: PointerEvent) => {
      event.preventDefault()
      event.stopPropagation()
      swallowClick()
      wake()
    }
    const onWheel = () => wake()
    window.addEventListener("pointermove", onMove, true)
    window.addEventListener("pointerdown", onPointerDown, true)
    window.addEventListener("keydown", onKey, true)
    window.addEventListener("wheel", onWheel, { capture: true, passive: true })
    return () => {
      window.removeEventListener("pointermove", onMove, true)
      window.removeEventListener("pointerdown", onPointerDown, true)
      window.removeEventListener("keydown", onKey, true)
      window.removeEventListener("wheel", onWheel, true)
    }
  }, [active, wake, swallowClick])

  // Hot corner: dwell in the corner to start.
  React.useEffect(() => {
    if (!hotCorner || off || active) return
    let timer: number | undefined
    const inCorner = (event: PointerEvent) => {
      const left = event.clientX <= HOT_CORNER_SIZE
      const right = event.clientX >= window.innerWidth - HOT_CORNER_SIZE
      const top = event.clientY <= HOT_CORNER_SIZE
      const bottom = event.clientY >= window.innerHeight - HOT_CORNER_SIZE
      return (
        (hotCorner === "top-left" && top && left) ||
        (hotCorner === "top-right" && top && right) ||
        (hotCorner === "bottom-left" && bottom && left) ||
        (hotCorner === "bottom-right" && bottom && right)
      )
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      if (inCorner(event)) {
        timer ??= window.setTimeout(() => {
          if (canStart()) activate()
        }, HOT_CORNER_DWELL)
      } else {
        window.clearTimeout(timer)
        timer = undefined
      }
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("pointermove", onMove)
    }
  }, [hotCorner, off, active, activate])

  const context = React.useMemo<ScreensaverContextValue>(
    () => ({
      active,
      start: () => {
        if (!off) activate()
      },
      stop: wake,
      module: activeModule,
      setModule: (next) => {
        setModuleState(next)
        onModuleChange?.(next)
      },
      delay,
      setDelay: (next) => {
        setDelayState(next)
        onDelayChange?.(next)
      },
      options: stableOptions,
      reducedMotion: reduced,
      off,
      reducedMotionMode,
    }),
    [
      active,
      off,
      activate,
      wake,
      activeModule,
      onModuleChange,
      delay,
      onDelayChange,
      stableOptions,
      reduced,
      reducedMotionMode,
    ],
  )

  const still = reduced && reducedMotionMode === "static"

  return (
    <ScreensaverContext.Provider value={context}>
      {children}
      {active &&
        typeof document !== "undefined" &&
        // Portalled, so a transformed ancestor (PixelScale, OneBit, a dragged
        // window) cannot trap position: fixed. Only active on the client.
        createPortal(
          <div
            aria-hidden="true"
            data-slot="screensaver"
            data-s7-modal=""
            className={cn(
              // Above toasts (999999999); shut-down and system errors sit higher.
              "pointer-events-auto fixed inset-0 z-[2147483000] cursor-none touch-none select-none",
              className,
            )}
          >
            {still ? (
              <div className="absolute inset-0 bg-ink/80 [background-image:var(--s7-pattern-gray)] [background-size:2px_2px] [forced-color-adjust:none]" />
            ) : (
              <ScreensaverCanvas
                module={activeModule}
                options={stableOptions}
                scale={scale}
                className="absolute inset-0"
              />
            )}
          </div>,
          document.body,
        )}
    </ScreensaverContext.Provider>
  )
}

export {
  ScreensaverCanvas,
  ScreensaverProvider,
  useScreensaver,
  resolveLoader as resolveScreensaver,
  type HotCorner,
  type ScreensaverCanvasProps,
  type ScreensaverContextValue,
  type ScreensaverModuleProp,
  type ScreensaverProviderProps,
}
