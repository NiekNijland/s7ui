"use client"

import { Slider as SliderPrimitive } from "radix-ui"
import * as React from "react"
import { flushSync } from "react-dom"

import { Bitmap, fill, rotate } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * Control-panel slider: a 1px line with an optional row of tick marks and
 * a pointer-shaped thumb whose tip rests on the line. The thumb fills
 * black while it is held. With two or more thumbs the chosen range is
 * drawn as a 3px bar.
 *
 * `aria-label` / `aria-labelledby` go to the thumbs (the elements with
 * role="slider"), not the wrapper. With two or more thumbs each thumb
 * also gets its own name from `thumbLabels` ("Minimum", "Maximum" by
 * default), so a range reads e.g. "Price Minimum" and "Price Maximum".
 *
 * Radix hides a thumb until it has found the thumb's index, which needs a
 * render after mount. Until then (server HTML, first paint) a stand-in
 * bitmap is drawn at the same spot. If a thumb is still hidden a frame
 * after mount (seen with React 19.3), the thumbs are remounted once
 * synchronously, which lets Radix find them.
 */

const THUMB_DOWN = [
  "###########",
  "#ooooooooo#",
  "#ooooooooo#",
  "#ooooooooo#",
  "#ooooooooo#",
  "#ooooooooo#",
  "#ooooooooo#",
  "#ooooooooo#",
  "#ooooooooo#",
  ".#ooooooo#.",
  "..#ooooo#..",
  "...#ooo#...",
  "....#o#....",
  ".....#.....",
]

const THUMBS = {
  horizontal: { idle: THUMB_DOWN, pressed: fill(THUMB_DOWN) },
  // A quarter turn clockwise: the thumb points left, at a vertical line.
  vertical: { idle: rotate(THUMB_DOWN), pressed: fill(rotate(THUMB_DOWN)) },
} as const

const MAX_TICKS = 41
const THUMB_HALF = 5.5
const MAX_REMOUNTS = 3
const DEFAULT_THUMB_LABELS = ["Minimum", "Maximum"]

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  /** Tick marks under the line: `true` for one per step, or a count. */
  ticks?: boolean | number
  /**
   * Names of the thumbs when there are two or more, in order. Missing ones
   * read "Value 2 of 3" and so on.
   */
  thumbLabels?: readonly string[]
}

function tickCount(ticks: SliderProps["ticks"], min: number, max: number, step: number) {
  if (typeof ticks === "number") return Math.max(0, Math.min(MAX_TICKS, Math.floor(ticks)))
  if (!ticks || step <= 0) return 0
  const count = Math.floor((max - min) / step) + 1
  return count >= 2 && count <= MAX_TICKS ? count : 0
}

function thumbLabel(labels: readonly string[], index: number, count: number) {
  return labels[index] ?? `Value ${index + 1} of ${count}`
}

/** Same placement as Radix: the thumb's centre stays inside the track. */
function thumbPosition(value: number, min: number, max: number, vertical: boolean): React.CSSProperties {
  const percent = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0
  const offset = THUMB_HALF * (1 - percent / 50)
  return {
    position: "absolute",
    transform: "var(--radix-slider-thumb-transform)",
    [vertical ? "bottom" : "left"]: `calc(${percent}% + ${offset}px)`,
  }
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  step = 1,
  orientation = "horizontal",
  ticks,
  thumbLabels = DEFAULT_THUMB_LABELS,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps) {
  const values = React.useMemo(
    () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min]),
    [value, defaultValue, min],
  )
  const vertical = orientation === "vertical"
  const thumb = THUMBS[vertical ? "vertical" : "horizontal"]
  const count = tickCount(ticks, min, max, step)
  const thumbIdPrefix = React.useId()
  const rootRef = React.useRef<HTMLSpanElement>(null)
  const [ready, setReady] = React.useState(false)
  const [generation, setGeneration] = React.useState(0)

  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const thumbs = rootRef.current?.querySelectorAll<HTMLElement>("[role=slider]") ?? []
      if (Array.from(thumbs).every((thumb) => thumb.style.display !== "none")) setReady(true)
      else if (generation < MAX_REMOUNTS) flushSync(() => setGeneration((previous) => previous + 1))
    })
    return () => window.cancelAnimationFrame(frame)
  }, [generation, values.length])

  const thumbClass = cn(
    "group/thumb relative flex cursor-default focus-visible:outline-offset-1",
    "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
    "data-disabled:pointer-events-none",
    vertical ? "translate-x-[7px]" : "-translate-y-2",
  )

  return (
    <SliderPrimitive.Root
      ref={rootRef}
      data-slot="slider"
      data-ready={ready}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      step={step}
      orientation={orientation}
      className={cn(
        "relative flex touch-none items-center text-ink select-none data-disabled:text-gray-mid",
        "data-[orientation=horizontal]:h-8 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:min-w-24 pointer-coarse:data-[orientation=horizontal]:h-11",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-8 data-[orientation=vertical]:flex-col pointer-coarse:data-[orientation=vertical]:w-11",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow data-[orientation=horizontal]:h-4 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-4"
      >
        <span
          aria-hidden
          className={cn("absolute bg-current", vertical ? "inset-y-0 left-[7px] w-px" : "inset-x-0 top-[7px] h-px")}
        />
        {count > 0 && (
          <span
            aria-hidden
            data-slot="slider-ticks"
            className={cn(
              // Inset by half the thumb (5px): Radix keeps the thumb's centre that far inside each end.
              "absolute",
              vertical ? "inset-y-[5px] left-[2px] w-1" : "inset-x-[5px] top-[9px] h-1",
            )}
          >
            {Array.from({ length: count }, (_, index) => {
              const at = `calc(${index / (count - 1)} * (100% - 1px))`
              return (
                <span
                  key={index}
                  className={cn("absolute bg-current", vertical ? "inset-x-0 h-px" : "inset-y-0 w-px")}
                  style={vertical ? { bottom: at } : { left: at }}
                />
              )
            })}
          </span>
        )}
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={cn(
            "absolute bg-current",
            values.length < 2 && "hidden",
            vertical ? "left-[6px] w-[3px]" : "top-[6px] h-[3px]",
          )}
        />
      </SliderPrimitive.Track>
      {!ready &&
        values.map((value, index) => (
          <span
            key={`placeholder-${index}`}
            aria-hidden="true"
            data-slot="slider-thumb-placeholder"
            className="pointer-events-none"
            style={thumbPosition(value, min, max, vertical)}
          >
            <span className={thumbClass}>
              <Bitmap rows={thumb.idle} />
            </span>
          </span>
        ))}
      {values.map((_, index) => {
        const multiple = values.length > 1
        const id = `${thumbIdPrefix}-thumb-${index}`
        const name = multiple ? thumbLabel(thumbLabels, index, values.length) : undefined
        return (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={`${generation}-${index}`}
            id={id}
            aria-label={name && ariaLabel ? `${ariaLabel} ${name}` : (name ?? ariaLabel)}
            aria-labelledby={ariaLabelledBy && name ? `${ariaLabelledBy} ${id}` : ariaLabelledBy}
            className={thumbClass}
          >
            <Bitmap rows={thumb.idle} className="group-active/thumb:hidden" />
            <Bitmap rows={thumb.pressed} className="hidden group-active/thumb:block" />
          </SliderPrimitive.Thumb>
        )
      })}
    </SliderPrimitive.Root>
  )
}

export { Slider, type SliderProps }
