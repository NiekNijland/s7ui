"use client"

import * as React from "react"

import { AppearanceProvider, AppearanceToggle } from "@/components/retro/appearance"
import { DesktopIcon } from "@/components/retro/desktop-icon"
import { type IconViewItem } from "@/components/retro/icon-view"
import { FileWindow } from "@/components/retro/file-window"
import { DocumentIcon, FolderIcon, HardDiskIcon, TrashIcon } from "@/components/retro/icons"
import { Window } from "@/components/retro/window"

const ITEMS: IconViewItem[] = [
  { id: "read-me", name: "Read Me", icon: <DocumentIcon /> },
  { id: "projects", name: "Projects", icon: <FolderIcon /> },
  { id: "system-folder", name: "System Folder", icon: <FolderIcon /> },
  { id: "letters", name: "Letters", icon: <FolderIcon /> },
  { id: "drafts", name: "Drafts", icon: <DocumentIcon /> },
  { id: "notes", name: "Notes", icon: <DocumentIcon /> },
  { id: "archive", name: "Archive", icon: <FolderIcon /> },
]

/** The same scene twice: `look` keeps the two copies of each window apart for screen readers. */
function Scene({ look }: { look: string }) {
  // Controlled: inside a desktop the selection would otherwise be the desktop's.
  const [selected, setSelected] = React.useState("hard-disk")

  return (
    <div className="flex flex-col gap-3 s7-desktop p-3">
      <FileWindow
        title="Hard Disk"
        aria-labelledby={undefined}
        aria-label={`Hard Disk (${look})`}
        active
        closable
        zoomable
        shadeable={false}
        info="7 items"
        detail="12.4 MB available"
        className="h-60"
        view="icon"
        viewProps={{ items: ITEMS, defaultSelectedId: "projects" }}
      />
      <div className="flex items-start gap-3">
        <Window
          title="Notes"
          aria-labelledby={undefined}
          aria-label={`Notes (${look})`}
          active={false}
          closable
          shadeable={false}
          scroll="vertical"
          className="h-28 min-w-0 flex-1"
        >
          <p className="m-0 p-2 font-text type-ui">Inactive windows stay blank in both looks.</p>
        </Window>
        <div className="flex flex-col gap-2">
          <DesktopIcon
            icon={<HardDiskIcon />}
            label="Hard Disk"
            selected={selected === "hard-disk"}
            onSelectedChange={(next) => next && setSelected("hard-disk")}
          />
          <DesktopIcon
            icon={<TrashIcon />}
            label="Trash"
            selected={selected === "trash"}
            onSelectedChange={(next) => next && setSelected("trash")}
          />
        </div>
      </div>
    </div>
  )
}

export default function AppearanceDemo() {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="appearance-demo-bw" data-s7-appearance="bw" className="flex min-w-0 flex-col gap-2">
          <h3 id="appearance-demo-bw" className="m-0 font-chrome type-chrome">
            Black &amp; White
          </h3>
          <Scene look="black & white" />
        </section>
        <section
          aria-labelledby="appearance-demo-color"
          data-s7-appearance="color"
          className="flex min-w-0 flex-col gap-2"
        >
          <h3 id="appearance-demo-color" className="m-0 font-chrome type-chrome">
            Colors
          </h3>
          <Scene look="colors" />
        </section>
      </div>

      <AppearanceProvider target="wrapper" className="flex flex-wrap items-start gap-6">
        <AppearanceToggle />
        <Window title="Try it" active closable scroll="vertical" className="h-40 min-w-0 flex-1 basis-64">
          <div className="space-y-2 p-3 font-text type-ui">
            <p className="m-0">Switch the appearance, then select some of this text to see the highlight colour.</p>
            {Array.from({ length: 8 }, (_, index) => (
              <p key={index} className="m-0">
                Line {index + 1}
              </p>
            ))}
          </div>
        </Window>
      </AppearanceProvider>
    </div>
  )
}
