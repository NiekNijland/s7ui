"use client"

import Link from "next/link"

import { FileWindow } from "@/components/retro/file-window"
import type { ListViewColumn, ListViewRow } from "@/components/retro/list-view"
import { DocumentIcon, FolderIcon } from "@/components/retro/icons"

type ComponentGroup = {
  id: string
  name: string
  items: { id: string; name: string; kind: string; size: number; description: string }[]
}

type Data = { kind: string; size: number | null; description: string }

const COLUMNS: ListViewColumn<Data>[] = [
  {
    id: "size",
    header: "Size",
    cell: (row) => (row.data?.size == null ? "—" : `${row.data.size}K`),
    sortValue: (row) => row.data?.size,
    defaultDirection: "descending",
    align: "end",
  },
  {
    id: "kind",
    header: "Kind",
    cell: (row) => row.data?.kind ?? "folder",
    sortValue: (row) => row.data?.kind ?? "",
    hideOnMobile: true,
  },
  {
    id: "description",
    header: "Description",
    cell: (row) => <span className="line-clamp-1">{row.data?.description}</span>,
    hideOnMobile: true,
  },
]

function ComponentsWindow({ groups, className }: { groups: ComponentGroup[]; className?: string }) {
  const rows: ListViewRow<Data>[] = groups.map((group) => ({
    id: group.id,
    name: group.name,
    icon: <FolderIcon size={16} />,
    data: {
      kind: "folder",
      size: group.items.reduce((sum, item) => sum + item.size, 0),
      description: `${group.items.length} ${group.items.length === 1 ? "item" : "items"}`,
    },
    children: group.items.map((item) => ({
      id: item.id,
      name: item.name,
      icon: <DocumentIcon size={16} />,
      href: `/docs/${item.id}`,
      data: { kind: item.kind, size: item.size, description: item.description },
    })),
  }))
  const count = groups.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <FileWindow<Data>
      windowId="components"
      title="s7ui HD"
      info={`${count} items`}
      detail="0K Apple artwork"
      view="list"
      viewProps={{
        rows,
        columns: COLUMNS,
        linkAs: Link,
        defaultExpandedIds: groups.map((group) => group.id),
        defaultSort: { column: "name", direction: "ascending" },
        minNameWidth: "15rem",
      }}
      zoomable
      draggable
      className={className}
    />
  )
}

export { ComponentsWindow, type ComponentGroup }
