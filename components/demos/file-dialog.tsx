"use client"

import * as React from "react"

import { FileDialog, FILE_DIALOG_DESKTOP_ID, type FileNode } from "@/components/retro/file-dialog"
import { ApplicationIcon, FloppyIcon, TrashIcon } from "@/components/retro/icons"
import { Button } from "@/components/ui/button"

const file = (id: string, name: string): FileNode => ({ id, name, kind: "file" })
const folder = (id: string, name: string, children: FileNode[] = []): FileNode => ({
  id,
  name,
  kind: "folder",
  children,
})

const TREE: FileNode[] = [
  {
    id: "hard-disk",
    name: "Hard Disk",
    kind: "disk",
    children: [
      folder("documents", "Documents", [
        file("letter", "Letter to Ann"),
        file("budget", "Budget 1992"),
        file("notes", "Meeting Notes"),
        folder("old-letters", "Old Letters", [
          file("letter-1991", "Letter to Ann (1991)"),
          file("thanks", "Thank You Note"),
        ]),
        file("recipes", "Recipes"),
        file("garden", "Garden Plan"),
        file("packing", "Packing List"),
      ]),
      folder("applications", "Applications", [
        { id: "text-editor", name: "Text Editor", kind: "file", icon: <ApplicationIcon size={16} /> },
        { id: "paint", name: "Paint", kind: "file", icon: <ApplicationIcon size={16} /> },
      ]),
      folder("system-folder", "System Folder", [
        folder("control-panels", "Control Panels"),
        folder("extensions", "Extensions"),
        folder("fonts", "Fonts"),
        file("scrapbook", "Scrapbook File"),
      ]),
      file("read-me", "Read Me"),
    ],
  },
  {
    id: "floppy",
    name: "Untitled Disk",
    kind: "disk",
    icon: <FloppyIcon size={16} />,
    children: [file("backup", "Backup of Letter")],
  },
  { id: "trash", name: "Trash", kind: "folder", icon: <TrashIcon size={16} />, children: [] },
]

/** Adds a folder under `parentId` (immutably) and returns the new tree. */
function addFolder(nodes: FileNode[], parentId: string, child: FileNode): FileNode[] {
  if (parentId === FILE_DIALOG_DESKTOP_ID) return [...nodes, child]
  return nodes.map((node) =>
    node.id === parentId
      ? { ...node, children: [...(node.children ?? []), child] }
      : node.children
        ? { ...node, children: addFolder([...node.children], parentId, child) }
        : node,
  )
}

export default function FileDialogDemo() {
  const [tree, setTree] = React.useState(TREE)
  const [status, setStatus] = React.useState("No document yet.")

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <FileDialog
          mode="open"
          tree={tree}
          initialFolderId="documents"
          trigger={<Button>Open…</Button>}
          onOpen={(node) => setStatus(`Opened “${node.name}”.`)}
          onCancel={() => setStatus("Cancelled.")}
          onEject={(disk) => setStatus(`Ejected “${disk.name}”.`)}
        />
        <FileDialog
          mode="save"
          tree={tree}
          initialFolderId="documents"
          defaultName="Letter to Ann copy"
          trigger={<Button>Save As…</Button>}
          onSave={(target, name) => setStatus(`Saved “${name}” in “${target.name}”.`)}
          onCancel={() => setStatus("Cancelled.")}
          onNewFolder={(parent, name) => {
            const id = `folder-${Date.now()}`
            setTree((current) => addFolder(current, parent.id, folder(id, name)))
            return id
          }}
        />
      </div>
      <p className="font-text type-ui" aria-live="polite">
        {status}
      </p>
    </div>
  )
}
