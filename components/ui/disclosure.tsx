"use client"

import { Collapsible as CollapsiblePrimitive, Slot } from "radix-ui"
import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { prefersReducedMotion } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

/*
 * A standalone disclosure triangle on Radix Collapsible: a hollow ▸ that
 * turns to ▾ when the section opens. On a click it shows the in-between
 * frame (a ◢ pointing down-right) for a moment, as the Finder did; that
 * frame is skipped under prefers-reduced-motion or with `animate={false}`.
 * The triangle fills in while pressed.
 *
 *   <Disclosure>
 *     <DisclosureTrigger>More Choices</DisclosureTrigger>
 *     <DisclosureContent>…</DisclosureContent>
 *   </Disclosure>
 *
 * The trigger is a real button with aria-expanded/aria-controls (Radix);
 * its text is the accessible name. Its row is `--s7-row-height` tall and a
 * `before:` area keeps the target at least `--s7-target-size`.
 */

// Original drawings, centred in a 16px box.
const TRIANGLE_RIGHT = [
  "#.....",
  "##....",
  "#o#...",
  "#oo#..",
  "#ooo#.",
  "#oooo#",
  "#ooo#.",
  "#oo#..",
  "#o#...",
  "##....",
  "#.....",
]
const TRIANGLE_TURNING = [
  ".......#",
  "......##",
  ".....#o#",
  "....#oo#",
  "...#ooo#",
  "..#oooo#",
  ".#ooooo#",
  "########",
]
const TRIANGLE_DOWN = ["###########", ".#ooooooo#.", "..#ooooo#..", "...#ooo#...", "....#o#....", ".....#....."]

/* "o" pixels read this variable, so a pressed trigger can fill the triangle. */
const TRIANGLE_PALETTE = { o: "var(--s7-disclosure-fill, var(--s7-white, #fff))" }

const TURN_MS = 90

type DisclosureState = { open: boolean; turning: boolean }
const DisclosureContext = React.createContext<DisclosureState>({ open: false, turning: false })

type DisclosureProps = React.ComponentProps<typeof CollapsiblePrimitive.Root> & {
  /** Show the in-between frame while turning (never under reduced motion). */
  animate?: boolean
}

function Disclosure({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  animate = true,
  className,
  ...props
}: DisclosureProps) {
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen)
  const [turning, setTurning] = React.useState(false)
  const timer = React.useRef<number | null>(null)
  const open = openProp ?? innerOpen

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  const handleOpenChange = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
    if (!animate || prefersReducedMotion()) return
    if (timer.current !== null) window.clearTimeout(timer.current)
    setTurning(true)
    timer.current = window.setTimeout(() => {
      timer.current = null
      setTurning(false)
    }, TURN_MS)
  }

  return (
    <DisclosureContext.Provider value={{ open, turning }}>
      <CollapsiblePrimitive.Root
        data-slot="disclosure"
        open={open}
        onOpenChange={handleOpenChange}
        className={cn("flex flex-col", className)}
        {...props}
      />
    </DisclosureContext.Provider>
  )
}

/** The triangle by itself: closed ▸, open ▾, or the in-between frame. */
function DisclosureTriangle({
  open,
  turning = false,
  ...props
}: Omit<BitmapProps, "rows"> & { open: boolean; turning?: boolean }) {
  return (
    <Bitmap
      data-slot="disclosure-triangle"
      rows={turning ? TRIANGLE_TURNING : open ? TRIANGLE_DOWN : TRIANGLE_RIGHT}
      palette={TRIANGLE_PALETTE}
      {...props}
    />
  )
}

function DisclosureTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Trigger>) {
  const { open, turning } = React.useContext(DisclosureContext)
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="disclosure-trigger"
      className={cn(
        "relative inline-flex h-(--s7-row-height) w-fit cursor-default items-center gap-1 border-0 bg-transparent p-0 pr-1 text-left font-text type-ui text-ink select-none",
        "before:absolute before:top-1/2 before:left-0 before:h-(--s7-target-size) before:w-full before:min-w-(--s7-target-size) before:-translate-y-1/2 before:content-['']",
        "active:[--s7-disclosure-fill:currentColor]",
        "focus-visible:outline-offset-0",
        "disabled:pointer-events-none disabled:text-gray-mid",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
        <DisclosureTriangle open={open} turning={turning} />
      </span>
      {props.asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
    </CollapsiblePrimitive.Trigger>
  )
}

function DisclosureContent({ className, ...props }: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return <CollapsiblePrimitive.Content data-slot="disclosure-content" className={cn(className)} {...props} />
}

export { Disclosure, DisclosureContent, DisclosureTrigger, DisclosureTriangle, type DisclosureProps }
