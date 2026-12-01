"use client"

import * as React from "react"

import { IconView, type IconViewItem } from "@/components/retro/icon-view"
import { ApplicationIcon, DocumentIcon, DocumentsIcon, FolderIcon, MailIcon } from "@/components/retro/icons"

const ITEMS: IconViewItem[] = [
  { id: "read-me", name: "Read Me", icon: <DocumentIcon />, label: "essential" },
  { id: "projects", name: "Projects", icon: <FolderIcon />, label: "in-progress" },
  { id: "system-folder", name: "System Folder", icon: <FolderIcon /> },
  { id: "text-editor", name: "Text Editor", icon: <ApplicationIcon /> },
  { id: "letters", name: "Letters", icon: <MailIcon />, label: "personal" },
  { id: "quarterly-report", name: "Quarterly Report Final Draft", icon: <DocumentsIcon />, label: "hot" },
]

export default function IconViewDemo() {
  const [selectedId, setSelectedId] = React.useState<string | null>("projects")
  const [opened, setOpened] = React.useState<string | null>(null)
  const selected = ITEMS.find((item) => item.id === selectedId)

  return (
    <div className="flex flex-col gap-3">
      <div className="border border-ink bg-paper">
        <IconView
          aria-label="Documents"
          items={ITEMS}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          onOpen={(item) => setOpened(item.name)}
          labelDots
        />
      </div>
      <p className="font-text type-ui text-gray-dark" aria-live="polite">
        {opened ? `Opened: ${opened}` : `Selected: ${selected?.name ?? "nothing"}`} · Arrow keys, type “re”, Enter or
        double-click to open.
      </p>
    </div>
  )
}
