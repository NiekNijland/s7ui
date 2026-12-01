"use client"

import * as React from "react"

import { computePixelScale, PixelScale, useDevicePixelRatio } from "@/components/retro/pixel-scale"
import { useReducedMotion } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

/*
 * An original one-piece "compact" computer to put your page in: a wide,
 * squat beige case with a vent grille in the brow, a deep screen well, a
 * groove across the chin with a badge plate, a power light and a floppy
 * slot, standing on a narrow plinth. It is a generic drawing, not any
 * real machine.
 *
 *   <CompactBezel badge={<MyLogo />} scanlines vignette glow>
 *     <MyDesktop />
 *   </CompactBezel>
 *
 * - The screen shows `children` at a logical resolution (512×342 by
 *   default) at the largest crisp integer scale that fits the width
 *   (see <PixelScale>); the case grows with it.
 * - Effects: scanlines, vignette, glow, a subtle curvature (an SVG
 *   displacement of at most 2%, off in Safari where filters on HTML are
 *   slow) and flicker (off by default, never faster than a slow shimmer).
 * - `powered`: turning off collapses the picture to a line, then a dot;
 *   turning on expands a line to the full picture. While off the screen
 *   content is inert.
 * - prefers-reduced-motion turns the power animations, flicker and
 *   curvature off.
 * - The screen content stays live, interactive DOM; the case is
 *   decorative (aria-hidden).
 */

type BezelFinish = "beige" | "platinum"

const FINISHES: Record<BezelFinish, Record<string, string>> = {
  beige: {
    "--bezel-case": "#e8e0c9",
    "--bezel-light": "#f7f2e2",
    "--bezel-shade": "#cbbf9d",
    "--bezel-dark": "#8f8262",
    "--bezel-plinth": "#d6cbad",
  },
  platinum: {
    "--bezel-case": "#dedede",
    "--bezel-light": "#f4f4f4",
    "--bezel-shade": "#bdbdbd",
    "--bezel-dark": "#7d7d7d",
    "--bezel-plinth": "#cccccc",
  },
}

const BEZEL_CSS = `
@keyframes s7-bezel-power-on{0%{transform:scale(1,.006)}55%{transform:scale(1,.006)}100%{transform:scale(1,1)}}
@keyframes s7-bezel-power-on-glow{0%{opacity:.95}60%{opacity:.9}100%{opacity:0}}
@keyframes s7-bezel-power-off{0%{transform:scale(1,1)}40%{transform:scale(1,.006)}75%{transform:scale(.012,.012)}100%{transform:scale(0,0)}}
@keyframes s7-bezel-power-off-glow{0%{opacity:0}35%{opacity:.95}100%{opacity:1}}
@keyframes s7-bezel-flicker{0%,100%{opacity:0}17%{opacity:.035}19%{opacity:0}53%{opacity:.025}57%{opacity:0}83%{opacity:.04}86%{opacity:0}}
`

const SAFARI = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i
const noSubscribe = () => () => {}

/** Safari renders the curvature filter differently; false on the server. */
function useIsSafari() {
  return React.useSyncExternalStore(
    noSubscribe,
    () => SAFARI.test(navigator.userAgent),
    () => false,
  )
}

function gradientImage(width: number, height: number, axis: "x" | "y") {
  const color = axis === "x" ? "#f00" : "#0f0"
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="${axis === "x" ? 1 : 0}" y2="${axis === "y" ? 1 : 0}">` +
    `<stop offset="0" stop-color="#000"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#g)"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function neutralCenterImage(width: number, height: number) {
  // Neutral (no displacement) in the middle, fading out toward the edges.
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<defs><radialGradient id="r" cx=".5" cy=".5" r=".72">` +
    `<stop offset="0" stop-color="#808000" stop-opacity="1"/><stop offset=".45" stop-color="#808000" stop-opacity=".85"/>` +
    `<stop offset="1" stop-color="#808000" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#r)"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

type PowerPhase = "on" | "off" | "turning-on" | "turning-off"

type CompactBezelLabels = {
  /** Accessible name for the screen region; unnamed by default. */
  screen: string
}

type CompactBezelProps = Omit<React.ComponentProps<"div">, "children"> & {
  children?: React.ReactNode
  /** Logical screen resolution in CSS px. */
  resolution?: { width: number; height: number }
  /** Force a screen scale instead of fitting the width. */
  scale?: number
  /** Largest scale to use when fitting. */
  maxScale?: number
  /** Your own logo on the badge plate (keep it small and original). */
  badge?: React.ReactNode
  finish?: BezelFinish
  powered?: boolean
  scanlines?: boolean
  vignette?: boolean
  glow?: boolean
  curvature?: boolean
  flicker?: boolean
  /** Accessible name for the screen region (optional). Same as labels.screen. */
  screenLabel?: string
  /** Replace any of the strings (the individual props above win when set). */
  labels?: Partial<CompactBezelLabels>
  screenClassName?: string
}

function CompactBezel({
  children,
  resolution = { width: 512, height: 342 },
  scale: scaleProp,
  maxScale,
  badge,
  finish = "beige",
  powered = true,
  scanlines = false,
  vignette = false,
  glow = false,
  curvature = false,
  flicker = false,
  screenLabel: screenLabelProp,
  labels,
  className,
  screenClassName,
  style,
  ...props
}: CompactBezelProps) {
  const screenLabel = screenLabelProp ?? labels?.screen
  const { width: logicalWidth, height: logicalHeight } = resolution
  const rootRef = React.useRef<HTMLDivElement>(null)
  const dpr = useDevicePixelRatio()
  const reduced = useReducedMotion()
  const safari = useIsSafari()
  const [available, setAvailable] = React.useState<number | null>(null)
  const filterId = `s7-bezel-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

  React.useEffect(() => {
    const node = rootRef.current
    if (!node) return
    if (typeof ResizeObserver === "undefined") {
      setAvailable(node.getBoundingClientRect().width)
      return
    }
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // The case is 1.25× the screen width (see the proportions below).
  const scale =
    scaleProp ??
    (available
      ? computePixelScale({
          availableWidth: available / 1.25,
          width: logicalWidth,
          height: logicalHeight,
          devicePixelRatio: dpr,
          max: maxScale,
        }).scale
      : 1)

  const S = logicalWidth * scale
  const H = logicalHeight * scale
  const u = S / 100
  const px = (n: number) => `${Math.round(n * u * 100) / 100}px`

  // Power: animate between states, unless motion is reduced.
  const [phase, setPhase] = React.useState<PowerPhase>(powered ? "on" : "off")
  const [prevPowered, setPrevPowered] = React.useState(powered)
  if (powered !== prevPowered) {
    setPrevPowered(powered)
    setPhase(reduced ? (powered ? "on" : "off") : powered ? "turning-on" : "turning-off")
  }
  const settle = () =>
    setPhase((current) => (current === "turning-on" ? "on" : current === "turning-off" ? "off" : current))
  const dark = phase === "off"
  const live = phase === "on"

  const useCurvature = curvature && !safari && !reduced && !dark
  const useFlicker = flicker && !reduced && live

  return (
    <div
      ref={rootRef}
      data-slot="compact-bezel"
      data-powered={powered}
      className={cn("flex w-full min-w-0 flex-col items-center", className)}
      style={{ ...FINISHES[finish], ...style } as React.CSSProperties}
      {...props}
    >
      <style href="s7ui-compact-bezel" precedence="default">
        {BEZEL_CSS}
      </style>

      {useCurvature && (
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <filter
            id={filterId}
            x="0"
            y="0"
            width="1"
            height="1"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={gradientImage(Math.round(S), Math.round(H), "x")}
              x="0"
              y="0"
              width={S}
              height={H}
              preserveAspectRatio="none"
              result="gx"
            />
            <feImage
              href={gradientImage(Math.round(S), Math.round(H), "y")}
              x="0"
              y="0"
              width={S}
              height={H}
              preserveAspectRatio="none"
              result="gy"
            />
            <feComposite in="gx" in2="gy" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="ramp" />
            <feImage
              href={neutralCenterImage(Math.round(S), Math.round(H))}
              x="0"
              y="0"
              width={S}
              height={H}
              preserveAspectRatio="none"
              result="center"
            />
            <feComposite in="center" in2="ramp" operator="over" result="map" />
            {/* scale 2% of the width: at most 1% shift at the edges. */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={S * 0.02}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}

      {/* The case. */}
      <div
        className="relative border border-ink bg-(--bezel-case) shadow-[inset_1px_1px_0_var(--bezel-light),inset_-1px_-1px_0_var(--bezel-shade)] [forced-color-adjust:none]"
        style={{
          width: S + 25 * u,
          paddingTop: px(9),
          paddingInline: px(6),
          paddingBottom: px(21),
          borderRadius: px(3.2),
        }}
      >
        {/* Vent grille in the brow, toward the right. */}
        <div aria-hidden="true" className="absolute flex" style={{ top: px(2.4), right: px(9), gap: px(1.3) }}>
          {Array.from({ length: 9 }, (_, index) => (
            <span
              key={index}
              className="block bg-(--bezel-dark) shadow-[1px_1px_0_var(--bezel-light)]"
              style={{ width: px(0.9), height: px(4), borderRadius: px(0.45) }}
            />
          ))}
        </div>
        {/* A thin raised rib along the brow, on the left. */}
        <div
          aria-hidden="true"
          className="absolute bg-(--bezel-shade) shadow-[0_1px_0_var(--bezel-light)]"
          style={{ top: px(4), left: px(9), width: px(36), height: Math.max(1, 0.5 * u) }}
        />

        {/* Screen well: a bevel that falls away into the glass. */}
        <div
          className="relative border-solid"
          style={{
            borderWidth: px(4),
            borderTopColor: "var(--bezel-dark)",
            borderLeftColor: "var(--bezel-shade)",
            borderRightColor: "var(--bezel-light)",
            borderBottomColor: "var(--bezel-light)",
            borderRadius: px(1.6),
            outline: "1px solid var(--bezel-dark)",
          }}
        >
          <div
            data-slot="compact-bezel-glass"
            className="relative overflow-hidden bg-[#0b0b0b]"
            style={{ padding: px(2.5), borderRadius: px(2.4) }}
          >
            <div
              role={screenLabel ? "region" : undefined}
              aria-label={screenLabel}
              data-slot="compact-bezel-screen"
              data-phase={phase}
              inert={!live}
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget) settle()
              }}
              className={cn("relative origin-center overflow-hidden bg-paper text-ink", screenClassName)}
              style={{
                width: S,
                height: H,
                visibility: dark ? "hidden" : undefined,
                filter: useCurvature ? `url(#${filterId})` : undefined,
                boxShadow: glow && !dark ? `0 0 ${px(2.2)} ${px(0.4)} rgba(205, 225, 255, 0.45)` : undefined,
                animation:
                  phase === "turning-on"
                    ? "s7-bezel-power-on 620ms cubic-bezier(.2,.7,.3,1) both"
                    : phase === "turning-off"
                      ? "s7-bezel-power-off 460ms ease-in both"
                      : undefined,
              }}
            >
              <PixelScale width={logicalWidth} height={logicalHeight} scale={scale}>
                {children}
              </PixelScale>

              {/* Effects sit on top and let pointer events through. */}
              {scanlines && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${Math.max(scale, 2) / 2}px, rgba(0,0,0,.13) ${Math.max(scale, 2) / 2}px ${Math.max(scale, 2)}px)`,
                  }}
                />
              )}
              {vignette && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,.28) 100%)" }}
                />
              )}
              {useFlicker && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black"
                  style={{ animation: "s7-bezel-flicker 5.3s linear infinite" }}
                />
              )}
              {(phase === "turning-on" || phase === "turning-off") && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-white"
                  style={{
                    animation: `${phase === "turning-on" ? "s7-bezel-power-on-glow 620ms" : "s7-bezel-power-off-glow 460ms"} linear both`,
                  }}
                />
              )}
            </div>
            {/* Reflection on the glass. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                borderRadius: px(2.4),
                background: "linear-gradient(160deg, rgba(255,255,255,.07) 0%, rgba(255,255,255,0) 32%)",
                boxShadow: `inset 0 0 ${px(1.6)} rgba(0,0,0,.65)`,
              }}
            />
          </div>
        </div>

        {/* The chin: a groove, then the badge, power light and floppy drive. */}
        <div aria-hidden="true" className="absolute inset-x-0" style={{ bottom: px(21) }}>
          <div
            className="absolute bg-(--bezel-shade) shadow-[0_1px_0_var(--bezel-light)]"
            style={{ top: px(5.5), left: px(3), right: px(3), height: 1 }}
          />
        </div>
        <div
          className="absolute inset-x-0 flex items-center"
          style={{ bottom: px(5), height: px(9), paddingInline: px(9), gap: px(4) }}
        >
          <div
            data-slot="compact-bezel-badge"
            className="grid shrink-0 place-items-center overflow-hidden border border-(--bezel-dark) bg-(--bezel-light) shadow-[inset_1px_1px_0_var(--bezel-shade)]"
            style={{ width: px(14), height: px(8), borderRadius: px(1) }}
          >
            {badge}
          </div>
          <span
            aria-hidden="true"
            className="block shrink-0 border border-(--bezel-dark)"
            style={{
              width: px(1.8),
              height: px(1.8),
              borderRadius: "50%",
              background: powered ? "var(--s7-green, #1fb714)" : "var(--bezel-shade)",
              boxShadow: powered ? `0 0 ${px(1)} rgba(31, 183, 20, .7)` : undefined,
            }}
          />
          <span aria-hidden="true" className="flex-1" />
          {/* Floppy drive: a door with a slot, a busy light and an eject button. */}
          <div
            aria-hidden="true"
            className="relative flex shrink-0 items-center border border-(--bezel-shade) shadow-[inset_1px_1px_0_var(--bezel-light),1px_1px_0_var(--bezel-light)]"
            style={{ width: px(34), height: px(7.5), borderRadius: px(1), paddingInline: px(2.5), gap: px(2) }}
          >
            <span
              className="block flex-1 bg-[#2b2720] shadow-[0_1px_0_var(--bezel-light),inset_0_1px_0_#000]"
              style={{ height: px(1.6), borderRadius: px(0.8) }}
            />
            <span
              className="block border border-(--bezel-dark) bg-(--bezel-shade)"
              style={{ width: px(3.4), height: px(2.2), borderRadius: px(0.4) }}
            />
          </div>
        </div>
      </div>

      {/* The plinth. */}
      <div
        aria-hidden="true"
        className="relative border-x border-b border-ink bg-(--bezel-plinth) [forced-color-adjust:none]"
        style={{
          width: S * 0.72,
          height: px(4.5),
          clipPath: "polygon(3% 0, 97% 0, 100% 100%, 0 100%)",
        }}
      >
        <div className="absolute inset-x-0 top-0 bg-(--bezel-dark)" style={{ height: Math.max(1, 0.6 * u) }} />
      </div>
      <div
        aria-hidden="true"
        className="bg-ink/15"
        style={{ width: S * 0.8, height: Math.max(2, u), borderRadius: "50%" }}
      />
    </div>
  )
}

export { CompactBezel, type BezelFinish, type CompactBezelLabels, type CompactBezelProps }
