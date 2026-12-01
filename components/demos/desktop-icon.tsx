"use client"

import * as React from "react"

import { DesktopIcon } from "@/components/retro/desktop-icon"
import { DocumentIcon, FolderIcon, HardDiskIcon } from "@/components/retro/icons"

export default function DesktopIconDemo() {
  const [opened, setOpened] = React.useState<string | null>(null)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-4 s7-desktop p-4">
        <DesktopIcon icon={<HardDiskIcon />} label="Hard Disk" onOpen={() => setOpened("Hard Disk")} />
        <DesktopIcon icon={<FolderIcon />} label="Projects" defaultSelected onOpen={() => setOpened("Projects")} />
        <DesktopIcon icon={<FolderIcon />} label="System Folder" onOpen={() => setOpened("System Folder")} />
        <DesktopIcon icon={<DocumentIcon />} label="Read Me" href="#read-me" />
      </div>
      <p className="font-text type-ui text-gray-dark" aria-live="polite">
        {opened
          ? `Opened: ${opened}`
          : "Click or Space to select; double-click, Enter or ⌘↓ to open. “Read Me” is a link."}
      </p>
    </div>
  )
}
