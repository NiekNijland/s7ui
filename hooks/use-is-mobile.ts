import * as React from "react"

const MOBILE_BREAKPOINT = 768

function subscribe(query: string, onChange: () => void) {
  const list = window.matchMedia(query)
  list.addEventListener("change", onChange)
  return () => list.removeEventListener("change", onChange)
}

/**
 * True below `breakpoint` px of viewport width (768 by default, Tailwind's
 * `md`). False during server rendering and the first client render.
 */
function useIsMobile(breakpoint = MOBILE_BREAKPOINT) {
  const query = `(max-width: ${breakpoint - 1}px)`
  return React.useSyncExternalStore(
    React.useCallback((onChange: () => void) => subscribe(query, onChange), [query]),
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export { useIsMobile }
