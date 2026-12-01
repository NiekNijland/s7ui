"use client"

import * as React from "react"

/*
 * React error boundaries only catch errors thrown while rendering. This
 * hook hands errors from event handlers, effects, timers and promises to
 * the nearest boundary (such as <SystemErrorBoundary>) by re-throwing
 * them during the next render.
 *
 *   const throwToBoundary = useThrowToBoundary()
 *   React.useEffect(() => {
 *     load(id).then(setData).catch(throwToBoundary)
 *   }, [id, throwToBoundary])
 *
 * The returned function is stable, so it is safe in dependency arrays.
 */
function useThrowToBoundary() {
  const [, setState] = React.useState<null>(null)
  return React.useCallback((error: unknown) => {
    setState(() => {
      throw error
    })
  }, [])
}

export { useThrowToBoundary }
