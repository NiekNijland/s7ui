"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * The shell of a control panel in the early-'90s style: a fixed-size
 * white panel cut into sections by 1px lines, each section with an
 * optional 32×32 icon in a left column and a title in the chrome face.
 *
 *   <ControlPanel columns={2}>
 *     <ControlPanelSection icon={<MyIcon />} title="Desktop Pattern" span={2}>…</ControlPanelSection>
 *     <ControlPanelSection title="Time">…</ControlPanelSection>
 *   </ControlPanel>
 *
 * The lines are borders (not a gap over a black background), so they
 * survive forced colors. Each section is a named group. For lists inside
 * a panel use <ListBox> (components/ui/list-box).
 */

type ControlPanelProps = React.ComponentProps<"div"> & {
  /** Section columns. Sections can span them with `span`. */
  columns?: 1 | 2 | 3
  /** A line under the sections, e.g. a version string. */
  footer?: React.ReactNode
  /**
   * Draw the outer 1px frame. Defaults to true; pass false inside a
   * <Window>, whose frame already encloses the panel, so only the lines
   * between sections remain.
   */
  framed?: boolean
}

// One column on a phone (WCAG 1.4.10 reflow); the requested columns from the sm breakpoint up.
const COLUMNS = { 1: "grid-cols-1", 2: "grid-cols-1 sm:grid-cols-2", 3: "grid-cols-1 sm:grid-cols-3" } as const

function ControlPanel({ columns = 1, footer, framed = true, className, children, ...props }: ControlPanelProps) {
  return (
    <div
      data-slot="control-panel"
      data-framed={framed}
      className={cn(
        "inline-flex max-w-full flex-col bg-paper font-text type-ui text-ink",
        // Sections draw their right and bottom lines; the panel adds the top and left.
        // Unframed, the outermost right and bottom lines are clipped away instead.
        framed ? "border-t border-l border-ink" : "overflow-hidden",
        className,
      )}
      {...props}
    >
      <div className={cn("flex min-w-0 flex-1 flex-col", !framed && "-mr-px -mb-px")}>
        <div className={cn("grid min-w-0 flex-1", COLUMNS[columns])}>{children}</div>
        {footer != null && (
          <div
            data-slot="control-panel-footer"
            className="flex min-h-(--s7-row-height) items-center justify-end gap-3 border-r border-b border-ink px-2 font-text type-ui text-gray-dark"
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

type ControlPanelSectionProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** 32×32 icon (a <Bitmap>) in the left column. Decorative. */
  icon?: React.ReactNode
  /** Section title, also its accessible name. */
  title?: React.ReactNode
  /** Accessible name when the title is not plain text, or there is none. */
  label?: string
  /** Columns to span in a multi-column panel. */
  span?: 1 | 2 | 3
  /** Keep the icon column even without an icon, to line sections up. */
  iconColumn?: boolean
  contentClassName?: string
}

const SPANS = { 1: "col-span-1", 2: "col-span-1 sm:col-span-2", 3: "col-span-1 sm:col-span-3" } as const

function ControlPanelSection({
  icon,
  title,
  label,
  span = 1,
  iconColumn = icon != null,
  className,
  contentClassName,
  children,
  ...props
}: ControlPanelSectionProps) {
  const titleId = React.useId()
  return (
    <div
      data-slot="control-panel-section"
      role="group"
      aria-labelledby={title != null && !label ? titleId : undefined}
      aria-label={label}
      // flex-wrap + min-w-min below: content that does not fit beside the icon moves under it instead of being clipped.
      className={cn("flex min-w-0 flex-wrap gap-3 border-r border-b border-ink p-3", SPANS[span], className)}
      {...props}
    >
      {iconColumn && (
        <div
          data-slot="control-panel-section-icon"
          aria-hidden="true"
          className="flex w-8 shrink-0 justify-center text-ink"
        >
          {icon}
        </div>
      )}
      <div className={cn("flex max-w-full min-w-min flex-1 flex-col gap-2", contentClassName)}>
        {title != null && (
          <p id={titleId} data-slot="control-panel-section-title" className="m-0 font-chrome type-chrome">
            {title}
          </p>
        )}
        {children}
      </div>
    </div>
  )
}

export { ControlPanel, ControlPanelSection, type ControlPanelProps, type ControlPanelSectionProps }
