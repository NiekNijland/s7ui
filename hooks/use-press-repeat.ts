import * as React from "react"

/** Classic auto-repeat timing: a pause after the first step, then a steady beat. */
const PRESS_REPEAT_DELAY = 300
const PRESS_REPEAT_INTERVAL = 50

type PressRepeatOptions = {
  /** Pause before the first repeat, in ms. */
  delay?: number
  /** Time between repeats, in ms. */
  interval?: number
}

/**
 * Press-and-hold auto-repeat for scroll arrows and steppers:
 * `start(action)` runs the action at once, then again after `delay` and every
 * `interval` until `stop()` (or unmount). Return false from the action to
 * stop repeating (e.g. at the end of the range).
 */
function usePressRepeat({ delay = PRESS_REPEAT_DELAY, interval = PRESS_REPEAT_INTERVAL }: PressRepeatOptions = {}) {
  const timer = React.useRef<number | null>(null)
  const stop = React.useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
  }, [])
  const start = React.useCallback(
    (action: () => boolean | void) => {
      stop()
      if (action() === false) return
      const tick = (wait: number) => {
        timer.current = window.setTimeout(() => {
          if (action() === false) return stop()
          tick(interval)
        }, wait)
      }
      tick(delay)
    },
    [stop, delay, interval],
  )
  React.useEffect(() => stop, [stop])
  return { start, stop }
}

export { usePressRepeat, PRESS_REPEAT_DELAY, PRESS_REPEAT_INTERVAL, type PressRepeatOptions }
