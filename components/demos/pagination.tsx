"use client"

import * as React from "react"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const PAGES = 12

export default function PaginationDemo() {
  const [page, setPage] = React.useState(2)

  const go = (next: number) => (event: React.MouseEvent) => {
    event.preventDefault()
    setPage(Math.min(PAGES, Math.max(1, next)))
  }

  const visible = [1, page - 1, page, page + 1, PAGES].filter(
    (value, index, all) => value >= 1 && value <= PAGES && all.indexOf(value) === index,
  )

  return (
    <div className="flex flex-col items-center gap-4">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={go(page - 1)}
              aria-disabled={page === 1 || undefined}
              className={page === 1 ? "pointer-events-none" : undefined}
            />
          </PaginationItem>
          {visible.map((value, index) => (
            <React.Fragment key={value}>
              {index > 0 && value - visible[index - 1] > 1 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}
              <PaginationItem>
                <PaginationLink href="#" isActive={value === page} onClick={go(value)}>
                  {value}
                </PaginationLink>
              </PaginationItem>
            </React.Fragment>
          ))}
          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={go(page + 1)}
              aria-disabled={page === PAGES || undefined}
              className={page === PAGES ? "pointer-events-none" : undefined}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <p className="font-text type-ui">
        Page {page} of {PAGES}
      </p>
    </div>
  )
}
