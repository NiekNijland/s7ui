"use client"

import * as React from "react"

import {
  FileLabelDot,
  fileLabelIndex,
  fileLabelName,
  type FileLabel,
  type FileLabelNames,
} from "@/components/retro/file-label"
import { Bitmap } from "@/components/ui/bitmap"
import {
  fileViewCollator,
  matchTypeahead,
  typeaheadInput,
  type FileViewLinkComponent,
  type FileViewLinkProps,
} from "@/lib/file-view"
import { cn } from "@/lib/utils"

/*
 * Finder list view as a real <table>.
 *
 * - Column titles are buttons; the sorted column's title is underlined
 *   and its <th> carries aria-sort. Click to sort, click again to reverse.
 * - The name cell holds a link (`href`, rendered with `linkAs`) or a
 *   button, with a 16px icon. A selected row inverts only its name.
 * - Rows with `children` get a disclosure triangle (hollow ▸ / ▾) for the
 *   mouse; the name itself carries aria-expanded and the arrow keys open
 *   and close the group, so the triangle is not a Tab stop. Children are
 *   sorted within their group and indented 16px per level.
 * - Keyboard: the names are one Tab stop (roving tabindex). ↑/↓, Home/End
 *   move; → opens a group (or steps into it), ← closes it (or steps out);
 *   typing a name jumps to it. Enter follows a link or opens a button row.
 * - Rows are `--s7-row-height` tall (18px, taller on coarse pointers or
 *   with comfortable density).
 * - The name column keeps a minimum width (`minNameWidth`), so in a
 *   narrow window the table grows wider than the window and scrolls
 *   sideways; FileWindow shows both scroll bars and a grow box for that.
 *   Under 640px the columns marked `hideOnMobile` and the header row go
 *   (the titles stay for screen readers) and long names truncate instead.
 *   The table never scrolls by itself: put it in a Window or page that does.
 */

type ListViewRow<Data = unknown> = {
  id: string
  name: string
  /** A 16×16 icon, e.g. `<FolderIcon size={16} />`. */
  icon?: React.ReactNode
  href?: string
  label?: FileLabel
  /** Your own fields, read by the column `cell` and `sortValue` functions. */
  data?: Data
  /** Makes this a group row with a disclosure triangle. */
  children?: readonly ListViewRow<Data>[]
}

type SortValue = string | number | null | undefined

type ListViewColumn<Data = unknown> = {
  id: string
  header: string
  cell: (row: ListViewRow<Data>) => React.ReactNode
  /** Makes the column sortable. Empty values sort last. */
  sortValue?: (row: ListViewRow<Data>) => SortValue
  /** Direction of the first click; the Finder sorted sizes and dates newest/largest first. */
  defaultDirection?: SortDirection
  align?: "start" | "end"
  hideOnMobile?: boolean
  className?: string
}

type SortDirection = "ascending" | "descending"
type ListViewSort = { column: string; direction: SortDirection }

type ListViewProps<Data = unknown> = Omit<React.ComponentProps<"table">, "children" | "onSelect"> & {
  rows: readonly ListViewRow<Data>[]
  columns?: readonly ListViewColumn<Data>[]
  sort?: ListViewSort
  defaultSort?: ListViewSort
  onSortChange?: (sort: ListViewSort) => void
  selectedId?: string | null
  defaultSelectedId?: string | null
  onSelectedIdChange?: (id: string | null) => void
  /** Double-click, Enter or ⌘/Ctrl+↓ on a button row. */
  onOpen?: (row: ListViewRow<Data>) => void
  expandedIds?: readonly string[]
  defaultExpandedIds?: readonly string[]
  onExpandedIdsChange?: (ids: string[]) => void
  /** Show a Label column (dot and name; dot only on small screens). */
  showLabels?: boolean
  labelNames?: FileLabelNames
  nameHeader?: string
  labelHeader?: string
  linkAs?: FileViewLinkComponent
  /** aria-current value on the selected link. Buttons always use "true". */
  current?: "page" | "location" | "true"
  /** Narrowest the name column gets before the table scrolls sideways (any CSS length). */
  minNameWidth?: string
}

type VisibleRow<Data> = {
  row: ListViewRow<Data>
  depth: number
  parentId: string | null
  expanded: boolean
}

const INDENT = 16

// Original hollow disclosure triangles, 11px, centred in a 16px box.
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
const TRIANGLE_DOWN = ["###########", ".#ooooooo#.", "..#ooooo#..", "...#ooo#...", "....#o#....", ".....#....."]

function compareValues(a: SortValue, b: SortValue) {
  const emptyA = a === null || a === undefined || a === ""
  const emptyB = b === null || b === undefined || b === ""
  if (emptyA || emptyB) return emptyA === emptyB ? 0 : emptyA ? 1 : -1
  if (typeof a === "number" && typeof b === "number") return a - b
  return fileViewCollator.compare(String(a), String(b))
}

function ListView<Data = unknown>({
  rows,
  columns = [],
  sort: sortProp,
  defaultSort = { column: "name", direction: "ascending" },
  onSortChange,
  selectedId: selectedIdProp,
  defaultSelectedId = null,
  onSelectedIdChange,
  onOpen,
  expandedIds: expandedProp,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  showLabels = false,
  labelNames,
  nameHeader = "Name",
  labelHeader = "Label",
  linkAs: LinkComponent = "a",
  current = "page",
  minNameWidth = "10rem",
  className,
  onKeyDown,
  ...props
}: ListViewProps<Data>) {
  const [innerSort, setInnerSort] = React.useState(defaultSort)
  const [innerSelected, setInnerSelected] = React.useState<string | null>(defaultSelectedId)
  const [innerExpanded, setInnerExpanded] = React.useState<readonly string[]>(defaultExpandedIds)
  const [focusId, setFocusId] = React.useState<string | null>(null)
  const typeahead = React.useRef({ text: "", time: 0 })

  const sort = sortProp ?? innerSort
  const selectedId = selectedIdProp !== undefined ? selectedIdProp : innerSelected
  const expanded = expandedProp ?? innerExpanded
  const hasGroups = rows.some((row) => row.children)

  const sortValueOf = (columnId: string): ((row: ListViewRow<Data>) => SortValue) | undefined => {
    if (columnId === "name") return (row) => row.name
    if (columnId === "label") return (row) => (row.label && row.label !== "none" ? fileLabelIndex(row.label) : null)
    return columns.find((column) => column.id === columnId)?.sortValue
  }

  // Flatten the open part of the tree, sorting each level on its own.
  const visible: VisibleRow<Data>[] = []
  const sortKey = sortValueOf(sort.column) ?? ((row: ListViewRow<Data>) => row.name)
  const sign = sort.direction === "ascending" ? 1 : -1
  const walk = (level: readonly ListViewRow<Data>[], depth: number, parentId: string | null) => {
    const ordered = [...level].sort((a, b) => {
      const va = sortKey(a)
      const vb = sortKey(b)
      const empty = (value: SortValue) => value === null || value === undefined || value === ""
      // Empty values stay last in both directions.
      if (empty(va) || empty(vb)) return compareValues(va, vb)
      return sign * compareValues(va, vb)
    })
    for (const row of ordered) {
      const open = Boolean(row.children) && expanded.includes(row.id)
      visible.push({ row, depth, parentId, expanded: open })
      if (open && row.children) walk(row.children, depth + 1, row.id)
    }
  }
  walk(rows, 0, null)

  const tabStopId = visible.some((entry) => entry.row.id === focusId)
    ? focusId
    : visible.some((entry) => entry.row.id === selectedId)
      ? selectedId
      : (visible[0]?.row.id ?? null)

  const select = (id: string | null) => {
    if (id === selectedId) return
    if (selectedIdProp === undefined) setInnerSelected(id)
    onSelectedIdChange?.(id)
  }

  const setExpanded = (id: string, open: boolean) => {
    if (expanded.includes(id) === open) return
    const next = open ? [...expanded, id] : expanded.filter((key) => key !== id)
    if (expandedProp === undefined) setInnerExpanded(next)
    onExpandedIdsChange?.(next)
  }

  const sortBy = (columnId: string, defaultDirection: SortDirection = "ascending") => {
    const next: ListViewSort =
      sort.column === columnId
        ? { column: columnId, direction: sort.direction === "ascending" ? "descending" : "ascending" }
        : { column: columnId, direction: defaultDirection }
    if (sortProp === undefined) setInnerSort(next)
    onSortChange?.(next)
  }

  const focusRow = (table: HTMLTableElement, id: string | undefined) => {
    if (!id) return
    const node = table.querySelector<HTMLElement>(`[data-slot=list-view-item][data-id="${CSS.escape(id)}"]`)
    const entry = visible.find((item) => item.row.id === id)
    if (!node || !entry) return
    node.focus()
    setFocusId(id)
    if (!entry.row.href) select(id)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-slot=list-view-item]")
    if (!target) return
    const index = visible.findIndex((entry) => entry.row.id === target.dataset.id)
    const entry = visible[index]
    if (!entry) return
    const table = event.currentTarget
    const handled = () => event.preventDefault()

    switch (event.key) {
      case "ArrowDown":
        handled()
        if (event.metaKey || event.ctrlKey) {
          if (entry.row.href) target.click()
          else onOpen?.(entry.row)
          return
        }
        return focusRow(table, visible[index + 1]?.row.id)
      case "ArrowUp":
        handled()
        return focusRow(table, visible[index - 1]?.row.id)
      case "Home":
        handled()
        return focusRow(table, visible[0]?.row.id)
      case "End":
        handled()
        return focusRow(table, visible.at(-1)?.row.id)
      case "ArrowRight":
        if (!entry.row.children) return
        handled()
        if (!entry.expanded) return setExpanded(entry.row.id, true)
        {
          const child = visible[index + 1]
          return focusRow(table, child && child.depth > entry.depth ? child.row.id : undefined)
        }
      case "ArrowLeft":
        if (entry.expanded) {
          handled()
          return setExpanded(entry.row.id, false)
        }
        if (entry.parentId) {
          handled()
          return focusRow(table, entry.parentId)
        }
        return
      case "Enter":
        if (!entry.row.href && onOpen) {
          handled()
          select(entry.row.id)
          onOpen(entry.row)
        }
        return
      default: {
        const text = typeaheadInput(typeahead.current, event)
        if (text === null) return
        handled()
        const match = matchTypeahead(
          visible.map((item) => item.row),
          text,
        )
        focusRow(table, match?.id)
      }
    }
  }

  const headerCell = ({
    id,
    title,
    sortable,
    align = "start",
    defaultDirection,
    hideOnMobile,
  }: {
    id: string
    title: string
    sortable: boolean
    align?: "start" | "end"
    defaultDirection?: SortDirection
    hideOnMobile?: boolean
  }) => {
    const sorted = sort.column === id
    return (
      <th
        key={id}
        scope="col"
        aria-sort={sorted ? sort.direction : undefined}
        className={cn(
          "h-(--s7-row-height) px-2 py-0 align-middle font-normal whitespace-nowrap",
          align === "end" ? "text-right" : "text-left",
          hideOnMobile && "max-sm:hidden",
        )}
      >
        {sortable ? (
          <>
            <button
              type="button"
              onClick={() => sortBy(id, defaultDirection)}
              className={cn(
                "relative cursor-default border-0 bg-transparent px-0.5 py-0 font-text type-ui text-ink active:bg-ink active:text-paper max-sm:hidden",
                // At least a 24×24 target around the 16px-high title.
                "before:absolute before:top-1/2 before:left-1/2 before:h-6 before:w-[max(100%,1.5rem)] before:-translate-1/2 before:content-['']",
                "pointer-coarse:before:h-11 pointer-coarse:before:w-[max(100%,2.75rem)]",
                "focus-visible:outline-offset-0",
                sorted && "underline underline-offset-2",
              )}
            >
              {title}
            </button>
            <span className="hidden max-sm:inline">{title}</span>
          </>
        ) : (
          <span className="px-0.5 font-text type-ui">{title}</span>
        )}
      </th>
    )
  }

  return (
    <table
      data-slot="list-view"
      className={cn("w-full border-collapse font-text type-ui text-ink", className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <thead className="max-sm:sr-only">
        <tr className="border-b border-ink">
          {headerCell({ id: "name", title: nameHeader, sortable: true })}
          {showLabels && headerCell({ id: "label", title: labelHeader, sortable: true })}
          {columns.map((column) =>
            headerCell({
              id: column.id,
              title: column.header,
              sortable: Boolean(column.sortValue),
              align: column.align,
              defaultDirection: column.defaultDirection,
              hideOnMobile: column.hideOnMobile,
            }),
          )}
        </tr>
      </thead>
      <tbody>
        {visible.map(({ row, depth, expanded: open }) => {
          const selected = row.id === selectedId
          const control = {
            "data-slot": "list-view-item",
            "data-id": row.id,
            "data-selected": selected ? "true" : undefined,
            tabIndex: row.id === tabStopId ? 0 : -1,
            "aria-expanded": row.children ? open : undefined,
            onFocus: () => setFocusId(row.id),
            className:
              "group/item flex min-w-0 cursor-default items-center gap-1.5 border-0 bg-transparent p-0 text-left font-text type-ui text-ink no-underline focus-visible:outline-offset-0",
          }
          const content = (
            <>
              {row.icon && (
                <span
                  aria-hidden="true"
                  className="grid size-4 shrink-0 place-items-center group-data-[selected=true]/item:brightness-50"
                >
                  {row.icon}
                </span>
              )}
              <span
                data-slot="list-view-label"
                className="truncate px-0.5 group-data-[selected=true]/item:bg-highlight group-data-[selected=true]/item:text-highlight-foreground"
              >
                {row.name}
              </span>
            </>
          )

          return (
            <tr key={row.id} data-depth={depth} className="h-(--s7-row-height)">
              <td
                className="w-full max-w-0 min-w-(--finder-name-min) px-2 py-0 align-middle max-sm:min-w-0"
                style={{ "--finder-name-min": minNameWidth } as React.CSSProperties}
              >
                <div className="flex items-center" style={{ paddingInlineStart: depth * INDENT }}>
                  {hasGroups &&
                    (row.children ? (
                      <button
                        type="button"
                        // The arrow keys open and close groups from the name, so
                        // the triangle is for the mouse and stays out of the Tab order.
                        tabIndex={-1}
                        aria-expanded={open}
                        aria-label={row.name}
                        onClick={() => setExpanded(row.id, !open)}
                        className="relative mr-1 grid size-4 shrink-0 cursor-default place-items-center border-0 bg-transparent p-0 text-ink before:absolute before:-inset-1 before:content-[''] focus-visible:outline-offset-0 pointer-coarse:before:-inset-3.5"
                      >
                        <Bitmap rows={open ? TRIANGLE_DOWN : TRIANGLE_RIGHT} />
                      </button>
                    ) : (
                      <span aria-hidden="true" className="mr-1 size-4 shrink-0" />
                    ))}
                  {row.href ? (
                    <LinkComponent
                      {...control}
                      href={row.href}
                      aria-current={selected ? current : undefined}
                      onClick={() => select(row.id)}
                    >
                      {content}
                    </LinkComponent>
                  ) : (
                    <button
                      type="button"
                      {...control}
                      aria-current={selected ? "true" : undefined}
                      onClick={() => select(row.id)}
                      onDoubleClick={() => onOpen?.(row)}
                    >
                      {content}
                    </button>
                  )}
                </div>
              </td>
              {showLabels && (
                <td className="px-2 py-0 align-middle whitespace-nowrap">
                  {row.label && row.label !== "none" && (
                    <span className="inline-flex items-center gap-1.5">
                      <FileLabelDot label={row.label} aria-hidden />
                      <span className="max-sm:sr-only">{fileLabelName(row.label, labelNames)}</span>
                    </span>
                  )}
                </td>
              )}
              {columns.map((column) => (
                <td
                  key={column.id}
                  className={cn(
                    "px-2 py-0 align-middle whitespace-nowrap",
                    column.align === "end" && "text-right tabular-nums",
                    column.hideOnMobile && "max-sm:hidden",
                    column.className,
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export {
  ListView,
  type ListViewColumn,
  type ListViewRow,
  type ListViewSort,
  type ListViewProps,
  type FileViewLinkComponent,
  type FileViewLinkProps,
}
