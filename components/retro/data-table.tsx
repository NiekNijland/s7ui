"use client"

import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type CellData,
  type Column,
  type ColumnDef,
} from "@tanstack/react-table"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { PopupTriangleGlyph } from "@/components/ui/pixel-glyphs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

/*
 * A data table on TanStack Table v9, dressed as a Finder list.
 *
 * - Click a column title to sort (again to reverse, a third time to clear);
 *   the sorted title is underlined, carries aria-sort and a small triangle.
 * - A filter field searches every column (or only `filterColumn`).
 * - "Columns" opens a menu with a check mark per column that can hide.
 * - Check boxes select rows (Shift-click selects a range); the header box
 *   selects the page. A selected row inverts its first text cell.
 * - The footer reads "12 items · page 1 of 3" with Previous/Next push
 *   buttons; the count is announced politely when the filter changes it.
 *
 * Define columns with `createDataTableColumnHelper<Row>()` (TanStack's
 * column helper bound to these features). `meta.label` names a column in
 * the Columns menu; `meta.align: "end"` right-aligns numbers.
 */

type DataTableColumnMeta = {
  /** Name in the Columns menu (defaults to a string header, then the id). */
  label?: string
  align?: "start" | "end"
}

const dataTableFeatures = tableFeatures({
  columnMeta: metaHelper<DataTableColumnMeta>(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  columnVisibilityFeature,
  rowSelectionFeature,
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

type DataTableFeatures = typeof dataTableFeatures

/** A column for <DataTable>. Build them with createDataTableColumnHelper. */
type DataTableColumnDef<TData extends object> = ColumnDef<DataTableFeatures, TData, CellData>

/** TanStack's column helper, bound to DataTable's features. */
function createDataTableColumnHelper<TData extends object>() {
  return createColumnHelper<DataTableFeatures, TData>()
}

type DataTableLabels = {
  filter: string
  filterPlaceholder: string
  columns: string
  toggleColumns: string
  selectAll: string
  selectRow: string
  previous: string
  next: string
  noResults: string
  /** "12 items · page 1 of 3", plus "· 2 selected" when rows are checked. */
  summary: (info: { count: number; page: number; pageCount: number; selected: number }) => string
}

/** Row ids go into id and aria-labelledby (a space-separated list). */
const domSafe = (id: string) => id.replace(/\s+/g, "_")

const DEFAULT_LABELS: DataTableLabels = {
  filter: "Filter",
  filterPlaceholder: "Filter…",
  columns: "Columns",
  toggleColumns: "Show columns",
  selectAll: "Select all on this page",
  selectRow: "Select row",
  previous: "Previous",
  next: "Next",
  noResults: "No items.",
  summary: ({ count, page, pageCount, selected }) =>
    `${count} ${count === 1 ? "item" : "items"} · page ${page} of ${pageCount}${selected ? ` · ${selected} selected` : ""}`,
}

type DataTableProps<TData extends object> = Omit<React.ComponentProps<"div">, "children"> & {
  columns: readonly DataTableColumnDef<TData>[]
  data: readonly TData[]
  /** Stable row ids keep the selection across sorting and pages. Defaults to the index. */
  getRowId?: (row: TData, index: number) => string
  /** Column id the filter field searches. Omit to search every column. */
  filterColumn?: string
  /** Rows per page. */
  pageSize?: number
  /** Show the check box column. */
  selectable?: boolean
  /** Show the Columns menu. */
  columnToggle?: boolean
  /** Called with the selected rows whenever the selected ids change (not on mount). */
  onSelectionChange?: (rows: TData[]) => void
  labels?: Partial<DataTableLabels>
}

// A small sort direction triangle (7×4) next to the underlined title.
const SORT_UP = ["...#...", "..###..", ".#####.", "#######"]
const SORT_DOWN = [...SORT_UP].reverse()

function columnLabel(column: Column<DataTableFeatures, object, CellData>) {
  const meta = column.columnDef.meta as DataTableColumnMeta | undefined
  const header = column.columnDef.header
  return meta?.label ?? (typeof header === "string" ? header : column.id)
}

type DataTableColumnHeaderProps = Omit<React.ComponentProps<"button">, "children"> & {
  column: Column<DataTableFeatures, never, CellData>
  title: string
}

/**
 * A sortable column title: a flat button in the chrome face. The <th> it
 * sits in should carry aria-sort (DataTable sets it for you).
 */
function DataTableColumnHeader({ column, title, className, ...props }: DataTableColumnHeaderProps) {
  const sorted = column.getIsSorted()
  if (!column.getCanSort()) return <span className={cn("-mx-0.5 px-0.5", className)}>{title}</span>
  return (
    <button
      type="button"
      data-slot="data-table-column-header"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        "relative -mx-0.5 inline-flex cursor-default items-center gap-1 border-0 bg-transparent px-0.5 py-0 font-chrome type-chrome text-ink underline-offset-2 active:bg-ink active:text-paper",
        "before:absolute before:top-1/2 before:left-1/2 before:h-(--s7-target-size) before:w-[max(100%,var(--s7-target-size))] before:-translate-1/2 before:content-['']",
        "focus-visible:outline-offset-0",
        sorted && "underline",
        className,
      )}
      {...props}
    >
      {title}
      {sorted && <Bitmap rows={sorted === "asc" ? SORT_UP : SORT_DOWN} />}
    </button>
  )
}

function DataTable<TData extends object>({
  columns: columnsProp,
  data,
  getRowId,
  filterColumn,
  pageSize = 10,
  selectable = true,
  columnToggle = true,
  onSelectionChange,
  labels: labelsProp,
  className,
  ...props
}: DataTableProps<TData>) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const filterId = React.useId()
  // Row checkboxes are named "Select row" plus the row's first visible column ("Select row INV-1002").
  const rowIdBase = React.useId()

  const columns = React.useMemo<DataTableColumnDef<TData>[]>(() => {
    if (!selectable) return [...columnsProp]
    const select: DataTableColumnDef<TData> = {
      id: "select",
      enableSorting: false,
      enableHiding: false,
      enableGlobalFilter: false,
      header: ({ table }) => (
        <Checkbox
          aria-label={labels.selectAll}
          checked={
            table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false
          }
          onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          id={`${rowIdBase}-select-${domSafe(row.id)}`}
          aria-label={labels.selectRow}
          aria-labelledby={`${rowIdBase}-select-${domSafe(row.id)} ${rowIdBase}-name-${domSafe(row.id)}`}
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          // TanStack reads the new value and the Shift key from the event.
          onClick={(event) =>
            row.getToggleSelectedHandler()({ target: { checked: !row.getIsSelected() }, shiftKey: event.shiftKey })
          }
        />
      ),
    }
    return [select, ...columnsProp]
  }, [columnsProp, selectable, labels.selectAll, labels.selectRow, rowIdBase])

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    globalFilterFn: "includesString",
    isRowRangeSelectionEvent: (event) => Boolean((event as { shiftKey?: boolean }).shiftKey),
    initialState: { pagination: { pageIndex: 0, pageSize } },
  })

  const filterTarget = filterColumn ? table.getColumn(filterColumn) : undefined
  const filterValue = filterTarget
    ? String(filterTarget.getFilterValue() ?? "")
    : String(table.state.globalFilter ?? "")
  const selectedRows = table.getSelectedRowModel().rows
  const count = table.getFilteredRowModel().rows.length
  const pageCount = Math.max(1, table.getPageCount())
  const page = Math.min(pageCount, table.state.pagination.pageIndex + 1)

  const onSelectionChangeRef = React.useRef(onSelectionChange)
  const previousRef = React.useRef<HTMLButtonElement>(null)
  const nextRef = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange
  })
  const selectionKey = Object.keys(table.state.rowSelection ?? {})
    .filter((id) => table.state.rowSelection?.[id])
    .join("|")
  // Only when the selected ids change: not on mount (nor StrictMode's re-run).
  const reportedKey = React.useRef(selectionKey)
  React.useEffect(() => {
    if (reportedKey.current === selectionKey) return
    reportedKey.current = selectionKey
    onSelectionChangeRef.current?.(selectedRows.map((row) => row.original))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionKey])

  const hideable = table.getAllLeafColumns().filter((column) => column.getCanHide())

  return (
    <div data-slot="data-table" className={cn("flex w-full min-w-0 flex-col gap-2", className)} {...props}>
      <div data-slot="data-table-toolbar" className="flex flex-wrap items-center gap-2">
        <label htmlFor={filterId} className="sr-only">
          {labels.filter}
        </label>
        <Input
          id={filterId}
          type="search"
          value={filterValue}
          placeholder={labels.filterPlaceholder}
          onChange={(event) =>
            filterTarget ? filterTarget.setFilterValue(event.target.value) : table.setGlobalFilter(event.target.value)
          }
          className="w-full max-w-60 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {columnToggle && hideable.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger {...{ asChild: true }}>
              {/* A pop-up menu, like Select's box: square, 1px frame and shadow, triangle. */}
              <button
                type="button"
                className={cn(
                  "ml-auto flex h-[calc(var(--s7-control-height)-2px)] w-fit cursor-default items-center gap-3 border border-ink bg-paper px-2 font-chrome type-chrome whitespace-nowrap text-ink shadow-s7 select-none",
                  "data-[state=open]:bg-highlight data-[state=open]:text-highlight-foreground",
                  "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000),1px_1px_0_0_var(--s7-black,#000)] focus-visible:outline-hidden",
                  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
                )}
              >
                {labels.columns}
                <PopupTriangleGlyph />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{labels.toggleColumns}</DropdownMenuLabel>
              {hideable.map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(value === true)}
                  onSelect={(event) => event.preventDefault()}
                >
                  {columnLabel(column as unknown as Column<DataTableFeatures, object, CellData>)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="border border-ink bg-paper shadow-s7">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  const meta = header.column.columnDef.meta as DataTableColumnMeta | undefined
                  const definition = header.column.columnDef.header
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                      className={cn(meta?.align === "end" && "text-right")}
                    >
                      {header.isPlaceholder ? null : typeof definition === "string" ? (
                        <DataTableColumnHeader
                          column={header.column as unknown as DataTableColumnHeaderProps["column"]}
                          title={definition}
                        />
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => {
                const nameColumn = row.getVisibleCells().find((cell) => cell.column.id !== "select")?.column.id
                return (
                  <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                    {row.getVisibleCells().map((cell) => {
                      const meta = cell.column.columnDef.meta as DataTableColumnMeta | undefined
                      return (
                        <TableCell key={cell.id} className={cn(meta?.align === "end" && "text-right tabular-nums")}>
                          {cell.column.id === "select" ? (
                            <table.FlexRender cell={cell} />
                          ) : (
                            // Lets a selected row invert the text of its first column.
                            <span
                              id={cell.column.id === nameColumn ? `${rowIdBase}-name-${domSafe(row.id)}` : undefined}
                              data-slot="table-cell-text"
                              className="-mx-0.5 px-0.5"
                            >
                              <table.FlexRender cell={cell} />
                            </span>
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={table.getVisibleLeafColumns().length} className="h-16 text-center text-gray-dark">
                  {labels.noResults}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* The summary wraps on a narrow screen; Previous and Next stay side by side. */}
      <div data-slot="data-table-footer" className="flex items-center gap-2">
        <p aria-live="polite" className="m-0 min-w-0 flex-1 font-text type-ui text-ink">
          {labels.summary({ count, page, pageCount, selected: selectedRows.length })}
        </p>
        <Button
          ref={previousRef}
          size="sm"
          onClick={() => {
            // Landing on the first page disables Previous: keep focus on a button, not <body>.
            const lands = table.state.pagination.pageIndex - 1
            table.previousPage()
            if (lands <= 0) nextRef.current?.focus()
          }}
          disabled={!table.getCanPreviousPage()}
        >
          {labels.previous}
        </Button>
        <Button
          ref={nextRef}
          size="sm"
          onClick={() => {
            const lands = table.state.pagination.pageIndex + 1
            table.nextPage()
            if (lands >= table.getPageCount() - 1) previousRef.current?.focus()
          }}
          disabled={!table.getCanNextPage()}
        >
          {labels.next}
        </Button>
      </div>
    </div>
  )
}

export {
  DataTable,
  DataTableColumnHeader,
  createDataTableColumnHelper,
  dataTableFeatures,
  type DataTableColumnDef,
  type DataTableColumnHeaderProps,
  type DataTableColumnMeta,
  type DataTableFeatures,
  type DataTableLabels,
  type DataTableProps,
}
