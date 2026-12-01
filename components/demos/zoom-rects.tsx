"use client"

import * as React from "react"

import { DesktopIcon } from "@/components/retro/desktop-icon"
import { FolderIcon, HardDiskIcon } from "@/components/retro/icons"
import { Window } from "@/components/retro/window"
import { zoomRectsAnimate } from "@/lib/zoom-rects"

type Item = {
  id: string
  label: string
  icon: React.ReactNode
  /** Where the window sits inside the desktop, in px. */
  frame: { left: number; top: number; width: number; height: number }
  lines: string[]
}

const ITEMS: Item[] = [
  {
    id: "disk",
    label: "Hard Disk",
    icon: <HardDiskIcon />,
    frame: { left: 16, top: 16, width: 280, height: 180 },
    lines: ["System Folder", "Applications", "Documents"],
  },
  {
    id: "projects",
    label: "Projects",
    icon: <FolderIcon />,
    frame: { left: 72, top: 96, width: 260, height: 150 },
    lines: ["Garden plan", "Recipes", "Budget 1992"],
  },
]

export default function ZoomRectsDemo() {
  const desktop = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState<string[]>([])
  const busy = React.useRef(false)

  const iconRect = (id: string) =>
    desktop.current
      ?.querySelector(`[data-icon-id="${id}"] [data-slot="desktop-icon-image"]`)
      ?.getBoundingClientRect() ?? new DOMRect()

  const windowRect = (item: Item) => {
    const box = desktop.current?.getBoundingClientRect() ?? new DOMRect()
    return new DOMRect(box.left + item.frame.left, box.top + item.frame.top, item.frame.width, item.frame.height)
  }

  const openItem = async (item: Item) => {
    if (busy.current) return
    if (open.includes(item.id)) {
      setOpen((current) => [...current.filter((id) => id !== item.id), item.id])
      return
    }
    busy.current = true
    await zoomRectsAnimate(iconRect(item.id), windowRect(item), "open")
    busy.current = false
    setOpen((current) => [...current, item.id])
  }

  const closeItem = async (item: Item) => {
    if (busy.current) return
    busy.current = true
    setOpen((current) => current.filter((id) => id !== item.id))
    desktop.current?.querySelector<HTMLElement>(`[data-icon-id="${item.id}"]`)?.focus()
    await zoomRectsAnimate(windowRect(item), iconRect(item.id), "close")
    busy.current = false
  }

  return (
    <div className="flex flex-col gap-3">
      <div ref={desktop} className="relative h-72 overflow-hidden border border-ink s7-desktop">
        <div className="absolute top-3 right-3 flex flex-col items-center gap-4">
          {ITEMS.map((item) => (
            <DesktopIcon
              key={item.id}
              value={item.id}
              icon={item.icon}
              label={item.label}
              onOpen={() => openItem(item)}
            />
          ))}
        </div>
        {open.map((id, index) => {
          const item = ITEMS.find((entry) => entry.id === id)!
          return (
            <Window
              key={id}
              title={item.label}
              active={index === open.length - 1}
              onClose={() => closeItem(item)}
              onPointerDown={() => openItem(item)}
              className="absolute"
              style={{ ...item.frame, zIndex: index + 1 }}
            >
              <ul className="m-0 flex list-none flex-col gap-1 p-3 font-text type-ui">
                {item.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </Window>
          )
        })}
      </div>
      <p className="m-0 font-text type-ui text-gray-dark">
        Double-click an icon (or select it and press Enter) to open it; use the close box to send it back.
      </p>
    </div>
  )
}
