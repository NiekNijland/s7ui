import * as React from "react"

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function subscribe(query: string, onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {}
  const list = window.matchMedia(query)
  list.addEventListener("change", onChange)
  return () => list.removeEventListener("change", onChange)
}

function matches(query: string) {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches
}

/**
 * Whether a media query matches, kept up to date. Returns `serverValue`
 * (false by default) during server rendering and hydration, so server and
 * client agree; the real value follows right after.
 */
function useMediaQuery(query: string, serverValue = false) {
  return React.useSyncExternalStore(
    React.useCallback((onChange: () => void) => subscribe(query, onChange), [query]),
    () => matches(query),
    () => serverValue,
  )
}

/** True when the user asked for reduced motion. False on the server. */
function useReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY)
}

/** One-off check outside React (event handlers, effects, plain modules). */
function prefersReducedMotion() {
  return matches(REDUCED_MOTION_QUERY)
}

export { useMediaQuery, useReducedMotion, prefersReducedMotion, REDUCED_MOTION_QUERY }
