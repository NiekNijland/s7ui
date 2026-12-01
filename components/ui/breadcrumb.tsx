import { Slot } from "radix-ui"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { FolderIcon } from "@/components/retro/icons"
import { cn } from "@/lib/utils"

/*
 * A folder path: each step is a 16px folder icon and its name in the
 * text face, divided by a small black triangle. The current folder is
 * drawn open (gray) and is not a link. A link's name inverts while it is
 * pressed, like a name in a Finder list; there is no hover state.
 *
 * `icon` on BreadcrumbLink and BreadcrumbPage replaces the folder (pass
 * any 16px glyph), or `icon={false}` drops it. Router links: `asChild`.
 */

function Breadcrumb({ "aria-label": ariaLabel = "breadcrumb", ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label={ariaLabel} data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn("flex flex-wrap items-center gap-x-1.5 gap-y-1 font-text type-ui break-words text-ink", className)}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />
}

type IconProp = {
  /** 16px glyph before the name. Defaults to a folder; `false` for none. */
  icon?: React.ReactNode | false
}

const nameClass = "px-0.5"

function BreadcrumbLink({
  asChild,
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"a"> & IconProp & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  const glyph = icon === undefined ? <FolderIcon size={16} /> : icon

  return (
    <Comp
      data-slot="breadcrumb-link"
      data-as-child={asChild || undefined}
      className={cn(
        "group/breadcrumb-link relative inline-flex cursor-default items-center gap-1 text-ink no-underline",
        "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-ink focus-visible:outline-dotted",
        "data-as-child:px-0.5 data-as-child:active:bg-highlight data-as-child:active:text-highlight-foreground",
        className,
      )}
      {...props}
    >
      {glyph}
      {asChild ? (
        // A router link: the whole link inverts while pressed.
        <Slot.Slottable>{children}</Slot.Slottable>
      ) : (
        <span
          data-slot="breadcrumb-link-label"
          className={cn(
            nameClass,
            "group-active/breadcrumb-link:bg-highlight group-active/breadcrumb-link:text-highlight-foreground",
          )}
        >
          {children}
        </span>
      )}
    </Comp>
  )
}

function BreadcrumbPage({ className, icon, children, ...props }: React.ComponentProps<"span"> & IconProp) {
  const glyph = icon === undefined ? <FolderIcon open size={16} /> : icon

  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("inline-flex items-center gap-1 font-chrome type-chrome text-ink", className)}
      {...props}
    >
      {glyph}
      <span className={nameClass}>{children}</span>
    </span>
  )
}

/** A 4×7 triangle pointing along the path (mirrored in right-to-left text). */
const TRIANGLE = ["#...", "##..", "###.", "####", "###.", "##..", "#..."]

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("inline-flex items-center text-ink", className)}
      {...props}
    >
      {children ?? <Bitmap rows={TRIANGLE} className="rtl:-scale-x-100" />}
    </li>
  )
}

/** Three 2×2 dots, on the baseline. */
const ELLIPSIS = ["##..##..##", "##..##..##"]

function BreadcrumbEllipsis({
  className,
  label = "More",
  ...props
}: React.ComponentProps<"span"> & {
  /** Screen reader text. */
  label?: string
}) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex h-4 w-5 items-end justify-center pb-[3px] text-ink", className)}
      {...props}
    >
      <Bitmap rows={ELLIPSIS} />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
}
