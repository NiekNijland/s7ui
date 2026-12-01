"use client"

import { Slot } from "radix-ui"
import * as React from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * A desktop icon: a 32×32 drawing over a name on a white label.
 *
 * - Selected: the drawing darkens and the label inverts; the icon gets
 *   aria-current="true" and data-selected="true" (for forced colours).
 * - As a button (no `href`): a single click selects, a double click opens
 *   (`onOpen`). On the keyboard Space selects and Enter or ⌘/Ctrl+↓
 *   opens. A screen-reader "click" (a click event with no key and no
 *   pointer behind it) opens straight away, since those users cannot
 *   double-click.
 * - As a link (`href`, or `asChild` with your router's link): a single
 *   click selects and navigates, like a plain link; Space selects.
 * - The name wraps between words only, never inside one.
 *
 * Inside a <Desktop>, selection is shared so the rubber band and clicks on
 * the empty desktop work; outside one the icon keeps its own state.
 */

type DesktopSelection = {
  selected: readonly string[]
  /** Select one icon; with `extend`, toggle it in the current selection. */
  select: (id: string, options?: { extend?: boolean }) => void
  setSelection: (ids: string[]) => void
  clear: () => void
}

const DesktopSelectionContext = React.createContext<DesktopSelection | null>(null)

function useDesktopSelection() {
  return React.useContext(DesktopSelectionContext)
}

type DesktopIconProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** The drawing, 32×32 (a <Bitmap> or an <svg>). */
  icon: React.ReactNode
  /** The name under the icon. */
  label: React.ReactNode
  /** Stable id for selection; defaults to a generated one. */
  value?: string
  /** Controlled selection (overrides the desktop). */
  selected?: boolean
  defaultSelected?: boolean
  onSelectedChange?: (selected: boolean) => void
  /** Double click, Enter, ⌘/Ctrl+↓ or an assistive-technology click. Ignored for links. */
  onOpen?: () => void
  /** Render a plain link instead of a button. */
  href?: string
  target?: string
  rel?: string
  /** Merge onto your own link element, e.g. next/link. */
  asChild?: boolean
  children?: React.ReactNode
}

const iconClassName = cn(
  "group/icon relative inline-flex min-h-11 w-24 shrink-0 cursor-default flex-col items-center gap-1 p-1",
  "border-0 bg-transparent text-ink no-underline select-none [-webkit-tap-highlight-color:transparent]",
  "focus-visible:outline-hidden",
)

function DesktopIcon({
  icon,
  label,
  value,
  selected: selectedProp,
  defaultSelected = false,
  onSelectedChange,
  onOpen,
  href,
  target,
  rel,
  asChild = false,
  className,
  onClick,
  onDoubleClick,
  onKeyDown,
  onKeyUp,
  children,
  ...props
}: DesktopIconProps) {
  const generatedId = React.useId()
  const id = value ?? generatedId
  const selection = useDesktopSelection()
  const [localSelected, setLocalSelected] = React.useState(defaultSelected)
  const selected = selectedProp ?? (selection ? selection.selected.includes(id) : localSelected)

  const select = (extend: boolean) => {
    const next = extend ? !selected : true
    if (selection) selection.select(id, { extend })
    else setLocalSelected(next)
    if (next !== selected) onSelectedChange?.(next)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>, open: () => void) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === " ") {
      // Space selects (and must not activate the button or scroll the page).
      event.preventDefault()
      select(event.shiftKey || event.metaKey)
    } else if (event.key === "ArrowDown" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      select(false)
      open()
    }
  }

  const handleKeyUp = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyUp?.(event)
    // Firefox activates a button on Space keyup; keydown's preventDefault is not enough there.
    if (event.key === " ") event.preventDefault()
  }

  const content = (
    <>
      <span
        data-slot="desktop-icon-image"
        aria-hidden="true"
        data-s7-selected-icon=""
        className="grid size-8 shrink-0 place-items-center [&>svg]:max-h-8 [&>svg]:max-w-8"
      >
        {icon}
      </span>
      <span
        data-slot="desktop-icon-label"
        className={cn(
          "max-w-[7.5rem] bg-paper px-1 text-center font-text type-ui break-normal hyphens-none text-ink",
          "group-data-[selected=true]/icon:bg-ink group-data-[selected=true]/icon:text-paper",
          "group-active/icon:bg-ink group-active/icon:text-paper",
          "group-focus-visible/icon:shadow-[0_0_0_1px_var(--s7-white,#fff),0_0_0_3px_var(--s7-black,#000)]",
        )}
      >
        {label}
        <PixelSnap />
      </span>
    </>
  )

  const shared = {
    "data-slot": "desktop-icon",
    "data-icon-id": id,
    "data-selected": selected ? "true" : undefined,
    "aria-current": selected ? ("true" as const) : undefined,
    className: cn(iconClassName, className),
    ...props,
  }

  if (asChild || href !== undefined) {
    const Comp = asChild ? Slot.Root : "a"
    return (
      <Comp
        {...shared}
        href={href}
        target={target}
        rel={rel}
        onClick={(event: React.MouseEvent<HTMLElement>) => {
          onClick?.(event)
          if (!event.defaultPrevented) select(false)
        }}
        onDoubleClick={onDoubleClick}
        onKeyDown={(event: React.KeyboardEvent<HTMLElement>) =>
          handleKeyDown(event, () => (event.currentTarget as HTMLElement).click())
        }
        onKeyUp={handleKeyUp}
      >
        {content}
        {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      </Comp>
    )
  }

  return (
    <button
      type="button"
      {...shared}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        // detail 0 is Enter or an assistive-technology click (no pointer, no
        // key); both open. Space never gets here: it selects on keydown.
        if (event.detail === 0) {
          select(false)
          onOpen?.()
          return
        }
        select(event.shiftKey || event.metaKey)
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event)
        if (!event.defaultPrevented) onOpen?.()
      }}
      onKeyDown={(event) => handleKeyDown(event, () => onOpen?.())}
      onKeyUp={handleKeyUp}
    >
      {content}
      {children}
    </button>
  )
}

export { DesktopIcon, DesktopSelectionContext, useDesktopSelection, type DesktopIconProps, type DesktopSelection }
