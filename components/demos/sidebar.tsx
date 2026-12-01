"use client"

import * as React from "react"

import { DocumentIcon, FolderIcon, HardDiskIcon, MailIcon, TrashIcon } from "@/components/retro/icons"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const PLACES = [
  { name: "Hard Disk", icon: HardDiskIcon },
  { name: "Documents", icon: FolderIcon },
  { name: "Projects", icon: FolderIcon },
  { name: "Mail", icon: MailIcon, badge: 3 },
]

const RECENT = ["Newsletter", "Budget", "Read Me"]

export default function SidebarDemo() {
  const [selected, setSelected] = React.useState("Documents")

  return (
    <SidebarProvider className="relative isolate h-80 min-h-0 overflow-hidden s7-frame">
      <Sidebar collapsible="icon" className="absolute h-full">
        <SidebarHeader className="border-b border-ink">
          <p className="m-0 truncate px-2 font-chrome type-chrome group-data-[collapsible=icon]:sr-only">Desktop</p>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Places</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {PLACES.map(({ name, icon: Icon, badge }) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton isActive={selected === name} tooltip={name} onClick={() => setSelected(name)}>
                      <Icon size={16} />
                      <span>{name}</span>
                    </SidebarMenuButton>
                    {badge && <SidebarMenuBadge>{badge}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator variant="dotted" />
          <SidebarGroup>
            <SidebarGroupLabel>Recent</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {RECENT.map((name) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton isActive={selected === name} tooltip={name} onClick={() => setSelected(name)}>
                      <DocumentIcon size={16} />
                      <span>{name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-ink">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Trash" isActive={selected === "Trash"} onClick={() => setSelected("Trash")}>
                <TrashIcon size={16} />
                <span>Trash</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      {/* The docs page already has a <main>: render the inset as a <div>. */}
      <SidebarInset asChild className="min-h-0">
        <div>
          <header className="flex h-8 shrink-0 items-center gap-2 border-b border-ink px-2">
            <SidebarTrigger />
            <span className="font-chrome type-chrome">{selected}</span>
          </header>
          <div className="flex flex-1 items-center justify-center p-4 font-text type-ui text-gray-dark">
            Press ⌘B or the button to fold the sidebar to icons.
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
