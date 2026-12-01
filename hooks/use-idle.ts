"use client"

import * as React from "react"

/*
 * Tells you when the user has been idle for `delay` ms.
 *
 * Activity is pointermove, pointerdown, keydown, wheel, touchstart and the
 * tab becoming visible again. Listeners are passive and only write a
 * timestamp; one timer re-checks when the delay could have passed, so a
 * moving mouse never churns timers (throttled by design).
 *
 * - Never goes idle while the document is hidden.
 * - `canIdle` lets you veto going idle (e.g. while a video plays); when it
 *   returns false the countdown starts over.
 * - `reset()` counts as activity; `activate()` goes idle right now.
 */

type UseIdleOptions = {
  /** Stop listening and stay active. */
  disabled?: boolean
  /** Called when the delay has passed; return false to stay active. */
  canIdle?: () => boolean
  /** Activity events, in addition to visibilitychange. */
  events?: readonly (keyof WindowEventMap)[]
  /**
   * Any activity ends the idle state (default). Set false to decide
   * yourself and call reset(), e.g. to ignore a twitch of the mouse.
   */
  wakeOnActivity?: boolean
}

type UseIdleResult = {
  idle: boolean
  /** Count as activity: wake up and restart the countdown. */
  reset: () => void
  /** Go idle now (e.g. a "Test" button or a hot corner). */
  activate: () => void
}

const DEFAULT_EVENTS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const

function useIdle(
  delay: number,
  { disabled = false, canIdle, events = DEFAULT_EVENTS, wakeOnActivity = true }: UseIdleOptions = {},
): UseIdleResult {
  const [idle, setIdle] = React.useState(false)
  const idleRef = React.useRef(false)
  const wakeRef = React.useRef(wakeOnActivity)
  const lastActivity = React.useRef(0)
  const timer = React.useRef<number | undefined>(undefined)
  const check = React.useRef<() => void>(() => {})
  const canIdleRef = React.useRef(canIdle)
  React.useEffect(() => {
    canIdleRef.current = canIdle
    wakeRef.current = wakeOnActivity
    idleRef.current = idle
  })

  const eventsKey = events.join(" ")

  React.useEffect(() => {
    if (disabled) return
    lastActivity.current = Date.now()

    const schedule = (ms: number) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => check.current(), Math.max(50, ms))
    }

    check.current = () => {
      const elapsed = Date.now() - lastActivity.current
      if (elapsed < delay) {
        schedule(delay - elapsed)
        return
      }
      if (document.hidden || canIdleRef.current?.() === false) {
        lastActivity.current = Date.now()
        schedule(delay)
        return
      }
      idleRef.current = true
      setIdle(true)
    }

    const onActivity = () => {
      lastActivity.current = Date.now()
      if (idleRef.current && wakeRef.current) {
        idleRef.current = false
        setIdle(false)
        schedule(delay)
      }
    }
    const onVisibility = () => {
      if (!document.hidden) {
        lastActivity.current = Date.now()
        schedule(delay)
      }
    }

    const names = eventsKey.split(" ") as (keyof WindowEventMap)[]
    names.forEach((name) => window.addEventListener(name, onActivity, { passive: true, capture: true }))
    document.addEventListener("visibilitychange", onVisibility)
    schedule(delay)
    return () => {
      window.clearTimeout(timer.current)
      names.forEach((name) => window.removeEventListener(name, onActivity, { capture: true }))
      document.removeEventListener("visibilitychange", onVisibility)
      // Start fresh when the settings change or the hook is re-enabled.
      idleRef.current = false
      setIdle(false)
    }
  }, [delay, disabled, eventsKey])

  const reset = React.useCallback(() => {
    lastActivity.current = Date.now()
    idleRef.current = false
    setIdle(false)
    window.clearTimeout(timer.current)
    if (!disabled) timer.current = window.setTimeout(() => check.current(), delay)
  }, [delay, disabled])

  const activate = React.useCallback(() => {
    if (disabled) return
    window.clearTimeout(timer.current)
    idleRef.current = true
    setIdle(true)
  }, [disabled])

  return { idle: idle && !disabled, reset, activate }
}

export { useIdle, type UseIdleOptions, type UseIdleResult }
