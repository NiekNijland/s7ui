"use client"

import * as React from "react"

import { FolderIcon, HardDiskIcon } from "@/components/retro/icons"
import { TitlePathMenu, type TitlePathItem } from "@/components/retro/title-path-menu"
import { Window } from "@/components/retro/window"

type Folder = { name: string; parent: string | null }

const FOLDERS: Record<string, Folder> = {
  disk: { name: "Hard Disk", parent: null },
  documents: { name: "Documents", parent: "disk" },
  letters: { name: "Letters", parent: "documents" },
  y1992: { name: "1992", parent: "letters" },
  projects: { name: "Projects", parent: "documents" },
  apps: { name: "Applications", parent: "disk" },
}

function pathTo(id: string): TitlePathItem[] {
  const path: TitlePathItem[] = []
  for (let key: string | null = id; key; key = FOLDERS[key].parent) {
    path.unshift({
      id: key,
      name: FOLDERS[key].name,
      icon: FOLDERS[key].parent === null ? <HardDiskIcon size={16} /> : undefined,
    })
  }
  return path
}

export default function TitlePathMenuDemo() {
  const [current, setCurrent] = React.useState("y1992")
  const children = Object.entries(FOLDERS).filter(([, folder]) => folder.parent === current)
  const name = FOLDERS[current].name

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 font-text type-ui text-gray-dark">
        ⌘-click (Ctrl+click) or right-click the window title, or focus it and press Alt+↑.
      </p>
      <Window
        label={name}
        title={
          <TitlePathMenu path={pathTo(current)} onNavigate={setCurrent}>
            {name}
          </TitlePathMenu>
        }
        className="h-48 max-w-md"
      >
        <ul className="m-0 flex list-none flex-wrap gap-4 p-4">
          {children.length === 0 && <li className="font-text type-ui text-gray-dark">This folder is empty.</li>}
          {children.map(([id, folder]) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => setCurrent(id)}
                className="flex w-20 cursor-default flex-col items-center gap-1 border-0 bg-transparent p-0 font-text type-ui"
              >
                <FolderIcon />
                {folder.name}
              </button>
            </li>
          ))}
        </ul>
      </Window>
    </div>
  )
}
