"use client"

import * as React from "react"

import { FileWindow } from "@/components/retro/file-window"
import { type IconViewItem } from "@/components/retro/icon-view"
import { type ListViewColumn, type ListViewRow } from "@/components/retro/list-view"
import { ApplicationIcon, DocumentIcon, DocumentsIcon, FolderIcon } from "@/components/retro/icons"
import { WindowManagerProvider } from "@/hooks/use-window-manager"

// Links: on a real site these are routes, and the selection is the current page.
// Pass your router's link component as `linkAs` (Next.js or Inertia `Link`).
const ITEMS: IconViewItem[] = [
  { id: "read-me", name: "Read Me", href: "#read-me", icon: <DocumentIcon />, label: "essential" },
  { id: "projects", name: "Projects", href: "#projects", icon: <FolderIcon />, label: "in-progress" },
  { id: "system-folder", name: "System Folder", href: "#system-folder", icon: <FolderIcon /> },
  { id: "text-editor", name: "Text Editor", href: "#text-editor", icon: <ApplicationIcon /> },
  { id: "drafts", name: "Drafts", href: "#drafts", icon: <DocumentsIcon />, label: "hot" },
]

type File = { size: number; kind: string }

const FILES: ListViewRow<File>[] = [
  {
    id: "proposal",
    name: "Proposal",
    icon: <DocumentIcon size={16} />,
    label: "hot",
    data: { size: 24, kind: "document" },
  },
  { id: "budget", name: "Budget 1992", icon: <DocumentIcon size={16} />, data: { size: 12, kind: "document" } },
  { id: "notes", name: "Meeting Notes", icon: <DocumentIcon size={16} />, data: { size: 4, kind: "document" } },
  {
    id: "text-editor",
    name: "Text Editor",
    icon: <ApplicationIcon size={16} />,
    data: { size: 412, kind: "application program" },
  },
]

const COLUMNS: ListViewColumn<File>[] = [
  {
    id: "size",
    header: "Size",
    cell: (row) => `${row.data?.size}K`,
    sortValue: (row) => row.data?.size,
    defaultDirection: "descending",
    align: "end",
  },
  { id: "kind", header: "Kind", cell: (row) => row.data?.kind, sortValue: (row) => row.data?.kind },
]

export default function FileWindowDemo() {
  const [selected, setSelected] = React.useState<string | null>("projects")

  return (
    <WindowManagerProvider initialActiveId="hard-disk">
      <div className="grid gap-6 md:grid-cols-2">
        <FileWindow
          windowId="hard-disk"
          title="Hard Disk"
          onClose={() => {}}
          zoomable
          info="5 items"
          detail="12.4 MB available"
          className="h-72"
          resizable
          view="icon"
          viewProps={{ items: ITEMS, selectedId: selected, onSelectedIdChange: setSelected }}
        />
        <FileWindow<File>
          windowId="projects"
          title="Projects"
          onClose={() => {}}
          info="4 items"
          detail="12.4 MB available"
          className="h-72"
          resizable
          view="list"
          viewProps={{
            rows: FILES,
            columns: COLUMNS,
            showLabels: true,
            defaultSelectedId: "proposal",
            resizableColumns: true,
          }}
        />
      </div>
    </WindowManagerProvider>
  )
}
