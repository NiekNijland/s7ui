"use client"

import * as React from "react"

import { DesktopSelectionContext, type DesktopSelection } from "@/components/retro/desktop-icon"
import { WindowManagerProvider } from "@/hooks/use-window-manager"
import { cn } from "@/lib/utils"

/*
 * The desktop: a patterned surface with the windows, an icon column at the
 * top right (put the startup disk first) and the Trash in the bottom-right
 * corner. Below the `md` breakpoint everything stacks: windows first, then
 * the icons as a wrapping row with the Trash at the end.
 *
 * - Windows inside share a WindowManagerProvider (one active window,
 *   stacking order, dragging, WindowShade).
 * - Drag on the empty desktop with a mouse to draw a gray dotted
 *   selection rectangle; icons it touches are selected. Clicking the empty
 *   desktop clears the selection. Icon positions are measured once when
 *   the drag starts.
 * - The icon area is a named group (`iconsLabel`), not navigation: its
 *   icons are buttons as often as links.
 * - `screenCorners` rounds the top corners in black, like the corners of
 *   a CRT just under the menu bar.
 */

const DESKTOP_PATTERNS = ["gray", "light", "dark", "dots", "diagonal", "weave", "bricks"] as const

type DesktopPatternName = (typeof DESKTOP_PATTERNS)[number]
type DesktopPattern = DesktopPatternName | "none"

/** Tile size in CSS px of each --s7-pattern-* tile (one bit per px). */
const DESKTOP_PATTERN_TILE: Record<DesktopPatternName, number> = {
  gray: 8,
  light: 8,
  dark: 8,
  dots: 8,
  diagonal: 8,
  weave: 8,
  bricks: 8,
}

function isDesktopPattern(value: unknown): value is DesktopPattern {
  return value === "none" || (DESKTOP_PATTERNS as readonly unknown[]).includes(value)
}

/**
 * Background for a pattern at `scale` CSS px per bit. Use it for previews;
 * the desktop itself sets --s7-desktop-pattern.
 */
function desktopPatternStyle(pattern: DesktopPattern, scale = 1): React.CSSProperties {
  if (pattern === "none") return { backgroundImage: "none" }
  const size = DESKTOP_PATTERN_TILE[pattern] * scale
  return {
    backgroundImage: `var(--s7-pattern-${pattern})`,
    backgroundSize: `${size}px ${size}px`,
    imageRendering: "pixelated",
  }
}

// 5×5 black screen corners, drawn bit by bit.
const CORNER_LEFT = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='5' height='5' shape-rendering='crispEdges'%3E%3Cpath d='M0 0h5v1H3v1H2v1H1v2H0z'/%3E%3C/svg%3E")`
const CORNER_RIGHT = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='5' height='5' shape-rendering='crispEdges'%3E%3Cpath d='M0 0h5v5H4V3H3V2H2V1H0z'/%3E%3C/svg%3E")`

type Band = { left: number; top: number; width: number; height: number }

type IconRect = Band & { id: string }

type DesktopProps = React.ComponentProps<"div"> & {
  /** One of the --s7-pattern-* tiles, or "none". Omit to use the theme's. */
  pattern?: DesktopPattern
  /** Desktop icons, startup disk first. */
  icons?: React.ReactNode
  /** The Trash icon, pinned bottom-right on wide screens. */
  trash?: React.ReactNode
  /** Accessible name of the icon area. Same as labels.icons. */
  iconsLabel?: string
  /** Replace the English strings (iconsLabel wins when set). */
  labels?: Partial<DesktopLabels>
  /** Black rounded corners at the top, under the menu bar. */
  screenCorners?: boolean
  /** Rubber-band selection on the empty desktop (mouse only). */
  selectable?: boolean
  /** Front window when the desktop first renders. */
  initialActiveId?: string | null
  windowsClassName?: string
  iconsClassName?: string
}

type DesktopLabels = {
  /** Accessible name of the icon area, "Desktop" by default. */
  icons: string
}

const ICON_SELECTOR = '[data-slot="desktop-icon"]'

const ICON_KEYS: Record<string, "previous" | "next" | "first" | "last"> = {
  ArrowUp: "previous",
  ArrowLeft: "previous",
  ArrowDown: "next",
  ArrowRight: "next",
  Home: "first",
  End: "last",
}

/** Arrow keys, Home and End move focus between the desktop icons (Tab still visits each one). */
function moveIconFocus(event: React.KeyboardEvent<HTMLDivElement>) {
  const move = ICON_KEYS[event.key]
  if (!move || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const icons = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-slot="desktop-icon"]')].filter(
    (icon) => icon.getClientRects().length > 0,
  )
  const index = icons.findIndex((icon) => icon.contains(event.target as Node))
  if (index < 0) return
  const next =
    move === "first"
      ? 0
      : move === "last"
        ? icons.length - 1
        : Math.max(0, Math.min(icons.length - 1, index + (move === "next" ? 1 : -1)))
  event.preventDefault()
  icons[next]?.focus()
}

function Desktop({
  pattern,
  icons,
  trash,
  iconsLabel: iconsLabelProp,
  labels,
  screenCorners = false,
  selectable = true,
  initialActiveId = null,
  className,
  windowsClassName,
  iconsClassName,
  style,
  children,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: DesktopProps) {
  const iconsLabel = iconsLabelProp ?? labels?.icons ?? "Desktop"
  const [selected, setSelected] = React.useState<string[]>([])
  const [band, setBand] = React.useState<Band | null>(null)
  const bandStart = React.useRef<{ x: number; y: number; icons: IconRect[] } | null>(null)

  const selection = React.useMemo<DesktopSelection>(
    () => ({
      selected,
      select: (id, options) =>
        setSelected((current) => {
          if (!options?.extend) return current.length === 1 && current[0] === id ? current : [id]
          return current.includes(id) ? current.filter((key) => key !== id) : [...current, id]
        }),
      setSelection: setSelected,
      clear: () => setSelected((current) => (current.length ? [] : current)),
    }),
    [selected],
  )

  const patternStyle: React.CSSProperties | undefined =
    pattern === undefined
      ? undefined
      : pattern === "none"
        ? ({ "--s7-desktop-pattern": "none" } as React.CSSProperties)
        : ({
            "--s7-desktop-pattern": `var(--s7-pattern-${pattern})`,
            backgroundSize: `${DESKTOP_PATTERN_TILE[pattern]}px ${DESKTOP_PATTERN_TILE[pattern]}px`,
          } as React.CSSProperties)

  const cornerStyle = screenCorners
    ? ({ "--s7-corner-left": CORNER_LEFT, "--s7-corner-right": CORNER_RIGHT } as React.CSSProperties)
    : undefined

  const localPoint = (element: HTMLElement, event: React.PointerEvent) => {
    const rect = element.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(rect.width, event.clientX - rect.left)) + element.scrollLeft,
      y: Math.max(0, Math.min(rect.height, event.clientY - rect.top)) + element.scrollTop,
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event)
    if (event.defaultPrevented) return
    const target = event.target as HTMLElement
    if (!target.closest(ICON_SELECTOR) && !event.shiftKey) selection.clear()
    if (
      !selectable ||
      event.button !== 0 ||
      event.pointerType !== "mouse" ||
      !target.hasAttribute("data-desktop-surface") ||
      !window.matchMedia("(pointer: fine)").matches
    )
      return
    event.preventDefault()
    const root = event.currentTarget
    root.setPointerCapture(event.pointerId)
    // Measure the icons once, in desktop coordinates; they do not move during a drag.
    const rootRect = root.getBoundingClientRect()
    const icons: IconRect[] = []
    for (const icon of root.querySelectorAll<HTMLElement>(ICON_SELECTOR)) {
      const rect = icon.getBoundingClientRect()
      if (!icon.dataset.iconId || rect.width === 0) continue
      icons.push({
        id: icon.dataset.iconId,
        left: rect.left - rootRect.left + root.scrollLeft,
        top: rect.top - rootRect.top + root.scrollTop,
        width: rect.width,
        height: rect.height,
      })
    }
    bandStart.current = { ...localPoint(root, event), icons }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event)
    const start = bandStart.current
    if (!start) return
    const root = event.currentTarget
    const point = localPoint(root, event)
    const next: Band = {
      left: Math.min(start.x, point.x),
      top: Math.min(start.y, point.y),
      width: Math.abs(point.x - start.x),
      height: Math.abs(point.y - start.y),
    }
    setBand(next)

    const ids = start.icons
      .filter(
        (icon) =>
          icon.left < next.left + next.width &&
          icon.left + icon.width > next.left &&
          icon.top < next.top + next.height &&
          icon.top + icon.height > next.top,
      )
      .map((icon) => icon.id)
    setSelected((current) =>
      current.length === ids.length && current.every((id, index) => id === ids[index]) ? current : ids,
    )
  }

  const endBand = () => {
    bandStart.current = null
    setBand(null)
  }

  return (
    <WindowManagerProvider initialActiveId={initialActiveId}>
      <DesktopSelectionContext.Provider value={selection}>
        <div
          data-slot="desktop"
          data-desktop-surface=""
          data-pattern={pattern}
          className={cn(
            "relative isolate flex min-h-full flex-col gap-6 s7-desktop p-4 md:flex-row md:items-start md:gap-4",
            band && "select-none",
            screenCorners && [
              "before:pointer-events-none before:absolute before:top-0 before:left-0 before:z-[60] before:size-[5px] before:bg-(image:--s7-corner-left) before:content-['']",
              "after:pointer-events-none after:absolute after:top-0 after:right-0 after:z-[60] after:size-[5px] after:bg-(image:--s7-corner-right) after:content-['']",
            ],
            className,
          )}
          style={{ ...patternStyle, ...cornerStyle, ...style }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(event) => {
            onPointerUp?.(event)
            endBand()
          }}
          onPointerCancel={(event) => {
            onPointerCancel?.(event)
            endBand()
          }}
          {...props}
        >
          <div
            data-slot="desktop-windows"
            data-desktop-surface=""
            className={cn("flex min-w-0 flex-1 flex-col gap-6 md:items-start", windowsClassName)}
          >
            {children}
          </div>

          {(icons || trash) && (
            <div
              role="group"
              aria-label={iconsLabel}
              data-slot="desktop-icons"
              data-desktop-surface=""
              onKeyDown={moveIconFocus}
              className={cn(
                "flex flex-row flex-wrap content-start items-start gap-2 md:w-20 md:shrink-0 md:flex-col md:flex-nowrap md:items-center",
                iconsClassName,
              )}
            >
              {icons}
              {trash && (
                <div
                  data-slot="desktop-trash"
                  className="flex md:absolute md:right-4 md:bottom-4 md:w-20 md:justify-center"
                >
                  {trash}
                </div>
              )}
            </div>
          )}

          {band && (
            <div
              aria-hidden="true"
              data-slot="desktop-selection"
              className="pointer-events-none absolute z-[70] border border-dotted border-gray-dark"
              style={band}
            />
          )}
        </div>
      </DesktopSelectionContext.Provider>
    </WindowManagerProvider>
  )
}

export {
  Desktop,
  DESKTOP_PATTERNS,
  DESKTOP_PATTERN_TILE,
  desktopPatternStyle,
  isDesktopPattern,
  type DesktopLabels,
  type DesktopProps,
  type DesktopPattern,
  type DesktopPatternName,
}
