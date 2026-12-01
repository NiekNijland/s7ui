"use client"

import * as React from "react"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

const LABELS = ["None", "Essential", "Hot", "In Progress", "Cool", "Personal", "Project 1", "Project 2"]

export default function ContextMenuDemo() {
  const [label, setLabel] = React.useState("None")
  const [locked, setLocked] = React.useState(false)

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="grid h-48 w-full max-w-md place-items-center border border-dashed border-ink s7-desktop p-4 select-none"
      >
        <span className="bg-paper px-2 py-1 font-text type-ui">
          Right-click, long-press or Shift+F10 here · label: {label}
          {locked ? " · locked" : ""}
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>
          Open <ContextMenuShortcut>O</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          Get Info <ContextMenuShortcut>I</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem disabled>
          Duplicate <ContextMenuShortcut>D</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>Make Alias</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>Label</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuLabel>Labels</ContextMenuLabel>
            <ContextMenuRadioGroup value={label} onValueChange={setLabel}>
              {LABELS.map((name) => (
                <ContextMenuRadioItem key={name} value={name}>
                  {name}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuCheckboxItem checked={locked} onCheckedChange={(checked) => setLocked(checked === true)}>
          Locked
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          Move to Trash <ContextMenuShortcut>⌘⌫</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
