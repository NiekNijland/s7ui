"use client"

import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * A StickyNote note (System 7.5): pale yellow paper, a plain title bar
 * without stripes and a small close box.
 *
 * With more than one entry in `pages` it turns into a Note Pad: a page
 * curl at the bottom-left (click it for the next page) and previous / next
 * buttons around a "2/4" indicator. Only that indicator is a live region.
 */

const CLOSE = ["#########", ...Array<string>(7).fill("#ooooooo#"), "#########"]
const CLOSE_PRESSED = [
  "#########",
  "#o#ooo#o#",
  "#oo#o#oo#",
  "#ooo#ooo#",
  "#oo#o#oo#",
  "#o#ooo#o#",
  "#ooooooo#",
  "#ooooooo#",
  "#########",
]

const ARROW_LEFT = ["...#", "..##", ".###", "####", ".###", "..##", "...#"]
const ARROW_RIGHT = ARROW_LEFT.map((row) => [...row].reverse().join(""))

const CURL_SIZE = 16
// The folded-back corner: transparent below the diagonal, the back of the
// page above it, outlined on the fold and the two folded edges.
const CURL = Array.from({ length: CURL_SIZE }, (_, y) =>
  Array.from({ length: CURL_SIZE }, (_, x) => {
    if (x < y) return "."
    if (x === y || y === 0 || x === CURL_SIZE - 1) return "#"
    return "b"
  }).join(""),
)

type StickyNoteLabels = {
  close: string
  previous: string
  next: string
  /** Screen-reader text for the page indicator. */
  page: (current: number, total: number) => string
}

const DEFAULT_LABELS: StickyNoteLabels = {
  close: "Close",
  previous: "Previous page",
  next: "Next page",
  page: (current, total) => `Page ${current} of ${total}`,
}

type StickyNoteProps = Omit<React.ComponentProps<"section">, "title" | "color"> & {
  /** Accessible name; StickyNote show no title. */
  title?: string
  onClose?: () => void
  /** Note Pad pages. With two or more, page controls and the curl appear. */
  pages?: readonly React.ReactNode[]
  /** Controlled page (0-based). */
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  /** Paper colour. Keep it pale: body text is black. */
  color?: string
  labels?: Partial<StickyNoteLabels>
  bodyClassName?: string
}

function StickyNote({
  title = "Note",
  onClose,
  pages,
  page: pageProp,
  defaultPage = 0,
  onPageChange,
  color = "var(--s7-note-paper, #fefe9c)",
  labels: labelsProp,
  className,
  bodyClassName,
  style,
  children,
  ...props
}: StickyNoteProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [localPage, setLocalPage] = React.useState(defaultPage)
  const [pressed, setPressed] = React.useState(false)
  const total = pages?.length ?? 0
  const paged = total > 1
  const page = total ? Math.min(Math.max(0, pageProp ?? localPage), total - 1) : 0

  const goTo = (next: number) => {
    const wrapped = (next + total) % total
    setLocalPage(wrapped)
    onPageChange?.(wrapped)
  }

  return (
    <section
      data-slot="sticky-note"
      aria-label={title}
      className={cn("relative flex min-w-40 flex-col font-text type-ui text-ink", className)}
      style={
        {
          "--sticky-note-paper": color,
          filter: "drop-shadow(1px 1px 0 var(--s7-black, #000))",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div
        className="relative flex min-h-0 flex-1 flex-col border border-ink bg-(--sticky-note-paper)"
        style={
          paged
            ? {
                clipPath: `polygon(0 0, 100% 0, 100% 100%, ${CURL_SIZE}px 100%, 0 calc(100% - ${CURL_SIZE}px))`,
              }
            : undefined
        }
      >
        <div
          data-slot="sticky-note-titlebar"
          className="relative h-[13px] shrink-0 border-b border-ink bg-[color:color-mix(in_srgb,var(--sticky-note-paper)_var(--s7-note-bar-mix,82%),var(--s7-black,#000))]"
        >
          {onClose && (
            <button
              type="button"
              aria-label={labels.close}
              onClick={onClose}
              onPointerDown={(event) => {
                if (event.button === 0) setPressed(true)
              }}
              onPointerUp={() => setPressed(false)}
              onPointerLeave={() => setPressed(false)}
              onPointerCancel={() => setPressed(false)}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") setPressed(true)
              }}
              onKeyUp={() => setPressed(false)}
              onBlur={() => setPressed(false)}
              className={cn(
                "absolute top-[1px] left-1.5 grid size-[9px] cursor-default place-items-center border-0 bg-transparent p-0",
                "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
                "focus-visible:outline-offset-1",
              )}
            >
              <Bitmap rows={pressed ? CLOSE_PRESSED : CLOSE} />
            </button>
          )}
        </div>

        <div data-slot="sticky-note-body" className={cn("min-h-0 flex-1 px-3 py-2", bodyClassName)}>
          {total ? pages?.[page] : children}
        </div>

        {paged && (
          <div
            data-slot="sticky-note-pager"
            className="flex h-6 shrink-0 items-center justify-end gap-1 pr-1 pl-6 font-chrome type-chrome"
          >
            <button
              type="button"
              aria-label={labels.previous}
              onClick={() => goTo(page - 1)}
              className="relative grid h-4 w-4 cursor-default place-items-center border-0 bg-transparent p-0 before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-[''] active:bg-ink active:text-paper"
            >
              <Bitmap rows={ARROW_LEFT} />
            </button>
            <span aria-live="polite" aria-atomic="true" className="min-w-8 text-center tabular-nums">
              <span aria-hidden="true" className="inline-block px-px">
                {page + 1}/{total}
                <PixelSnap />
              </span>
              <span className="sr-only">{labels.page(page + 1, total)}</span>
            </span>
            <button
              type="button"
              aria-label={labels.next}
              onClick={() => goTo(page + 1)}
              className="relative grid h-4 w-4 cursor-default place-items-center border-0 bg-transparent p-0 before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-[''] active:bg-ink active:text-paper"
            >
              <Bitmap rows={ARROW_RIGHT} />
            </button>
          </div>
        )}
      </div>

      {paged && (
        // The curl repeats "next page" for the mouse; the button above is
        // the accessible way to turn pages.
        <div
          aria-hidden="true"
          data-slot="sticky-note-curl"
          onClick={() => goTo(page + 1)}
          className="absolute bottom-0 left-0"
        >
          <Bitmap
            rows={CURL}
            palette={{ b: "color-mix(in srgb, var(--sticky-note-paper) 70%, var(--s7-white, #fff))" }}
          />
        </div>
      )}
    </section>
  )
}

export { StickyNote, type StickyNoteProps, type StickyNoteLabels }
