"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { Button } from "@/components/ui/button"
import { useBusyCursor } from "@/hooks/use-busy-cursor"
import { useWindowManager } from "@/hooks/use-window-manager"
import { cn } from "@/lib/utils"

/*
 * The shut-down sequence, as an overlay on the page:
 *
 * 1. Inside a WindowManagerProvider, the open windows close one by one,
 *    front to back, with the busy cursor showing.
 * 2. The screen goes black and a white alert says "It is now safe to
 *    switch off your computer.", with a Restart button.
 * 3. After `offDelay` the picture collapses like a tube switching off:
 *    it shrinks to a bright horizontal line, then to a dot, then black.
 *    Any key or click on the black screen restarts.
 *
 * Restart reopens the windows it closed and calls `onRestart` (where you
 * set `open` back to false, or reload the page). Under
 * prefers-reduced-motion the windows close at once and the screen just
 * goes black.
 *
 * Focus moves into the overlay (it is a modal alert dialog, portalled to
 * <body>) and goes back where it was after the restart; a polite live
 * region says what is happening. Render <ShutDown> outside the windows it
 * closes, so it is not unmounted with them.
 *
 *   const [off, setOff] = React.useState(false)
 *   <ShutDown open={off} onRestart={() => setOff(false)} />
 */

type ShutDownPhase = "closing" | "safe" | "off"

type ShutDownLabels = {
  /** The alert text. */
  message?: string
  /** Text of the Restart button. */
  restart?: string
  /** Announced while windows close. */
  closing?: string
  /** Name and announcement of the black screen. */
  off?: string
}

type ShutDownProps = {
  open: boolean
  /** Restart pressed (button, or any key or click on the black screen). */
  onRestart?: () => void
  /** Close the window manager's open windows first (and reopen them on restart). */
  closeWindows?: boolean
  /** Milliseconds between two windows closing. */
  closeInterval?: number
  /** Milliseconds on the alert before the screen switches off; null keeps the alert up. */
  offDelay?: number | null
  /** Drawing left of the message (e.g. a 32×32 icon). */
  icon?: React.ReactNode
  labels?: ShutDownLabels
  className?: string
}

const DEFAULT_LABELS = {
  message: "It is now safe to switch off your computer.",
  restart: "Restart",
  closing: "Closing windows…",
  off: "The screen is off. Press any key or click to restart.",
} satisfies Required<ShutDownLabels>

const CRT_MS = 650
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

/*
 * The tube switching off: the picture flares white while it squashes to
 * a line, the line pulls in to a dot, and the dot fades out.
 */
const CRT_CSS = `@keyframes s7-crt-off{0%{transform:scale(1,1)}45%{transform:scale(1,.006)}80%{transform:scale(.008,.006);opacity:1}100%{transform:scale(0,0);opacity:0}}@keyframes s7-crt-flare{0%{opacity:0}40%{opacity:1}100%{opacity:1}}`

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION).matches
}

function subscribeNothing() {
  return () => {}
}

function ShutDown({
  open,
  onRestart,
  closeWindows = true,
  closeInterval = 180,
  offDelay = 4000,
  icon,
  labels,
  className,
}: ShutDownProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const manager = useWindowManager()
  const managerRef = React.useRef(manager)
  const [phase, setPhase] = React.useState<ShutDownPhase>("closing")
  const [crt, setCrt] = React.useState(false)
  const closed = React.useRef<string[]>([])
  const returnFocus = React.useRef<HTMLElement | null>(null)
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const restartRef = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()
  const mounted = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  )

  React.useEffect(() => {
    managerRef.current = manager
  })

  useBusyCursor(open && phase === "closing")

  // 1. Close the windows, front to back.
  React.useEffect(() => {
    if (!open) return
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    overlayRef.current?.focus()
    closed.current = []

    const current = managerRef.current
    const queue =
      closeWindows && current ? [...current.order].reverse().filter((key) => !current.windows[key]?.closed) : []
    const instant = reducedMotion()
    const timers: number[] = []

    if (instant) {
      for (const key of queue) managerRef.current?.close(key)
      closed.current = queue
    }
    const steps = instant ? 0 : queue.length
    for (let index = 0; index < steps; index += 1) {
      timers.push(
        window.setTimeout(
          () => {
            managerRef.current?.close(queue[index])
            closed.current.push(queue[index])
          },
          (index + 1) * closeInterval,
        ),
      )
    }
    timers.push(
      window.setTimeout(
        () => {
          setPhase("safe")
        },
        instant ? 0 : (steps + 1) * closeInterval,
      ),
    )

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      setPhase("closing")
      setCrt(false)
    }
  }, [open, closeWindows, closeInterval])

  // 2. The alert: focus Restart, then switch off after offDelay.
  React.useEffect(() => {
    if (!open || phase !== "safe") return
    restartRef.current?.focus()
    if (offDelay === null) return
    const timer = window.setTimeout(() => {
      if (reducedMotion()) {
        setPhase("off")
        return
      }
      setCrt(true)
    }, offDelay)
    return () => window.clearTimeout(timer)
  }, [open, phase, offDelay])

  // 3. Black screen: focus the overlay; any key restarts.
  React.useEffect(() => {
    if (!open || phase !== "off") return
    overlayRef.current?.focus()
  }, [open, phase])

  const restart = () => {
    const manager = managerRef.current
    for (const key of [...closed.current].reverse()) manager?.open(key)
    closed.current = []
    const target = returnFocus.current
    onRestart?.()
    // After the overlay is gone (and windows are back), put focus back.
    window.requestAnimationFrame(() => {
      if (target?.isConnected) target.focus()
    })
  }

  if (!open || !mounted) return null

  return createPortal(
    <div
      ref={overlayRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={phase === "safe" ? `${id}-message` : undefined}
      aria-label={phase === "closing" ? text.closing : phase === "off" ? text.off : undefined}
      tabIndex={-1}
      data-slot="shut-down"
      data-phase={phase}
      className={cn(
        "fixed inset-0 z-[1000] cursor-default outline-hidden select-none",
        phase === "closing" ? "bg-transparent" : "bg-[#000]",
        className,
      )}
      onKeyDown={(event) => {
        if (phase === "off") {
          event.preventDefault()
          restart()
          return
        }
        if (event.key === "Tab") {
          // Restart is the only control: keep focus on it.
          event.preventDefault()
          restartRef.current?.focus()
        }
        if (event.key === "Escape") event.preventDefault()
      }}
      onPointerDown={() => {
        if (phase === "off") restart()
      }}
    >
      {crt && phase !== "off" && (
        <style href="s7ui-shut-down-crt" precedence="default">
          {CRT_CSS}
        </style>
      )}

      {phase !== "closing" && (
        <div
          data-slot="shut-down-screen"
          className={cn("absolute inset-0 grid place-items-center bg-[#000] p-4", phase === "off" && "hidden")}
          style={crt ? { animation: `s7-crt-off ${CRT_MS}ms ease-in forwards` } : undefined}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setPhase("off")
          }}
        >
          <div className="w-full max-w-sm s7-modal-frame text-ink">
            <div className="flex flex-col gap-4 border-2 border-ink p-4">
              <div className="flex items-start gap-4">
                {icon && <div className="flex size-8 shrink-0 items-center justify-center">{icon}</div>}
                <p id={`${id}-message`} className="m-0 font-chrome type-chrome">
                  {text.message}
                </p>
              </div>
              <div className="flex justify-end">
                <Button ref={restartRef} variant="default" onClick={restart}>
                  {text.restart}
                </Button>
              </div>
            </div>
          </div>
          {crt && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#fff]"
              style={{ animation: `s7-crt-flare ${CRT_MS}ms ease-in forwards` }}
            />
          )}
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {phase === "closing" ? text.closing : phase === "safe" ? text.message : text.off}
      </p>
    </div>,
    document.body,
  )
}

export { ShutDown, type ShutDownLabels, type ShutDownPhase, type ShutDownProps }
