import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * A plain table in the Finder list style.
 *
 * - Column titles use the chrome face over a 1px line; a column whose
 *   <TableHead> carries aria-sort (ascending/descending) is underlined,
 *   as the Finder marked the sort column. Nothing else changes on hover.
 * - Rows are `--s7-row-height` tall (18px; taller with comfortable density
 *   or a coarse pointer) and have no lines between them. The footer sits
 *   under a 1px line. The first row of a body keeps 4px clear of the line
 *   or row above it, and a cell whose content runs over more than one line
 *   takes `py-1` so its lines never touch the rows around it.
 * - The first and last columns have no outer padding: put the table in a
 *   padded container and its text lines up with the text around it.
 * - A row with data-state="selected" inverts only the text of its first
 *   text cell (a check box column is skipped), like a selected name in the
 *   Finder. Plain text and numbers in a cell are wrapped in a
 *   `data-slot="table-cell-text"` span for this; put that span around your
 *   own text if a cell holds elements. Forced colors use Highlight.
 */

/** The first text cell of a selected row: invert its text, not the cell. */
const selectedTextClass = [
  "[&[data-state=selected]>td:has([data-slot=table-cell-text]):not(td:has([data-slot=table-cell-text])~td)_[data-slot=table-cell-text]]:bg-highlight",
  "[&[data-state=selected]>td:has([data-slot=table-cell-text]):not(td:has([data-slot=table-cell-text])~td)_[data-slot=table-cell-text]]:text-highlight-foreground",
  "forced-colors:[&[data-state=selected]>td:has([data-slot=table-cell-text]):not(td:has([data-slot=table-cell-text])~td)_[data-slot=table-cell-text]]:bg-[Highlight]",
  "forced-colors:[&[data-state=selected]>td:has([data-slot=table-cell-text]):not(td:has([data-slot=table-cell-text])~td)_[data-slot=table-cell-text]]:text-[HighlightText]",
]

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        data-slot="table"
        className={cn("w-full caption-bottom border-collapse bg-paper font-text type-ui text-ink", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b [&_tr]:border-ink", className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("before:table-row before:h-1 before:content-['']", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t border-ink font-chrome type-chrome [&>tr]:last:border-b-0", className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("h-(--s7-row-height) [&_[data-slot=bitmap]]:align-middle", selectedTextClass, className)}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-(--s7-row-height) px-2 py-0 text-left align-middle font-chrome type-chrome font-normal whitespace-nowrap text-ink first:pl-0 last:pr-0",
        "aria-[sort=ascending]:underline aria-[sort=ascending]:underline-offset-2 aria-[sort=descending]:underline aria-[sort=descending]:underline-offset-2",
        "[&:has([role=checkbox])]:w-7 [&:has([role=checkbox])]:pr-0",
        className,
      )}
      {...props}
    />
  )
}

/** Wraps bare strings and numbers so a selected row can invert just the text. */
function wrapText(children: React.ReactNode) {
  if (typeof children === "string" || typeof children === "number") {
    return <span data-slot="table-cell-text">{children}</span>
  }
  if (Array.isArray(children)) {
    return React.Children.map(children, (child) =>
      typeof child === "string" || typeof child === "number" ? <span data-slot="table-cell-text">{child}</span> : child,
    )
  }
  return children
}

function TableCell({ className, children, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-(--s7-row-height) px-2 py-0 align-middle whitespace-nowrap first:pl-0 last:pr-0",
        "[&>[data-slot=table-cell-text]]:-mx-0.5 [&>[data-slot=table-cell-text]]:px-0.5",
        "[&:has([role=checkbox])]:w-7 [&:has([role=checkbox])]:pr-0",
        className,
      )}
      {...props}
    >
      {wrapText(children)}
    </td>
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption data-slot="table-caption" className={cn("mt-2 font-text type-ui text-gray-dark", className)} {...props} />
  )
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow }
