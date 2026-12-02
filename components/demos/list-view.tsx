"use client"

import { ListView, type ListViewColumn, type ListViewRow } from "@/components/retro/list-view"
import { ApplicationIcon, DocumentIcon, FolderIcon } from "@/components/retro/icons"

type File = { size: number | null; kind: string; modified: string; modifiedOrder: number }

const file = (
  id: string,
  name: string,
  kind: string,
  size: number | null,
  modified: string,
  modifiedOrder: number,
  label?: ListViewRow<File>["label"],
): ListViewRow<File> => ({
  id,
  name,
  icon: kind === "application" ? <ApplicationIcon size={16} /> : <DocumentIcon size={16} />,
  label,
  data: { size, kind, modified, modifiedOrder },
})

const ROWS: ListViewRow<File>[] = [
  {
    id: "projects",
    name: "Projects",
    icon: <FolderIcon size={16} />,
    label: "in-progress",
    data: { size: null, kind: "folder", modified: "Mon, Mar 2, 1992", modifiedOrder: 19920302 },
    children: [
      file("proposal", "Proposal", "document", 24, "Fri, Feb 28, 1992", 19920228, "hot"),
      file("budget", "Budget 1992", "document", 12, "Tue, Feb 18, 1992", 19920218, "in-progress"),
      file("notes", "Meeting Notes", "document", 4, "Mon, Mar 2, 1992", 19920302),
    ],
  },
  {
    id: "system-folder",
    name: "System Folder",
    icon: <FolderIcon size={16} />,
    label: "essential",
    data: { size: null, kind: "folder", modified: "Thu, Jan 9, 1992", modifiedOrder: 19920109 },
    children: [
      file("files", "Finder", "application", 356, "Thu, Jan 9, 1992", 19920109, "essential"),
      file("scrapbook", "Scrapbook File", "document", 18, "Wed, Jan 8, 1992", 19920108),
    ],
  },
  file("read-me", "Read Me", "document", 8, "Sat, Feb 1, 1992", 19920201, "cool"),
  file("text-editor", "Text Editor", "application", 412, "Sun, Dec 1, 1991", 19911201),
]

const COLUMNS: ListViewColumn<File>[] = [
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
    cell: (row) => row.data?.kind,
    sortValue: (row) => row.data?.kind,
    hideOnMobile: true,
  },
  {
    id: "modified",
    header: "Last Modified",
    cell: (row) => row.data?.modified,
    sortValue: (row) => row.data?.modifiedOrder,
    defaultDirection: "descending",
    hideOnMobile: true,
  },
]

export default function ListViewDemo() {
  return (
    <div className="overflow-x-auto border border-ink bg-paper">
      <ListView
        aria-label="Hard Disk"
        rows={ROWS}
        columns={COLUMNS}
        defaultExpandedIds={["projects"]}
        defaultSelectedId="proposal"
        showLabels
        resizableColumns
      />
    </div>
  )
}
