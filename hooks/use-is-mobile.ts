import { useMediaQuery } from "@/hooks/use-media-query"

const MOBILE_BREAKPOINT = 768

/**
 * True below `breakpoint` px of viewport width (768 by default, Tailwind's
 * `md`). False during server rendering and hydration; the real value
 * follows right after (and immediately in a client-only render).
 */
function useIsMobile(breakpoint = MOBILE_BREAKPOINT) {
  return useMediaQuery(`(max-width: ${breakpoint - 1}px)`)
}

export { useIsMobile }
