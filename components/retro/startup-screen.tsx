"use client"

import * as React from "react"

import { ComputerIcon } from "@/components/retro/icons"
import { cn } from "@/lib/utils"

/*
 * A startup screen over the page: the desktop pattern, a centred box with
 * a mascot and "Welcome to …", a progress bar, and extension icons that
 * appear one by one along the bottom-left.
 *
 * - Shown once per browser session (sessionStorage), never on the server
 *   and never without JavaScript, so it cannot get stuck.
 * - Skipped entirely under prefers-reduced-motion.
 * - Lasts about a second at most; any click or key press skips it.
 * - The content is rendered underneath the whole time and the overlay is
 *   aria-hidden, so screen readers are never blocked.
 */

const TICKS = 10
const MAX_DURATION = 1000
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function hasSeen(key: string) {
  try {
    return window.sessionStorage.getItem(key) === "1"
  } catch {
    return false
  }
}

function markSeen(key: string) {
  try {
    window.sessionStorage.setItem(key, "1")
  } catch {
    // Storage can be unavailable (private mode); then it shows again.
  }
}

type StartupScreenProps = {
  /** The page. Always rendered, under the overlay. */
  children?: React.ReactNode
  /** Big drawing in the box. Defaults to the original compact computer icon at 2×. */
  mascot?: React.ReactNode
  /** Text under the mascot. */
  message?: React.ReactNode
  /** 16×16 or 32×32 icons that appear one by one along the bottom. */
  extensions?: readonly React.ReactNode[]
  /** Total time in ms; capped at one second. */
  duration?: number
  /** Show the progress bar. */
  progress?: boolean
  /** sessionStorage key; set `once={false}` to show on every load. */
  storageKey?: string
  once?: boolean
  onDone?: () => void
  className?: string
}

function StartupScreen({
  children,
  mascot,
  message = "Welcome.",
  extensions = [],
  duration = MAX_DURATION,
  progress = true,
  storageKey = "s7ui:startup-seen",
  once = true,
  onDone,
  className,
}: StartupScreenProps) {
  const wanted = React.useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(REDUCED_MOTION).matches && (!once || !hasSeen(storageKey)),
    () => false,
  )
  const [done, setDone] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const visible = wanted && !done
  const tick = Math.max(16, Math.min(duration, MAX_DURATION) / TICKS)

  const skip = () => {
    if (once) markSeen(storageKey)
    setDone(true)
    onDone?.()
  }
  // Latest `skip` for the timer and key listener, without restarting them
  // when props change (a ref instead of useEffectEvent, which needs React 19.2).
  const skipRef = React.useRef(skip)
  React.useEffect(() => {
    skipRef.current = skip
  })

  React.useEffect(() => {
    if (!visible) return
    let count = 0
    const timer = window.setInterval(() => {
      count += 1
      setStep(count)
      if (count >= TICKS) skipRef.current()
    }, tick)
    const onKeyDown = () => skipRef.current()
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [visible, tick])

  const shown = Math.ceil((step / TICKS) * extensions.length)

  return (
    <>
      {children}
      {visible && (
        <div
          aria-hidden="true"
          data-slot="startup-screen"
          onPointerDown={skip}
          className={cn(
            "fixed inset-0 z-[1000] grid cursor-default place-items-center s7-desktop select-none",
            className,
          )}
        >
          <div className="s7-modal-frame">
            <div className="flex min-w-60 flex-col items-center gap-3 border-2 border-ink px-8 py-5">
              {mascot ?? <ComputerIcon scale={2} />}
              <p className="m-0 font-chrome type-chrome text-ink">{message}</p>
              {progress && (
                <div className="h-2.5 w-40 border border-ink bg-paper">
                  <div
                    className="h-full bg-gray-dark transition-[width] ease-linear"
                    style={{ width: `${(step / TICKS) * 100}%`, transitionDuration: `${tick}ms` }}
                  />
                </div>
              )}
            </div>
          </div>
          {extensions.length > 0 && (
            <div className="absolute bottom-3 left-3 flex items-end gap-2">
              {extensions.slice(0, shown).map((extension, index) => (
                <div key={index} className="grid place-items-center">
                  {extension}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}

export { StartupScreen, type StartupScreenProps }
