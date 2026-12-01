"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Shortcut } from "@/components/ui/modifier-glyphs"

function Items() {
  return (
    <>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="File">
        <CommandItem>
          New Folder
          <CommandShortcut>⌘N</CommandShortcut>
        </CommandItem>
        <CommandItem>
          Open
          <CommandShortcut>⌘O</CommandShortcut>
        </CommandItem>
        <CommandItem>
          Get Info
          <CommandShortcut>⌘I</CommandShortcut>
        </CommandItem>
        <CommandItem disabled>
          Sharing…
          <CommandShortcut>⌥⌘S</CommandShortcut>
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="View">
        <CommandItem data-checked>by Icon</CommandItem>
        <CommandItem>by Name</CommandItem>
        <CommandItem>by Date</CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Special">
        <CommandItem>Clean Up Window</CommandItem>
        <CommandItem>Empty Trash…</CommandItem>
        <CommandItem>
          Restart
          <CommandShortcut>⇧⌘R</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </>
  )
}

export default function CommandDemo() {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.shiftKey) return
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <div className="flex flex-col items-start gap-5">
      <Command className="max-w-sm s7-frame" label="Finder commands">
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <Items />
        </CommandList>
      </Command>

      <div className="flex items-center gap-3">
        <Button onClick={() => setOpen(true)}>Open Palette…</Button>
        <span className="font-text type-ui text-gray-dark">
          or press <Shortcut keys="⌘K" />
        </span>
      </div>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <Items />
        </CommandList>
      </CommandDialog>
    </div>
  )
}
