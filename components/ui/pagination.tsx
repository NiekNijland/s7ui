import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * Page numbers as a row of push buttons: rounded 1px frames, the chrome
 * face, inverted while pressed. The current page (aria-current="page")
 * carries a 2px frame, like a default button's weight, so it does not read
 * as held down; forced colours map it to Highlight. Previous and Next
 * carry a small black triangle.
 *
 * Links are plain <a> elements; for router links pass `asChild` and put
 * your router's link inside.
 */

function Pagination({ className, "aria-label": ariaLabel = "pagination", ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label={ariaLabel}
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex items-center gap-1.5", className)} {...props} />
}

function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
  /** Render your router's link (the only child) instead of an <a>. */
  asChild?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({ className, isActive, size = "icon", asChild = false, ...props }: PaginationLinkProps) {
  const linkProps = {
    "aria-current": isActive ? ("page" as const) : undefined,
    "data-slot": "pagination-link",
    "data-active": isActive,
    ...props,
  }

  return (
    <Button
      {...{ asChild: true }}
      {...(asChild ? ({ ...linkProps, children: undefined } as React.ComponentProps<"button">) : {})}
      variant="secondary"
      size={size}
      className={cn(
        "min-w-(--s7-control-height) no-underline",
        size === "icon" && "w-auto px-1.5 aria-[current=page]:px-[5px]",
        // The extra frame pixel comes out of the padding, so the row never shifts.
        "aria-[current=page]:border-2",
        "forced-colors:aria-[current=page]:bg-[Highlight] forced-colors:aria-[current=page]:text-[HighlightText] forced-colors:aria-[current=page]:forced-color-adjust-none",
        className,
      )}
    >
      {/* With asChild the router link is the only child: Button's slot merges onto it directly. */}
      {asChild ? props.children : <a {...linkProps} />}
    </Button>
  )
}

/** Previous/Next draw their own arrow and text; with asChild they go inside the router link passed as the child. */
function withContent(asChild: boolean | undefined, child: React.ReactNode, content: React.ReactNode) {
  if (asChild && React.isValidElement(child)) return React.cloneElement(child, undefined, content)
  return content
}

const TRIANGLE_LEFT = ["...#", "..##", ".###", "####", ".###", "..##", "...#"]
const TRIANGLE_RIGHT = ["#...", "##..", "###.", "####", "###.", "##..", "#..."]

function PaginationPrevious({
  className,
  text = "Previous",
  "aria-label": ariaLabel = "Go to previous page",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const content = (
    <>
      <Bitmap rows={TRIANGLE_LEFT} data-icon="inline-start" className="rtl:-scale-x-100" />
      <span className="hidden sm:block">{text}</span>
    </>
  )
  return (
    <PaginationLink aria-label={ariaLabel} size="default" className={cn("min-w-0 px-2.5", className)} {...props}>
      {withContent(props.asChild, props.children, content)}
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text = "Next",
  "aria-label": ariaLabel = "Go to next page",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const content = (
    <>
      <span className="hidden sm:block">{text}</span>
      <Bitmap rows={TRIANGLE_RIGHT} data-icon="inline-end" className="rtl:-scale-x-100" />
    </>
  )
  return (
    <PaginationLink aria-label={ariaLabel} size="default" className={cn("min-w-0 px-2.5", className)} {...props}>
      {withContent(props.asChild, props.children, content)}
    </PaginationLink>
  )
}

const ELLIPSIS = ["##..##..##", "##..##..##"]

function PaginationEllipsis({
  className,
  label = "More pages",
  ...props
}: React.ComponentProps<"span"> & {
  /** Screen reader text. */
  label?: string
}) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn("flex size-(--s7-control-height) items-end justify-center pb-[5px] text-ink", className)}
      {...props}
    >
      <Bitmap rows={ELLIPSIS} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
