"use client"

import * as React from "react"

import { ApplicationIcon, DocumentIcon, FolderIcon, HardDiskIcon } from "@/components/retro/icons"
import { Label } from "@/components/ui/label"
import { ListBox, type ListBoxItem } from "@/components/ui/list-box"

const FILES: ListBoxItem[] = [
  { id: "hard-disk", name: "Hard Disk", icon: <HardDiskIcon size={16} /> },
  { id: "documents", name: "Documents", icon: <FolderIcon size={16} /> },
  { id: "system-folder", name: "System Folder", icon: <FolderIcon size={16} /> },
  { id: "letter", name: "Letter to Ann", icon: <DocumentIcon size={16} /> },
  { id: "budget", name: "Budget 1992", icon: <DocumentIcon size={16} /> },
  { id: "read-me", name: "Read Me", icon: <DocumentIcon size={16} /> },
  { id: "text-editor", name: "Text Editor", icon: <ApplicationIcon size={16} /> },
  { id: "paint", name: "Paint", icon: <ApplicationIcon size={16} /> },
  { id: "scrapbook", name: "Scrapbook File", icon: <DocumentIcon size={16} />, disabled: true },
]

const FONTS = [
  "Athens",
  "Cairo",
  "Courier",
  "Geneva",
  "Helvetica",
  "London",
  "Los Angeles",
  "Mobile",
  "New York",
  "Palatino",
  "San Francisco",
  "Symbol",
  "Times",
  "Venice",
].map((name) => ({ id: name.toLowerCase().replace(/\s/g, "-"), name }))

export default function ListBoxDemo() {
  const [opened, setOpened] = React.useState<string | null>(null)
  const [fonts, setFonts] = React.useState<string[]>(["geneva", "new-york"])

  return (
    <div className="flex flex-wrap items-start gap-8">
      <div className="flex w-56 flex-col gap-2">
        <Label id="list-box-demo-files">Single selection</Label>
        <ListBox
          aria-labelledby="list-box-demo-files"
          items={FILES}
          defaultValue={["letter"]}
          onOpen={(item) => setOpened(item.name)}
        />
        <p className="font-text type-ui text-gray-dark" aria-live="polite">
          {opened ? `Opened “${opened}”` : "Double-click or press Enter to open."}
        </p>
      </div>
      <div className="flex w-44 flex-col gap-2">
        <Label id="list-box-demo-fonts">Multiple selection</Label>
        <ListBox
          aria-labelledby="list-box-demo-fonts"
          selectionMode="multiple"
          items={FONTS}
          value={fonts}
          onValueChange={setFonts}
          visibleRows={6}
        />
        <p className="font-text type-ui text-gray-dark">{fonts.length} selected. Shift or ⌘ to extend.</p>
      </div>
    </div>
  )
}
