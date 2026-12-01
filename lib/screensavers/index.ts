import type { ScreensaverLoader } from "@/lib/screensavers/types"

/*
 * The built-in screensaver modules, loaded on demand. Add your own by
 * passing any { title, load } loader to <ScreensaverProvider module>.
 */
const SCREENSAVERS = {
  "floppy-flock": {
    title: "Floppy Flock",
    load: () => import("@/lib/screensavers/floppy-flock"),
  },
  "night-shift": {
    title: "Night Shift",
    load: () => import("@/lib/screensavers/night-shift"),
  },
  "cable-garden": {
    title: "Cable Garden",
    load: () => import("@/lib/screensavers/cable-garden"),
  },
} satisfies Record<string, ScreensaverLoader>

type ScreensaverName = keyof typeof SCREENSAVERS

export { SCREENSAVERS, type ScreensaverName }
export * from "@/lib/screensavers/types"
