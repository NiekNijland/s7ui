"use client"

import * as React from "react"

import { GrowBoxGlyph, ScrollArrowGlyph } from "@/components/ui/pixel-glyphs"
import { usePressRepeat } from "@/hooks/use-press-repeat"
import { cn } from "@/lib/utils"

/*
 * Scroll bars in the classic style: hollow arrows with a stem at each end,
 * a 50% checkerboard track and a square white thumb — but only when there
 * is something to scroll. When the content fits, the bar is plain white.
 * Inside an inactive window (data-active="false") the bar goes empty.
 * In the colour appearance the track is light gray and the arrows and
 * thumb are bevelled; with nothing to scroll the arrows are drawn in gray.
 *
 * Native scrolling stays in charge (wheel, touch, keyboard); the bars are
 * drawn beside a viewport whose own scrollbar is hidden, and are hidden
 * from assistive technology.
 *
 *   <ScrollArea className="h-56">…</ScrollArea>               // vertical bar
 *   <ScrollArea bars="both" growBox>…</ScrollArea>
 *   <ScrollArea>… <ScrollBar orientation="horizontal" /></ScrollArea>  // shadcn style
 */

type Axis = "vertical" | "horizontal"

type ScrollAreaProps = React.ComponentProps<"div"> & {
  /** Which bars to draw. Defaults to vertical. `<ScrollBar>` children add to this. */
  bars?: Axis | "both" | "none"
  /** Draw the grow box in the corner. */
  growBox?: boolean
  /** Makes the grow box a real control (Window passes its resize handlers); without it the box is decoration. */
  growBoxProps?: React.ComponentProps<"button">
  /** Accessible name for the viewport when it becomes a focusable region. */
  label?: string
  /** Id of the element that names the viewport (Window passes its title). */
  labelledBy?: string
  viewportClassName?: string
  viewportRef?: React.Ref<HTMLDivElement>
}

const STEP = 16
const BAR = 16
const THUMB = 16
const REPEAT_DELAY = 300
const REPEAT_INTERVAL = 50

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, audio[controls], video[controls], summary, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])'

type Metrics = {
  top: number
  left: number
  clientHeight: number
  clientWidth: number
  scrollHeight: number
  scrollWidth: number
  hasFocusable: boolean
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function sameMetrics(a: Metrics | null, b: Metrics) {
  return (
    a !== null &&
    a.top === b.top &&
    a.left === b.left &&
    a.clientHeight === b.clientHeight &&
    a.clientWidth === b.clientWidth &&
    a.scrollHeight === b.scrollHeight &&
    a.scrollWidth === b.scrollWidth &&
    a.hasFocusable === b.hasFocusable
  )
}

/* <ScrollBar> children register here; ScrollArea draws the bars itself. */
type BarRegistry = (axis: Axis, className: string | undefined) => () => void
const ScrollAreaContext = React.createContext<BarRegistry | null>(null)

/**
 * Adds a bar to the enclosing ScrollArea (shadcn API). Renders nothing in
 * place: the ScrollArea draws it beside the viewport.
 */
function ScrollBar({ orientation = "vertical", className }: { orientation?: Axis; className?: string }) {
  const register = React.useContext(ScrollAreaContext)
  useIsomorphicLayoutEffect(() => register?.(orientation, className), [register, orientation, className])
  return null
}

/** Pointer-captured press that repeats while held, like the arrows. */
function useRepeat() {
  return usePressRepeat({ delay: REPEAT_DELAY, interval: REPEAT_INTERVAL })
}

/*
 * Arrow boxes. Their look comes from the theme's --s7-scroll-* tokens: plain
 * in the 1-bit look, bevelled gray in the colour appearance. With nothing
 * to scroll the arrows hide (1-bit) or are drawn in gray (colour).
 */
const ARROW = "grid shrink-0 place-items-center group-data-[active=false]/window:invisible"
const ARROW_RAISED = "[box-shadow:var(--s7-scroll-bevel)]"
const ARROW_PRESSED = "[box-shadow:var(--s7-scroll-bevel-pressed)]"
const ARROW_IDLE =
  "[visibility:var(--s7-scroll-idle-arrows,hidden)] text-(--s7-scroll-idle-ink) [--s7-scroll-arrow-fill:transparent]"
const ARROW_PALETTE = { o: "var(--s7-scroll-arrow-fill, var(--s7-white, #fff))" }

function Bar({
  axis,
  metrics,
  length,
  viewport,
  className,
}: {
  axis: Axis
  /** null until measured: drawn as scrollable so arrows never pop in. */
  metrics: Metrics | null
  /** Length of the bar along its axis, in px. */
  length: number
  viewport: React.RefObject<HTMLDivElement | null>
  className?: string
}) {
  const vertical = axis === "vertical"
  const [pressed, setPressed] = React.useState<"start" | "end" | null>(null)
  const repeat = useRepeat()
  const thumbDrag = React.useRef<{ pointer: number; scroll: number; perPixel: number; pointerId: number } | null>(null)

  const scroll = metrics ? (vertical ? metrics.top : metrics.left) : 0
  const client = metrics ? (vertical ? metrics.clientHeight : metrics.clientWidth) : 0
  const size = metrics ? (vertical ? metrics.scrollHeight : metrics.scrollWidth) : 0
  const scrollable = metrics === null || size - client > 1

  // The thumb's top line overlaps the arrow's bottom line at both ends.
  const track = Math.max(0, length - 2 * BAR)
  const travel = Math.max(0, track - THUMB + 2)
  const ratio = size - client > 0 ? Math.min(1, Math.max(0, scroll / (size - client))) : 0
  const thumbOffset = Math.round(ratio * travel) - 1

  function scrollBy(delta: number) {
    viewport.current?.scrollBy(vertical ? { top: delta } : { left: delta })
  }

  function release(event: React.PointerEvent<HTMLElement>) {
    repeat.stop()
    setPressed(null)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function arrowHandlers(end: "start" | "end") {
    if (!scrollable) return {}
    return {
      onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        setPressed(end)
        repeat.start(() => scrollBy(end === "start" ? -STEP : STEP))
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: () => {
        repeat.stop()
        setPressed(null)
      },
    }
  }

  const trackHandlers = scrollable
    ? {
        onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
          if (event.button !== 0 || event.target !== event.currentTarget) return
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          const rect = event.currentTarget.getBoundingClientRect()
          const position = vertical ? event.clientY - rect.top : event.clientX - rect.left
          const page = Math.max(STEP, client - STEP)
          repeat.start(() => {
            const element = viewport.current
            if (!element) return false
            // Page towards the pointer, and stop once the thumb is under it.
            const current = vertical ? element.scrollTop : element.scrollLeft
            const max = (vertical ? element.scrollHeight : element.scrollWidth) - client
            const thumbAt = max > 0 ? (current / max) * travel : 0
            if (position < thumbAt) scrollBy(-page)
            else if (position > thumbAt + THUMB) scrollBy(page)
            else return false
          })
        },
        onPointerUp: release,
        onPointerCancel: release,
        onLostPointerCapture: () => repeat.stop(),
      }
    : {}

  const thumbHandlers = {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return
      event.preventDefault()
      event.stopPropagation()
      event.currentTarget.setPointerCapture(event.pointerId)
      thumbDrag.current = {
        pointer: vertical ? event.clientY : event.clientX,
        scroll: (vertical ? viewport.current?.scrollTop : viewport.current?.scrollLeft) ?? scroll,
        perPixel: travel > 0 ? (size - client) / travel : 0,
        pointerId: event.pointerId,
      }
    },
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = thumbDrag.current
      if (!drag || drag.pointerId !== event.pointerId) return
      const delta = (vertical ? event.clientY : event.clientX) - drag.pointer
      const next = drag.scroll + delta * drag.perPixel
      viewport.current?.scrollTo(vertical ? { top: next } : { left: next })
    },
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => {
      thumbDrag.current = null
      release(event)
    },
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => {
      thumbDrag.current = null
      release(event)
    },
    onLostPointerCapture: () => {
      thumbDrag.current = null
    },
  }

  return (
    <div
      aria-hidden="true"
      data-slot="scroll-area-scrollbar"
      data-orientation={axis}
      data-scrollable={scrollable}
      className={cn(
        "flex shrink-0 touch-none bg-(--s7-scroll-face) select-none group-data-[active=false]/window:bg-paper",
        vertical ? "w-4 flex-col border-l border-ink" : "h-4 flex-row border-t border-ink",
        className,
      )}
    >
      <div
        {...arrowHandlers("start")}
        className={cn(
          ARROW,
          vertical ? "h-4 border-b border-ink" : "w-4 border-r border-ink",
          scrollable ? (pressed === "start" ? ARROW_PRESSED : ARROW_RAISED) : ARROW_IDLE,
        )}
      >
        <ScrollArrowGlyph direction={vertical ? "up" : "left"} pressed={pressed === "start"} palette={ARROW_PALETTE} />
      </div>
      <div
        {...trackHandlers}
        data-slot="scroll-area-track"
        className={cn(
          "relative min-h-0 min-w-0 flex-1",
          scrollable &&
            "s7-scroll-track group-data-[active=false]/window:bg-paper group-data-[active=false]/window:bg-none",
        )}
      >
        {scrollable && (
          <div
            {...thumbHandlers}
            data-slot="scroll-area-thumb"
            className={cn(
              "absolute bg-(--s7-scroll-thumb) [box-shadow:var(--s7-scroll-thumb-bevel)] group-data-[active=false]/window:invisible",
              vertical ? "inset-x-0 h-4 border-y border-ink" : "inset-y-0 w-4 border-x border-ink",
            )}
            style={vertical ? { top: thumbOffset } : { left: thumbOffset }}
          />
        )}
      </div>
      <div
        {...arrowHandlers("end")}
        className={cn(
          ARROW,
          vertical ? "h-4 border-t border-ink" : "w-4 border-l border-ink",
          scrollable ? (pressed === "end" ? ARROW_PRESSED : ARROW_RAISED) : ARROW_IDLE,
        )}
      >
        <ScrollArrowGlyph direction={vertical ? "down" : "right"} pressed={pressed === "end"} palette={ARROW_PALETTE} />
      </div>
    </div>
  )
}

function ScrollArea({
  bars = "vertical",
  growBox = false,
  growBoxProps,
  label,
  labelledBy,
  className,
  viewportClassName,
  viewportRef,
  children,
  ...props
}: ScrollAreaProps) {
  const viewport = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(viewportRef, () => viewport.current as HTMLDivElement)
  const [metrics, setMetrics] = React.useState<Metrics | null>(null)

  // Bars asked for by <ScrollBar> children: direct children are seen on the
  // first (server) render; nested ones register from a layout effect.
  const [registered, setRegistered] = React.useState<Partial<Record<Axis, string | undefined>>>({})
  const direct: Partial<Record<Axis, string | undefined>> = {}
  React.Children.forEach(children, (child) => {
    if (React.isValidElement<React.ComponentProps<typeof ScrollBar>>(child) && child.type === ScrollBar) {
      direct[child.props.orientation ?? "vertical"] = child.props.className
    }
  })
  const register = React.useCallback<BarRegistry>((axis, barClassName) => {
    setRegistered((current) =>
      axis in current && current[axis] === barClassName ? current : { ...current, [axis]: barClassName },
    )
    return () =>
      setRegistered((current) => {
        if (!(axis in current)) return current
        const next = { ...current }
        delete next[axis]
        return next
      })
  }, [])

  const extra = { ...direct, ...registered }
  const showVertical = bars === "vertical" || bars === "both" || "vertical" in extra
  const showHorizontal = bars === "horizontal" || bars === "both" || "horizontal" in extra
  const showCorner = (showVertical && showHorizontal) || (growBox && (showVertical || showHorizontal))

  // One ResizeObserver on the viewport and the content wrapper; one scroll
  // listener. Both bars share the result.
  useIsomorphicLayoutEffect(() => {
    const element = viewport.current
    const wrapper = content.current
    if (!element || !wrapper) return
    const read = () => {
      const next: Metrics = {
        top: element.scrollTop,
        left: element.scrollLeft,
        clientHeight: element.clientHeight,
        clientWidth: element.clientWidth,
        scrollHeight: element.scrollHeight,
        scrollWidth: element.scrollWidth,
        hasFocusable: wrapper.querySelector(FOCUSABLE) !== null,
      }
      setMetrics((current) => (sameMetrics(current, next) ? current : next))
    }
    read()
    element.addEventListener("scroll", read, { passive: true })
    const observer = new ResizeObserver(read)
    observer.observe(element)
    observer.observe(wrapper)
    return () => {
      element.removeEventListener("scroll", read)
      observer.disconnect()
    }
  }, [])

  const scrollable =
    metrics !== null &&
    (metrics.scrollHeight - metrics.clientHeight > 1 || metrics.scrollWidth - metrics.clientWidth > 1)
  // Keyboard users need a way in: focus the viewport itself only when it
  // scrolls and nothing inside it can take focus.
  const focusable = scrollable && !metrics.hasFocusable

  const verticalLength = metrics?.clientHeight ?? 0
  const horizontalLength = (metrics?.clientWidth ?? 0) - (showCorner && !showVertical ? BAR : 0)

  return (
    <ScrollAreaContext.Provider value={register}>
      <div data-slot="scroll-area" className={cn("relative flex min-h-0 min-w-0 flex-col", className)} {...props}>
        <div className="flex min-h-0 flex-1">
          <div
            ref={viewport}
            data-slot="scroll-area-viewport"
            tabIndex={focusable ? 0 : undefined}
            // Inside a window (labelledBy) a group: the window is already the landmark with that name.
            role={focusable ? (labelledBy ? "group" : "region") : undefined}
            aria-label={focusable && !labelledBy ? label : undefined}
            aria-labelledby={focusable ? labelledBy : undefined}
            className={cn(
              "min-h-0 min-w-0 flex-1 [scrollbar-width:none] overflow-auto focus-visible:outline-offset-[-3px] [&::-webkit-scrollbar]:hidden",
              viewportClassName,
            )}
          >
            <div
              ref={content}
              data-slot="scroll-area-content"
              // A table grows to wide content but lets text wrap at the viewport.
              className={showHorizontal ? "table min-w-full" : "min-w-0"}
            >
              {children}
            </div>
          </div>
          {showVertical && (
            <Bar
              axis="vertical"
              metrics={metrics}
              length={verticalLength}
              viewport={viewport}
              className={extra.vertical}
            />
          )}
        </div>
        {(showHorizontal || showCorner) && (
          <div className="flex">
            {showHorizontal ? (
              <div className="min-w-0 flex-1">
                <Bar
                  axis="horizontal"
                  metrics={metrics}
                  length={horizontalLength}
                  viewport={viewport}
                  className={extra.horizontal}
                />
              </div>
            ) : (
              <div className="h-4 flex-1 border-t border-ink" />
            )}
            {showCorner &&
              (growBox && growBoxProps ? (
                <button
                  type="button"
                  data-slot="scroll-area-corner"
                  {...growBoxProps}
                  className={cn(
                    // A 24px (--s7-target-size) hit area: the 16px box plus the margin outside the window.
                    "relative grid size-4 shrink-0 cursor-default touch-none place-items-center border-0 border-t border-l border-ink bg-(--s7-scroll-face) p-0 group-data-[active=false]/window:bg-paper",
                    "before:absolute before:-right-2 before:-bottom-2 before:size-(--s7-target-size) before:content-[''] focus-visible:outline-offset-[-3px]",
                    growBoxProps.className,
                  )}
                >
                  <GrowBoxGlyph className="group-data-[active=false]/window:invisible" />
                </button>
              ) : (
                <div
                  aria-hidden="true"
                  data-slot="scroll-area-corner"
                  className="grid size-4 shrink-0 place-items-center border-t border-l border-ink bg-(--s7-scroll-face) group-data-[active=false]/window:bg-paper"
                >
                  {growBox && <GrowBoxGlyph className="group-data-[active=false]/window:invisible" />}
                </div>
              ))}
          </div>
        )}
      </div>
    </ScrollAreaContext.Provider>
  )
}

export { ScrollArea, ScrollBar, type ScrollAreaProps, BAR as SCROLL_BAR_SIZE }
