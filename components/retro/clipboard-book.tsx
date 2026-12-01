"use client"

import * as React from "react"

import { ScrollArrowGlyph } from "@/components/ui/pixel-glyphs"
import { cn } from "@/lib/utils"

/*
 * A clipboard book in the spirit of the Scrapbook desk accessory: one
 * clipping per page, a "3 of 12" counter with the clipping's type
 * ("Picture", "Text") and a horizontal scroll bar to leaf through the
 * pages. Put it in a <Window>.
 *
 * - A WAI-ARIA carousel: the book has aria-roledescription="carousel",
 *   the page is a "slide" group named "3 of 12", and the page area is a
 *   polite live region (there is no auto-rotation).
 * - ←/→ anywhere in the book turn the page (except in text fields). The
 *   scroll box is a slider: ←/→/↑/↓, Page Up/Down, Home/End. Click the
 *   track to jump there or drag the box; the arrows step one page.
 * - Pages are data: `items` with a `content` node, or `renderItem` to draw
 *   them yourself. Only the current page is rendered.
 */

type ClipboardBookItem = {
  /** Key for the page; defaults to the index. */
  id?: string
  /** Type badge, e.g. "Picture", "Text" or "Sound". */
  type: string
  /** Shown after the type, e.g. a size ("2K") or dimensions. */
  detail?: string
  content?: React.ReactNode
}

type ClipboardBookLabels = {
  /** Name of the whole book. */
  book: string
  /** Page counter, also the page's accessible name. */
  position: (current: number, total: number) => string
  previous: string
  next: string
  /** Accessible name of the scroll box (slider). */
  scroller: string
  /** Shown when there are no items. */
  empty: string
}

const DEFAULT_LABELS: ClipboardBookLabels = {
  book: "Clipboard Book",
  position: (current, total) => `${current} of ${total}`,
  previous: "Previous page",
  next: "Next page",
  scroller: "Page",
  empty: "The clipboard book is empty.",
}

type ClipboardBookProps = Omit<React.ComponentProps<"section">, "children"> & {
  items: readonly ClipboardBookItem[]
  /** Draws a page instead of `item.content`. */
  renderItem?: (item: ClipboardBookItem, index: number) => React.ReactNode
  /** Controlled page (0-based). */
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  labels?: Partial<ClipboardBookLabels>
  /** Classes for the page area (e.g. a fixed height). */
  bodyClassName?: string
}

const SLIDER_KEYS: Record<string, (page: number, last: number) => number> = {
  ArrowLeft: (page) => page - 1,
  ArrowRight: (page) => page + 1,
  ArrowUp: (page) => page - 1,
  ArrowDown: (page) => page + 1,
  PageUp: (page, last) => page - Math.max(1, Math.round(last / 10)),
  PageDown: (page, last) => page + Math.max(1, Math.round(last / 10)),
  Home: () => 0,
  End: (_, last) => last,
}

function isEditable(element: EventTarget | null) {
  return (
    element instanceof HTMLElement && (element.isContentEditable || element.closest("input, textarea, select") !== null)
  )
}

function ScrollButton({
  direction,
  label,
  disabled,
  onStep,
}: {
  direction: "left" | "right"
  label: string
  disabled: boolean
  onStep: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      onClick={() => {
        if (!disabled) onStep()
      }}
      className={cn(
        "group/arrow relative grid size-4 shrink-0 cursor-default place-items-center border-0 bg-paper p-0 text-ink",
        "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "aria-disabled:text-gray-mid",
      )}
    >
      <ScrollArrowGlyph direction={direction} className="group-active/arrow:group-not-aria-disabled/arrow:hidden" />
      <ScrollArrowGlyph
        direction={direction}
        pressed
        className="hidden group-active/arrow:group-not-aria-disabled/arrow:block"
      />
    </button>
  )
}

function ClipboardBook({
  items,
  renderItem,
  page: pageProp,
  defaultPage = 0,
  onPageChange,
  labels: labelsProp,
  className,
  bodyClassName,
  onKeyDown,
  ...props
}: ClipboardBookProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [localPage, setLocalPage] = React.useState(defaultPage)
  const total = items.length
  const last = Math.max(0, total - 1)
  const page = Math.min(Math.max(0, pageProp ?? localPage), last)
  const item = items[page]
  const trackRef = React.useRef<HTMLDivElement>(null)
  const thumbRef = React.useRef<HTMLDivElement>(null)
  const dragging = React.useRef(false)

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(0, next), last)
    if (clamped === page) return
    setLocalPage(clamped)
    onPageChange?.(clamped)
  }

  const pageAt = (clientX: number) => {
    const track = trackRef.current
    if (!track || last === 0) return 0
    const rect = track.getBoundingClientRect()
    const usable = Math.max(1, rect.width - 18)
    return Math.round(((clientX - rect.left - 9) / usable) * last)
  }

  const position = total > 0 ? labels.position(page + 1, total) : ""
  const fraction = last === 0 ? 0 : page / last

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.book}
      data-slot="clipboard-book"
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || isEditable(event.target) || event.altKey || event.metaKey || event.ctrlKey) return
        const onSlider = event.target === thumbRef.current
        const step = onSlider
          ? SLIDER_KEYS[event.key]
          : event.key === "ArrowLeft" || event.key === "ArrowRight"
            ? SLIDER_KEYS[event.key]
            : undefined
        if (!step) return
        event.preventDefault()
        goTo(step(page, last))
      }}
      className={cn("flex min-w-64 flex-col bg-paper text-ink", className)}
      {...props}
    >
      <div
        aria-live="polite"
        aria-atomic="false"
        data-slot="clipboard-book-page"
        className={cn("flex min-h-44 flex-1 items-center justify-center overflow-auto p-4", bodyClassName)}
      >
        {item ? (
          <div
            key={item.id ?? page}
            role="group"
            aria-roledescription="slide"
            aria-label={position}
            className="flex max-w-full items-center justify-center"
          >
            {renderItem ? renderItem(item, page) : item.content}
          </div>
        ) : (
          <p className="m-0 font-text type-ui text-gray-dark">{labels.empty}</p>
        )}
      </div>

      <div
        data-slot="clipboard-book-info"
        className="flex h-[18px] items-center justify-between gap-3 border-t border-ink px-2 font-text type-ui"
      >
        <span className="tabular-nums" aria-hidden="true">
          {position}
        </span>
        {item && (
          <span className="inline-flex items-center gap-2">
            <span data-slot="clipboard-book-type" className="font-chrome type-chrome">
              {item.type}
            </span>
            {item.detail && <span className="text-gray-dark">{item.detail}</span>}
          </span>
        )}
      </div>

      <div data-slot="clipboard-book-scrollbar" className="flex h-[17px] border-t border-ink">
        <ScrollButton direction="left" label={labels.previous} disabled={page === 0} onStep={() => goTo(page - 1)} />
        <div
          ref={trackRef}
          onPointerDown={(event) => {
            if (event.button !== 0 || total < 2) return
            event.preventDefault()
            event.currentTarget.setPointerCapture(event.pointerId)
            dragging.current = true
            thumbRef.current?.focus()
            goTo(pageAt(event.clientX))
          }}
          onPointerMove={(event) => {
            if (dragging.current) goTo(pageAt(event.clientX))
          }}
          onPointerUp={() => {
            dragging.current = false
          }}
          onLostPointerCapture={() => {
            dragging.current = false
          }}
          className={cn(
            "relative min-w-0 flex-1 touch-none border-x border-ink",
            total > 1 ? "s7-checker" : "bg-paper",
          )}
        >
          {total > 1 && (
            <div
              ref={thumbRef}
              role="slider"
              tabIndex={0}
              aria-label={labels.scroller}
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={page + 1}
              aria-valuetext={position}
              aria-orientation="horizontal"
              data-slot="clipboard-book-thumb"
              className={cn(
                "absolute top-0 size-4 border-x border-ink bg-paper",
                "focus-visible:outline-hidden focus-visible:after:absolute focus-visible:after:inset-[2px] focus-visible:after:border focus-visible:after:border-dotted focus-visible:after:border-ink focus-visible:after:content-['']",
              )}
              // Overlaps the track's side lines at either end.
              style={{ left: `calc((100% - 14px) * ${fraction} - 1px)` }}
            />
          )}
        </div>
        <ScrollButton direction="right" label={labels.next} disabled={page >= last} onStep={() => goTo(page + 1)} />
      </div>
    </section>
  )
}

export { ClipboardBook, type ClipboardBookProps, type ClipboardBookItem, type ClipboardBookLabels }
