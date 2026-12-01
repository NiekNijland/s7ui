"use client"

import * as React from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { ScrollArea } from "@/components/ui/scroll-area"
import { matchTypeahead, typeaheadInput } from "@/lib/file-view"
import { cn } from "@/lib/utils"

/*
 * The classic scrolling list (the one in file dialogs, the DevicePicker and
 * font pickers): a 1px-framed box with a vertical scroll bar, rows of
 * `--s7-row-height` in the text face, an optional 16px icon per row.
 * A selected row inverts as a whole, icon and all (the icon keeps ink
 * and is inverted with a filter, so its white pixels turn black).
 *
 * - ARIA listbox: the list is one Tab stop and points at the active row
 *   with aria-activedescendant. Rows carry aria-selected, which
 *   globals.css maps to Highlight in forced colours.
 * - Single or multiple selection. Multiple: Shift-click and Shift+arrows
 *   extend from the anchor, ⌘/Ctrl-click toggles one row, dragging
 *   sweeps a range, ⌘/Ctrl+A selects all, Space toggles the active row,
 *   and on touch a tap toggles (a single-pointer alternative to the
 *   modifier keys).
 * - Keyboard: ↑/↓, Home/End, PageUp/PageDown; typing a name jumps to it.
 *   Enter, ⌘/Ctrl+↓ and double-click open the row (`onOpen`).
 * - While the list has focus its frame gets a 2px outline, as the active
 *   list of a dialog did; with the keyboard, a dotted line also marks the
 *   active row.
 *
 * - `layout="icons"`: a column of 32×32 icons with the name underneath (the
 *   device-type column of a device chooser). The selected icon darkens and
 *   only its name inverts; ←/→ step too.
 *
 * `className` styles the frame (give it a height or use `visibleRows`);
 * every other prop goes to the element with role="listbox", so pass
 * `aria-label` or `aria-labelledby` there.
 */

type ListBoxItem = {
  id: string
  name: string
  /** A 16×16 icon (32×32 with `layout="icons"`), e.g. `<FolderIcon size={16} />`. */
  icon?: React.ReactNode
  disabled?: boolean
}

type ListBoxProps = Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange" | "onSelect"> & {
  items: readonly ListBoxItem[]
  selectionMode?: "single" | "multiple"
  /** Selected ids (controlled). One id at most in single mode. */
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
  /** Enter, ⌘/Ctrl+↓ or double-click on an enabled row. */
  onOpen?: (item: ListBoxItem) => void
  /** Height in rows (frame included). Override it with `style={{ height }}`. */
  visibleRows?: number
  /** "rows" (default): 16px icon and name per row. "icons": 32×32 icon above the name. */
  layout?: "rows" | "icons"
  disabled?: boolean
  /** Shown when there are no items. */
  emptyLabel?: React.ReactNode
  viewportClassName?: string
}

type Move = "replace" | "extend"

function assignRef<T>(ref: React.Ref<T> | undefined, value: T) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

function ListBox({
  items,
  selectionMode = "single",
  value: valueProp,
  defaultValue = [],
  onValueChange,
  onOpen,
  visibleRows = 7,
  layout = "rows",
  disabled = false,
  emptyLabel,
  className,
  viewportClassName,
  style,
  ref,
  id,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onClick,
  onDoubleClick,
  onFocus,
  ...props
}: ListBoxProps) {
  const multiple = selectionMode === "multiple"
  const icons = layout === "icons"
  const autoId = React.useId()
  const baseId = id ?? autoId
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const [innerValue, setInnerValue] = React.useState<readonly string[]>(defaultValue)
  const [activeState, setActiveState] = React.useState<string | null>(null)
  const anchor = React.useRef<string | null>(null)
  const typeahead = React.useRef({ text: "", time: 0 })
  const drag = React.useRef<number | null>(null)
  const pressed = React.useRef<{ id: string; pointerType: string } | null>(null)

  const value = valueProp ?? innerValue
  const enabled = (item: ListBoxItem | undefined) => item !== undefined && !item.disabled && !disabled
  const indexOf = (itemId: string | null) => (itemId === null ? -1 : items.findIndex((item) => item.id === itemId))

  // The active row: the one last moved to, else the first selected, else the first enabled.
  const activeIndex = (() => {
    const own = indexOf(activeState)
    if (enabled(items[own])) return own
    const selected = items.findIndex((item) => value.includes(item.id) && enabled(item))
    if (selected !== -1) return selected
    return items.findIndex((item) => enabled(item))
  })()
  const activeItem = items[activeIndex]
  const optionId = (index: number) => `${baseId}-option-${index}`

  const commit = (next: string[]) => {
    if (next.length === value.length && next.every((key, index) => key === value[index])) return
    if (valueProp === undefined) setInnerValue(next)
    onValueChange?.(next)
  }

  const rangeIds = (from: number, to: number) =>
    items
      .slice(Math.min(from, to), Math.max(from, to) + 1)
      .filter((item) => enabled(item))
      .map((item) => item.id)

  const moveTo = (index: number, mode: Move) => {
    const item = items[index]
    if (!enabled(item)) return
    setActiveState(item.id)
    if (mode === "extend" && multiple) {
      // No anchor yet (or it is gone): extend from the row that was active.
      let from = indexOf(anchor.current)
      if (from === -1) {
        from = activeIndex === -1 ? index : activeIndex
        anchor.current = items[from].id
      }
      commit(rangeIds(from, index))
    } else {
      anchor.current = item.id
      commit([item.id])
    }
  }

  const toggle = (index: number) => {
    const item = items[index]
    if (!enabled(item)) return
    setActiveState(item.id)
    anchor.current = item.id
    if (!multiple) return commit([item.id])
    commit(value.includes(item.id) ? value.filter((key) => key !== item.id) : [...value, item.id])
  }

  /** Next enabled row from `from`, `step` rows away (clamped to the ends). */
  const findEnabled = (from: number, step: number) => {
    const direction = Math.sign(step) || 1
    let target = Math.max(0, Math.min(items.length - 1, from + step))
    while (target >= 0 && target < items.length && !enabled(items[target])) target += direction
    if (enabled(items[target])) return target
    // Nothing that way: fall back to the nearest enabled row the other way.
    target = Math.max(0, Math.min(items.length - 1, from + step))
    while (target >= 0 && target < items.length && !enabled(items[target])) target -= direction
    return enabled(items[target]) ? target : -1
  }

  const pageSize = () => {
    const list = listRef.current
    const viewport = list?.closest<HTMLElement>("[data-slot=scroll-area-viewport]")
    const row = list?.querySelector<HTMLElement>("[role=option]")
    if (!viewport || !row || row.offsetHeight === 0) return visibleRows - 1
    return Math.max(1, Math.floor(viewport.clientHeight / row.offsetHeight) - 1)
  }

  // Keep the active row in view (inside the list only, never the page).
  const activeId = activeItem?.id
  React.useEffect(() => {
    const list = listRef.current
    if (!list || activeIndex < 0) return
    const option = list.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    const viewport = list.closest<HTMLElement>("[data-slot=scroll-area-viewport]")
    if (!option || !viewport) return
    const row = option.getBoundingClientRect()
    const view = viewport.getBoundingClientRect()
    if (row.top < view.top) viewport.scrollTop -= view.top - row.top
    else if (row.bottom > view.bottom) viewport.scrollTop += row.bottom - view.bottom
  }, [activeId, activeIndex])

  const open = (index: number) => {
    const item = items[index]
    if (!enabled(item)) return
    onOpen?.(item)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || disabled || items.length === 0) return
    const mode: Move = event.shiftKey ? "extend" : "replace"
    const command = event.metaKey || event.ctrlKey
    const from = activeIndex
    const handled = () => event.preventDefault()

    // In the icon column, ←/→ step like ↓/↑.
    const key =
      icons && !command ? ({ ArrowRight: "ArrowDown", ArrowLeft: "ArrowUp" }[event.key] ?? event.key) : event.key
    switch (key) {
      case "ArrowDown":
        handled()
        if (command) return open(from)
        return moveTo(from === -1 ? findEnabled(-1, 1) : findEnabled(from, 1), mode)
      case "ArrowUp":
        if (command) return // ⌘↑ belongs to whoever holds the list (e.g. "parent folder").
        handled()
        return moveTo(from === -1 ? findEnabled(items.length, -1) : findEnabled(from, -1), mode)
      case "Home":
        handled()
        return moveTo(findEnabled(-1, 1), mode)
      case "End":
        handled()
        return moveTo(findEnabled(items.length, -1), mode)
      case "PageDown":
        handled()
        return moveTo(findEnabled(Math.max(from, 0), pageSize()), mode)
      case "PageUp":
        handled()
        return moveTo(findEnabled(Math.max(from, 0), -pageSize()), mode)
      case "Enter":
        if (from === -1) return
        handled()
        if (!value.includes(items[from].id)) moveTo(from, "replace")
        return open(from)
      default: {
        if (multiple && command && event.key.toLowerCase() === "a") {
          handled()
          return commit(items.filter((item) => enabled(item)).map((item) => item.id))
        }
        const text = typeaheadInput(typeahead.current, event)
        if (text !== null) {
          handled()
          const candidates = items.filter((item) => enabled(item))
          const match = matchTypeahead(candidates, text)
          if (match) moveTo(indexOf(match.id), "replace")
          return
        }
        if (event.key === " " && from !== -1) {
          handled()
          return multiple ? toggle(from) : moveTo(from, "replace")
        }
      }
    }
  }

  const optionAt = (target: EventTarget | null) => {
    const list = listRef.current
    const option = target instanceof Element ? target.closest<HTMLElement>("[role=option]") : null
    if (!list || !option || !list.contains(option)) return -1
    return Number(option.dataset.index)
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event)
    if (event.defaultPrevented || event.button !== 0 || disabled) return
    const index = optionAt(event.target)
    const item = items[index]
    pressed.current = null
    if (!enabled(item)) return
    pressed.current = { id: item.id, pointerType: event.pointerType }
    // Touch: select on the tap (click), so a swipe still scrolls the list.
    if (event.pointerType === "touch") return
    if (multiple && (event.metaKey || event.ctrlKey)) return toggle(index)
    moveTo(index, event.shiftKey ? "extend" : "replace")
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = event.pointerId
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event)
    if (drag.current !== event.pointerId) return
    const viewport = listRef.current?.closest<HTMLElement>("[data-slot=scroll-area-viewport]")
    const view = viewport?.getBoundingClientRect()
    let index = optionAt(document.elementFromPoint(event.clientX, event.clientY))
    // Dragging past the top or bottom edge walks the list one row per move.
    if (view && event.clientY < view.top) index = findEnabled(activeIndex, -1)
    else if (view && event.clientY > view.bottom) index = findEnabled(activeIndex, 1)
    if (index === -1 || index === activeIndex) return
    moveTo(index, multiple ? "extend" : "replace")
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current !== event.pointerId) return
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event)
    const press = pressed.current
    if (event.defaultPrevented || !press || press.pointerType !== "touch") return
    const index = indexOf(press.id)
    if (multiple) toggle(index)
    else moveTo(index, "replace")
  }

  const handleDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onDoubleClick?.(event)
    const press = pressed.current
    if (event.defaultPrevented || !press) return
    open(indexOf(press.id))
  }

  // A stable callback ref, so the forwarded ref is not detached and
  // re-attached on every render.
  const setListRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )

  return (
    <div
      data-slot="list-box"
      data-layout={layout}
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        "relative flex min-w-0 flex-col border border-ink bg-paper text-ink",
        // The active list of a dialog: a 2px outline, with a 2px gap.
        "has-[[data-slot=list-box-list]:focus]:outline-2 has-[[data-slot=list-box-list]:focus]:outline-offset-2 has-[[data-slot=list-box-list]:focus]:outline-ink has-[[data-slot=list-box-list]:focus]:outline-solid",
        disabled && "border-gray-mid text-gray-mid",
        className,
      )}
      style={{ height: `calc(var(--s7-row-height) * ${visibleRows} + 2px)`, ...style }}
    >
      <ScrollArea className="h-full min-h-0 flex-1" viewportClassName={viewportClassName}>
        <div
          ref={setListRef}
          id={baseId}
          role="listbox"
          data-slot="list-box-list"
          tabIndex={disabled ? -1 : 0}
          aria-multiselectable={multiple || undefined}
          aria-disabled={disabled || undefined}
          aria-activedescendant={activeIndex >= 0 && !disabled ? optionId(activeIndex) : undefined}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(event) => {
            onPointerUp?.(event)
            endDrag(event)
          }}
          onPointerCancel={(event) => {
            onPointerCancel?.(event)
            endDrag(event)
          }}
          onLostPointerCapture={(event) => {
            onLostPointerCapture?.(event)
            drag.current = null
          }}
          onClick={handleClick}
          onDoubleClick={handleDoubleClick}
          onFocus={onFocus}
          className={cn(
            "group/list min-h-full cursor-default font-text type-ui select-none focus-visible:outline-hidden",
            icons && "flex flex-col gap-2 px-1 py-2",
          )}
          {...props}
        >
          {items.map((item, index) => {
            const selected = value.includes(item.id)
            const optionProps = {
              id: optionId(index),
              role: "option",
              "data-slot": "list-box-item",
              "data-index": index,
              "data-active": index === activeIndex ? "" : undefined,
              "aria-selected": selected,
              "aria-disabled": item.disabled || undefined,
            } as const
            if (icons) {
              return (
                <div
                  key={item.id}
                  {...optionProps}
                  className="group/option flex flex-col items-center gap-0.5 text-center aria-disabled:text-gray-mid"
                >
                  <span
                    aria-hidden="true"
                    data-s7-selected-icon=""
                    className="grid size-8 place-items-center group-aria-disabled/option:opacity-50 [&>svg]:max-h-8 [&>svg]:max-w-8"
                  >
                    {item.icon}
                  </span>
                  <span
                    data-slot="list-box-item-label"
                    className={cn(
                      "max-w-full truncate px-0.5",
                      "group-aria-selected/option:bg-highlight group-aria-selected/option:text-highlight-foreground",
                      "group-focus-visible/list:group-data-active/option:outline-1 group-focus-visible/list:group-data-active/option:outline-offset-1 group-focus-visible/list:group-data-active/option:outline-ink group-focus-visible/list:group-data-active/option:outline-dotted",
                    )}
                  >
                    {item.name}
                    <PixelSnap />
                  </span>
                </div>
              )
            }
            return (
              <div
                key={item.id}
                {...optionProps}
                className={cn(
                  "group/option flex h-(--s7-row-height) items-center gap-1.5 px-1.5 whitespace-nowrap",
                  "aria-selected:bg-highlight aria-selected:text-highlight-foreground",
                  "aria-disabled:text-gray-mid",
                  "group-focus-visible/list:data-active:outline-1 group-focus-visible/list:data-active:-outline-offset-1 group-focus-visible/list:data-active:outline-current group-focus-visible/list:data-active:outline-dotted",
                )}
              >
                {item.icon && (
                  <span
                    aria-hidden="true"
                    className="grid size-4 shrink-0 place-items-center text-ink group-aria-disabled/option:text-gray-mid group-aria-selected/option:invert"
                  >
                    {item.icon}
                  </span>
                )}
                <span data-slot="list-box-item-label" className="truncate px-px">
                  {item.name}
                  <PixelSnap />
                </span>
              </div>
            )
          })}
        </div>
      </ScrollArea>
      {items.length === 0 && emptyLabel != null && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-(--s7-row-height) items-center px-1.5 font-text type-ui text-gray-dark">
          {emptyLabel}
        </div>
      )}
    </div>
  )
}

export { ListBox, type ListBoxItem, type ListBoxProps }
