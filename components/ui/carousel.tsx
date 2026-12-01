"use client"

import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"
import * as React from "react"

import { ScrollArrowGlyph } from "@/components/ui/pixel-glyphs"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { prefersReducedMotion } from "@/hooks/use-media-query"
import { isEditableTarget } from "@/lib/keyboard"
import { cn } from "@/lib/utils"

/*
 * A carousel on Embla with the shadcn API. Previous and next are scroll-bar
 * arrows (16×16, hollow, filled while pressed, empty when there is nowhere
 * to go), and <CarouselIndicator> reads "3 / 12".
 *
 * ←/→ (↑/↓ when vertical) move while focus is inside, except in fields
 * and widgets that use arrow keys themselves (sliders, radio groups, menus…).
 * Under prefers-reduced-motion the slides jump instead of gliding.
 * Override the spoken role names with `aria-roledescription` on Carousel
 * and CarouselItem ("carousel" and "slide" by default).
 */

type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
  /** Index of the selected snap (page), from 0. */
  selectedIndex: number
  /** Number of snaps (pages). */
  snapCount: number
} & CarouselProps

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) throw new Error("useCarousel must be used within a <Carousel />")
  return context
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel({ ...opts, axis: orientation === "horizontal" ? "x" : "y" }, plugins)
  const [state, setState] = React.useState({
    canScrollPrev: false,
    canScrollNext: false,
    selectedIndex: 0,
    snapCount: 0,
  })

  const onSelect = React.useCallback((embla: CarouselApi) => {
    if (!embla) return
    setState({
      canScrollPrev: embla.canScrollPrev(),
      canScrollNext: embla.canScrollNext(),
      selectedIndex: embla.selectedScrollSnap(),
      snapCount: embla.scrollSnapList().length,
    })
  }, [])

  const scrollPrev = React.useCallback(() => api?.scrollPrev(prefersReducedMotion()), [api])
  const scrollNext = React.useCallback(() => api?.scrollNext(prefersReducedMotion()), [api])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      // Keys from portalled content (a popover opened from a slide) bubble
      // through React too; only keys from inside the region move it.
      if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return
      if (isEditableTarget(event.target, { widgets: true })) return
      const back = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"
      const forward = orientation === "horizontal" ? "ArrowRight" : "ArrowDown"
      if (event.key === back) {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === forward) {
        event.preventDefault()
        scrollNext()
      }
    },
    [orientation, scrollPrev, scrollNext],
  )

  React.useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  React.useEffect(() => {
    if (!api) return
    const frame = requestAnimationFrame(() => onSelect(api))
    api.on("reInit", onSelect)
    api.on("select", onSelect)
    return () => {
      cancelAnimationFrame(frame)
      api.off("reInit", onSelect)
      api.off("select", onSelect)
    }
  }, [api, onSelect])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api,
        opts,
        orientation: orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        ...state,
      }}
    >
      <div
        onKeyDown={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()
  return (
    <div ref={carouselRef} className="overflow-hidden" data-slot="carousel-content">
      <div className={cn("flex", orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col", className)} {...props} />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  const { orientation } = useCarousel()
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn("min-w-0 shrink-0 grow-0 basis-full", orientation === "horizontal" ? "pl-4" : "pt-4", className)}
      {...props}
    />
  )
}

/**
 * The arrow at the end disables itself; a focused button that turns
 * disabled drops focus on <body>, so hand it to the other arrow first.
 */
function handOffFocus(button: HTMLElement, stillEnabled: boolean | undefined, other: "previous" | "next") {
  if (stillEnabled !== false || document.activeElement !== button) return
  button.closest('[data-slot="carousel"]')?.querySelector<HTMLButtonElement>(`[data-slot="carousel-${other}"]`)?.focus()
}

type CarouselButtonProps = React.ComponentProps<"button"> & {
  /** Accessible name (English by default). */
  label?: string
  /** Accepted for shadcn compatibility (set as data-variant); the arrows have one look. */
  variant?: string
  /** Accepted for shadcn compatibility (set as data-size); the arrows are always 16×16. */
  size?: string
}

const arrowButtonClass = [
  "group/arrow absolute grid size-4 cursor-default place-items-center border border-ink bg-paper p-0 text-ink touch-manipulation",
  "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
  "focus-visible:outline-offset-1",
  // Disabled: the glyph and frame dim to gray, so the box never looks empty.
  "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid",
]

function ArrowGlyphs({ direction }: { direction: "up" | "down" | "left" | "right" }) {
  return (
    <>
      <ScrollArrowGlyph direction={direction} className="group-active/arrow:hidden" />
      <ScrollArrowGlyph direction={direction} pressed className="hidden group-active/arrow:block" />
    </>
  )
}

function CarouselPrevious({
  className,
  label = "Previous slide",
  variant,
  size,
  onClick,
  ...props
}: CarouselButtonProps) {
  const { api, orientation, scrollPrev, canScrollPrev } = useCarousel()
  return (
    <button
      type="button"
      data-slot="carousel-previous"
      data-variant={variant}
      data-size={size}
      className={cn(
        arrowButtonClass,
        orientation === "horizontal" ? "inset-y-0 -left-8 my-auto" : "inset-x-0 -top-8 mx-auto",
        className,
      )}
      disabled={!canScrollPrev}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        scrollPrev()
        handOffFocus(event.currentTarget, api?.canScrollPrev(), "next")
      }}
      {...props}
    >
      <ArrowGlyphs direction={orientation === "horizontal" ? "left" : "up"} />
      <span className="sr-only">{label}</span>
    </button>
  )
}

function CarouselNext({ className, label = "Next slide", variant, size, onClick, ...props }: CarouselButtonProps) {
  const { api, orientation, scrollNext, canScrollNext } = useCarousel()
  return (
    <button
      type="button"
      data-slot="carousel-next"
      data-variant={variant}
      data-size={size}
      className={cn(
        arrowButtonClass,
        orientation === "horizontal" ? "inset-y-0 -right-8 my-auto" : "inset-x-0 -bottom-8 mx-auto",
        className,
      )}
      disabled={!canScrollNext}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        scrollNext()
        handOffFocus(event.currentTarget, api?.canScrollNext(), "previous")
      }}
      {...props}
    >
      <ArrowGlyphs direction={orientation === "horizontal" ? "right" : "down"} />
      <span className="sr-only">{label}</span>
    </button>
  )
}

type CarouselIndicatorProps = Omit<React.ComponentProps<"p">, "children"> & {
  /** Text for the position; defaults to "3 / 12". */
  format?: (current: number, count: number) => string
  /** Spoken text; defaults to "Slide 3 of 12". */
  formatLabel?: (current: number, count: number) => string
}

/** "3 / 12" in the text face, announced politely as "Slide 3 of 12". */
function CarouselIndicator({
  className,
  format = (current, count) => `${current} / ${count}`,
  formatLabel = (current, count) => `Slide ${current} of ${count}`,
  ...props
}: CarouselIndicatorProps) {
  const { selectedIndex, snapCount } = useCarousel()
  if (snapCount === 0) return null
  return (
    <p
      data-slot="carousel-indicator"
      aria-live="polite"
      className={cn("m-0 font-text type-ui text-ink tabular-nums", className)}
      {...props}
    >
      <span aria-hidden="true" className="px-px">
        {format(selectedIndex + 1, snapCount)}
        <PixelSnap />
      </span>
      <span className="sr-only">{formatLabel(selectedIndex + 1, snapCount)}</span>
    </p>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
  type CarouselApi,
  type CarouselButtonProps,
  type CarouselIndicatorProps,
}
