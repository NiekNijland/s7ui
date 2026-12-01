"use client"

import type * as React from "react"

import { IconView, type IconViewProps } from "@/components/retro/icon-view"
import { ListView, type ListViewProps } from "@/components/retro/list-view"
import { Window, type WindowProps } from "@/components/retro/window"

/*
 * A Finder window: a Window with the Finder header ("8 items" on the
 * left, "12.4 MB available" on the right) around an icon or list view.
 * Like a real Finder window it has both scroll bars and a grow box by
 * default; a list view that is wider than the window scrolls sideways.
 * The view scrolls inside the window's own scroll area, so there is only
 * ever one set of scroll bars.
 *
 *   <FileWindow title="Projects" info="8 items" detail="12.4 MB available"
 *     view="icon" viewProps={{ items }} />
 *
 * Or pass any content as children (and no `view`).
 */

type FileWindowViewProps<Data> =
  | { view: "icon"; viewProps: IconViewProps; children?: never }
  | { view: "list"; viewProps: ListViewProps<Data>; children?: never }
  | { view?: undefined; viewProps?: never; children: React.ReactNode }

type FileWindowProps<Data = unknown> = Omit<WindowProps, "header" | "children"> &
  FileWindowViewProps<Data> & {
    /** Left side of the header, e.g. "8 items". */
    info?: React.ReactNode
    /** Right side of the header, e.g. "12.4 MB available". */
    detail?: React.ReactNode
  }

function FileWindow<Data = unknown>({
  info,
  detail,
  view,
  viewProps,
  children,
  title,
  label,
  scroll = "both",
  growBox = true,
  ...props
}: FileWindowProps<Data>) {
  // Name the view after the window unless the caller named it.
  const viewLabel = label ?? (typeof title === "string" ? title : undefined)

  return (
    <Window
      title={title}
      label={label}
      scroll={scroll}
      growBox={growBox}
      header={
        info || detail ? (
          <>
            <span className="font-text type-ui">{info}</span>
            {detail && <span className="text-right font-text type-ui">{detail}</span>}
          </>
        ) : undefined
      }
      {...props}
    >
      {view === "icon" && viewProps ? (
        <IconView aria-label={viewLabel} {...viewProps} />
      ) : view === "list" && viewProps ? (
        <ListView<Data> aria-label={viewLabel} {...viewProps} />
      ) : (
        children
      )}
    </Window>
  )
}

export { FileWindow, type FileWindowProps }
