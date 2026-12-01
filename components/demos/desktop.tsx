"use client"

import * as React from "react"

import { Desktop } from "@/components/retro/desktop"
import { DesktopIcon } from "@/components/retro/desktop-icon"
import { DocumentIcon, FolderIcon, HardDiskIcon } from "@/components/retro/icons"
import { StickyNote } from "@/components/retro/sticky-note"
import { Trash } from "@/components/retro/trash"
import { Window } from "@/components/retro/window"

export default function DesktopDemo() {
  const [opened, setOpened] = React.useState("Nothing opened yet.")

  return (
    <Desktop
      screenCorners
      initialActiveId="projects"
      iconsLabel="Desktop"
      className="min-h-[520px]"
      icons={
        <>
          <DesktopIcon
            value="hd"
            icon={<HardDiskIcon />}
            label="Hard Disk"
            onOpen={() => setOpened("Opened Hard Disk.")}
          />
          <DesktopIcon
            value="projects"
            icon={<FolderIcon />}
            label="Projects"
            onOpen={() => setOpened("Opened Projects.")}
          />
          <DesktopIcon
            value="read-me"
            icon={<DocumentIcon />}
            label="Read Me"
            onOpen={() => setOpened("Opened Read Me.")}
          />
        </>
      }
      trash={<Trash value="trash" full onOpen={() => setOpened("Opened the Trash.")} />}
    >
      <Window windowId="projects" title="Projects" onClose={() => {}} zoomable draggable className="w-full max-w-sm">
        <div className="p-4 font-text type-ui">
          <p className="m-0">Drag across the empty desktop to select icons.</p>
          <p className="m-0 mt-2 text-gray-dark" aria-live="polite">
            {opened}
          </p>
        </div>
      </Window>
      <Window windowId="info" title="Disk Info" onClose={() => {}} draggable className="w-full max-w-xs">
        <p className="m-0 p-4 font-text type-ui">Click this window: it comes to the front and gets the stripes.</p>
      </Window>
      <StickyNote title="Note" className="w-48">
        <p className="m-0">On narrow screens the windows come first, then the icons.</p>
      </StickyNote>
    </Desktop>
  )
}
