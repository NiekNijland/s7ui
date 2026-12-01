"use client"

import * as React from "react"

import { ApplicationMenu, type ApplicationMenuApp } from "@/components/retro/application-menu"
import { SystemIcon } from "@/components/retro/icons"
import { Window } from "@/components/retro/window"
import { Menubar, MenubarContent, MenubarEnd, MenubarItem, MenubarMenu, MenubarTrigger } from "@/components/ui/menubar"

const APPS: ApplicationMenuApp[] = [
  { id: "desktop", name: "Desktop", icon: <SystemIcon name="computer" size={16} /> },
  { id: "notes", name: "Notes", icon: <SystemIcon name="document" size={16} /> },
  { id: "mail", name: "Mail", icon: <SystemIcon name="mail" size={16} /> },
  { id: "paint", name: "Paint", icon: <SystemIcon name="application" size={16} /> },
]

export default function ApplicationMenuDemo() {
  const [activeId, setActiveId] = React.useState("notes")
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(() => new Set(["paint"]))
  const apps = APPS.map((app) => ({ ...app, hidden: hidden.has(app.id) }))
  const active = apps.find((app) => app.id === activeId) ?? apps[0]

  // Hiding the active app brings the next visible one to the front.
  const hide = (id: string) => {
    const next = new Set(hidden).add(id)
    setHidden(next)
    const visible = APPS.find((app) => !next.has(app.id))
    if (visible) setActiveId(visible.id)
  }

  return (
    <div className="flex w-full flex-col border border-ink">
      <Menubar aria-label="Demo menu bar">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New</MenubarItem>
            <MenubarItem>Open…</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Copy</MenubarItem>
            <MenubarItem>Paste</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarEnd>
          <ApplicationMenu
            apps={apps}
            activeId={activeId}
            onActivate={(id) => {
              setActiveId(id)
              setHidden((current) => new Set([...current].filter((hiddenId) => hiddenId !== id)))
            }}
            onHide={hide}
            onHideOthers={(id) => setHidden(new Set(APPS.filter((app) => app.id !== id).map((app) => app.id)))}
            onShowAll={() => setHidden(new Set())}
          />
        </MenubarEnd>
      </Menubar>
      <div className="flex min-h-44 flex-wrap items-start gap-4 s7-desktop p-4">
        {apps
          .filter((app) => !app.hidden)
          .map((app) => (
            <Window key={app.id} title={app.name} active={app.id === active.id} className="w-36">
              <p className="m-0 p-2 font-text type-ui">{app.id === active.id ? "In front" : "Behind"}</p>
            </Window>
          ))}
      </div>
    </div>
  )
}
