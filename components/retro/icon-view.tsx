"use client"

import * as React from "react"

import {
  FileLabelDot,
  fileLabelClass,
  fileLabelName,
  type FileLabel,
  type FileLabelNames,
} from "@/components/retro/file-label"
import { matchTypeahead, typeaheadInput, type FileViewLinkComponent, type FileViewLinkProps } from "@/lib/file-view"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * Finder icon view: a grid of 32×32 icons with their names underneath.
 *
 * - One selection. A selected item has its icon darkened and only its
 *   name inverted, as in System 7.
 * - Names stay on one centred line; long names are truncated with an
 *   ellipsis (the full name is in a tooltip and in the accessible name).
 * - A label tints the icon. Since colour alone says nothing to a screen
 *   reader, the label name is added to the item's text (", Hot"); pass
 *   `labelDots` to also show a label dot before the name.
 * - Items are real links (`href`) or buttons. Pass your router's link
 *   component as `linkAs` (Next.js `Link`, Inertia `Link`, …).
 * - Keyboard: the view is one Tab stop (roving tabindex). Arrow keys move
 *   through the grid, Home/End jump to the ends, and typing a name jumps
 *   to it ("re" → Read Me). Enter follows a link; on a button, Enter
 *   or ⌘/Ctrl+↓ opens (`onOpen`) and Space selects. Double-click opens.
 *
 * Why a list of links and not role="listbox" or role="grid": an option
 * cannot contain a link, and role="option" on an <a> strips its link
 * semantics (screen readers stop announcing it as a link, "open in new
 * tab" and the link list stop working). A grid needs fixed rows, but the
 * column count here follows the width. So the view stays a plain <ul> of
 * links/buttons — every item works in browse mode and in the links list —
 * and the selected one carries aria-current ("page" for links by default,
 * "true" for buttons) instead of aria-selected/aria-pressed. The arrow
 * keys are an enhancement on top, not a requirement.
 */

type IconViewItem = {
  id: string
  name: string
  /** A 32×32 icon, e.g. `<FolderIcon />`. */
  icon: React.ReactNode
  href?: string
  /** Tints the icon in the label colour and adds the label name for screen readers. */
  label?: FileLabel
}

type IconViewProps = Omit<React.ComponentProps<"ul">, "children" | "onSelect"> & {
  items: readonly IconViewItem[]
  /** Controlled selection. For links, pass the id of the current page. */
  selectedId?: string | null
  defaultSelectedId?: string | null
  onSelectedIdChange?: (id: string | null) => void
  /** Double-click, Enter or ⌘/Ctrl+↓ on a button item. */
  onOpen?: (item: IconViewItem) => void
  linkAs?: FileViewLinkComponent
  /** aria-current value on the selected link. Buttons always use "true". */
  current?: "page" | "location" | "true"
  /** Renamed labels, as in the Labels control panel. */
  labelNames?: FileLabelNames
  /** Show a label dot before the name as well as the tint. */
  labelDots?: boolean
}

/** Nearest item in the row above/below, by horizontal centre. */
function verticalNeighbour(nodes: HTMLElement[], from: HTMLElement, direction: 1 | -1) {
  const origin = from.getBoundingClientRect()
  const centre = origin.left + origin.width / 2
  const rows = nodes
    .map((node) => ({ node, rect: node.getBoundingClientRect() }))
    .filter(({ rect }) => (direction === 1 ? rect.top > origin.top + 1 : rect.top < origin.top - 1))
  if (rows.length === 0) return undefined
  const rowTop =
    direction === 1 ? Math.min(...rows.map(({ rect }) => rect.top)) : Math.max(...rows.map(({ rect }) => rect.top))
  return rows
    .filter(({ rect }) => Math.abs(rect.top - rowTop) <= 1)
    .sort(
      (a, b) => Math.abs(a.rect.left + a.rect.width / 2 - centre) - Math.abs(b.rect.left + b.rect.width / 2 - centre),
    )[0]?.node
}

function IconView({
  items,
  selectedId: selectedIdProp,
  defaultSelectedId = null,
  onSelectedIdChange,
  onOpen,
  linkAs: LinkComponent = "a",
  current = "page",
  labelNames,
  labelDots = false,
  className,
  onKeyDown,
  onClick,
  ...props
}: IconViewProps) {
  const [innerSelected, setInnerSelected] = React.useState<string | null>(defaultSelectedId)
  const [focusId, setFocusId] = React.useState<string | null>(null)
  const typeahead = React.useRef({ text: "", time: 0 })

  const requested = selectedIdProp !== undefined ? selectedIdProp : innerSelected
  // A selection that was filtered away is no selection.
  const selectedId = items.some((item) => item.id === requested) ? requested : null
  const tabStopId = items.some((item) => item.id === focusId) ? focusId : (selectedId ?? items[0]?.id ?? null)
  const linksOnly = items.length > 0 && items.every((item) => item.href)

  const select = (id: string | null) => {
    if (id === selectedId) return
    if (selectedIdProp === undefined) setInnerSelected(id)
    onSelectedIdChange?.(id)
  }

  const nodesOf = (list: HTMLElement) => Array.from(list.querySelectorAll<HTMLElement>("[data-slot=icon-view-item]"))

  const moveTo = (node: HTMLElement | undefined) => {
    const id = node?.dataset.id
    const item = items.find((entry) => entry.id === id)
    if (!node || !item) return
    node.focus()
    setFocusId(item.id)
    // Buttons follow the Finder: moving selects. Links only move focus.
    if (!item.href) select(item.id)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-slot=icon-view-item]")
    if (!target) return
    const nodes = nodesOf(event.currentTarget)
    const index = nodes.indexOf(target)
    const item = items.find((entry) => entry.id === target.dataset.id)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"

    let next: HTMLElement | undefined
    switch (event.key) {
      case "ArrowRight":
        next = nodes[index + (rtl ? -1 : 1)]
        break
      case "ArrowLeft":
        next = nodes[index + (rtl ? 1 : -1)]
        break
      case "ArrowDown":
        if (event.metaKey || event.ctrlKey) {
          event.preventDefault()
          if (item?.href) target.click()
          else if (item) onOpen?.(item)
          return
        }
        next = verticalNeighbour(nodes, target, 1)
        break
      case "ArrowUp":
        next = verticalNeighbour(nodes, target, -1)
        break
      case "Home":
        next = nodes[0]
        break
      case "End":
        next = nodes.at(-1)
        break
      case "Enter":
        if (item && !item.href && onOpen) {
          event.preventDefault()
          select(item.id)
          onOpen(item)
        }
        return
      default: {
        const text = typeaheadInput(typeahead.current, event)
        if (text === null) return
        event.preventDefault()
        const match = matchTypeahead(items, text)
        if (match) next = nodes.find((node) => node.dataset.id === match.id)
      }
    }
    if (next || event.key.startsWith("Arrow") || event.key === "Home" || event.key === "End") {
      event.preventDefault()
      moveTo(next)
    }
  }

  return (
    <ul
      // Safari drops list semantics from list-none lists unless the role is explicit.
      role="list"
      data-slot="icon-view"
      className={cn(
        "m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] content-start gap-x-2 gap-y-4 p-4",
        className,
      )}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        onClick?.(event)
        // Clicking the background deselects, as on the desktop (buttons only:
        // for links the selection is the current page).
        if (event.target === event.currentTarget && !linksOnly && !event.defaultPrevented) select(null)
      }}
      {...props}
    >
      {items.map((item) => {
        const selected = item.id === selectedId
        const label = item.label && item.label !== "none" ? item.label : undefined
        const shared = {
          "data-slot": "icon-view-item",
          "data-id": item.id,
          "data-selected": selected ? "true" : undefined,
          tabIndex: item.id === tabStopId ? 0 : -1,
          onFocus: () => setFocusId(item.id),
          className: cn(
            "group/item flex w-full min-w-0 cursor-default flex-col items-center gap-1 border-0 bg-transparent px-1 pt-1 pb-0.5 text-ink no-underline",
            "focus-visible:outline-offset-0",
          ),
        }
        const content = (
          <>
            <span
              aria-hidden="true"
              data-s7-selected-icon=""
              className={cn("grid size-8 place-items-center text-ink", label && fileLabelClass(label))}
            >
              {item.icon}
            </span>
            <span className="flex max-w-full min-w-0 items-center gap-1">
              {labelDots && label && <FileLabelDot label={label} aria-hidden className="shrink-0" />}
              <span
                data-slot="icon-view-label"
                // Tooltip for truncated names; the full name is the accessible name anyway.
                title={item.name}
                className={cn(
                  "min-w-0 truncate px-1 text-center font-text type-ui whitespace-nowrap",
                  "group-data-[selected=true]/item:bg-highlight group-data-[selected=true]/item:text-highlight-foreground",
                )}
              >
                {item.name}
                <PixelSnap />
              </span>
              {label && <span className="sr-only">, {fileLabelName(label, labelNames)}</span>}
            </span>
          </>
        )

        return (
          <li key={item.id} className="flex min-w-0 justify-center">
            {item.href ? (
              <LinkComponent
                {...shared}
                href={item.href}
                aria-current={selected ? current : undefined}
                onClick={() => select(item.id)}
              >
                {content}
              </LinkComponent>
            ) : (
              <button
                type="button"
                {...shared}
                aria-current={selected ? "true" : undefined}
                onClick={() => select(item.id)}
                onDoubleClick={() => onOpen?.(item)}
              >
                {content}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export { IconView, type IconViewItem, type IconViewProps, type FileViewLinkComponent, type FileViewLinkProps }
