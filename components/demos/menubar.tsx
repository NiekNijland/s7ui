"use client"

import * as React from "react"

import { HelpBalloonIcon } from "@/components/retro/alert-icons"
import { HelpBalloonsProvider, HelpBalloonsToggle } from "@/components/retro/help-balloons"
import { Bitmap } from "@/components/ui/bitmap"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarClock,
  MenubarContent,
  MenubarEnd,
  MenubarIconTrigger,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"

/*
 * Stand-ins for your own artwork: a star for the logo, a window for the
 * application menu. Resize the window: below 28rem the clock hides and the
 * titles scroll inside the bar.
 */
const LOGO = [
  "......#......",
  ".....###.....",
  ".....###.....",
  "#############",
  ".###########.",
  "..#########..",
  "...#######...",
  "..####.####..",
  "..###...###..",
  ".##.......##.",
]

const APP = [
  "################",
  "#..............#",
  "################",
  "#..............#",
  "#..######......#",
  "#..............#",
  "#..##########..#",
  "#..............#",
  "#..#######.....#",
  "#..............#",
  "################",
]

export default function MenubarDemo() {
  const [view, setView] = React.useState("icon")
  const [grid, setGrid] = React.useState(true)
  const [last, setLast] = React.useState("Nothing chosen yet.")

  return (
    <HelpBalloonsProvider>
      <div className="flex w-full flex-col border border-ink">
        <Menubar aria-label="Demo menu bar">
          <MenubarMenu>
            <MenubarIconTrigger label="Main menu">
              <Bitmap rows={LOGO} />
            </MenubarIconTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setLast("About This Computer…")}>About This Computer…</MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={() => setLast("Calculator")}>Calculator</MenubarItem>
              <MenubarItem onSelect={() => setLast("Notes")}>Notes</MenubarItem>
              <MenubarItem onSelect={() => setLast("Clippings")}>Clippings</MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setLast("New Folder")}>
                New Folder <MenubarShortcut>N</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={() => setLast("Open")}>
                Open <MenubarShortcut>O</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>
                Print <MenubarShortcut>P</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={() => setLast("Close Window")}>
                Close Window <MenubarShortcut>W</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={() => setLast("Get Info")}>
                Get Info <MenubarShortcut>I</MenubarShortcut>
              </MenubarItem>
              <MenubarSub>
                <MenubarSubTrigger>Sharing</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onSelect={() => setLast("Share this folder")}>Share this folder</MenubarItem>
                  <MenubarItem onSelect={() => setLast("Users & Groups")}>Users &amp; Groups…</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem disabled>Page Setup…</MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem disabled>
                Undo <MenubarShortcut>Z</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={() => setLast("Redo")}>
                Redo <MenubarShortcut>⇧⌘Z</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={() => setLast("Cut")}>
                Cut <MenubarShortcut>X</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={() => setLast("Copy")}>
                Copy <MenubarShortcut>C</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={() => setLast("Paste")}>
                Paste <MenubarShortcut>V</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={() => setLast("Clear")}>Clear</MenubarItem>
              <MenubarItem onSelect={() => setLast("Select All")}>
                Select All <MenubarShortcut>A</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarLabel>Show items</MenubarLabel>
              <MenubarRadioGroup value={view} onValueChange={setView}>
                <MenubarRadioItem value="icon">by Icon</MenubarRadioItem>
                <MenubarRadioItem value="small-icon">by Small Icon</MenubarRadioItem>
                <MenubarRadioItem value="name">by Name</MenubarRadioItem>
                <MenubarRadioItem value="date">by Date</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSeparator />
              <MenubarCheckboxItem checked={grid} onCheckedChange={(checked) => setGrid(checked === true)}>
                Snap to Grid
              </MenubarCheckboxItem>
            </MenubarContent>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger>Special</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={() => setLast("Clean Up Window")}>Clean Up Window</MenubarItem>
              <MenubarItem onSelect={() => setLast("Eject")}>
                Eject <MenubarShortcut>E</MenubarShortcut>
              </MenubarItem>
              <MenubarItem variant="destructive" onSelect={() => setLast("Empty Trash…")}>
                Empty Trash…
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={() => setLast("Restart")}>Restart</MenubarItem>
              <MenubarItem onSelect={() => setLast("Shut Down")}>Shut Down</MenubarItem>
            </MenubarContent>
          </MenubarMenu>

          <MenubarMenu>
            <MenubarTrigger disabled>Label</MenubarTrigger>
          </MenubarMenu>

          <MenubarEnd>
            <MenubarClock />
            <MenubarMenu>
              <MenubarIconTrigger label="Help">
                <HelpBalloonIcon />
              </MenubarIconTrigger>
              <MenubarContent align="end">
                <MenubarItem disabled>About Balloon Help…</MenubarItem>
                <MenubarSeparator />
                <HelpBalloonsToggle />
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarIconTrigger label="Application menu: Desktop">
                <Bitmap rows={APP} />
              </MenubarIconTrigger>
              <MenubarContent align="end">
                <MenubarItem onSelect={() => setLast("Hide Desktop")}>Hide Desktop</MenubarItem>
                <MenubarItem onSelect={() => setLast("Hide Others")}>Hide Others</MenubarItem>
                <MenubarItem disabled>Show All</MenubarItem>
                <MenubarSeparator />
                <MenubarCheckboxItem checked>Desktop</MenubarCheckboxItem>
              </MenubarContent>
            </MenubarMenu>
          </MenubarEnd>
        </Menubar>
        <p className="h-40 s7-desktop p-4">
          <span className="bg-paper px-1 font-text type-ui">
            {last} View: {view}, grid {grid ? "on" : "off"}.
          </span>
        </p>
      </div>
    </HelpBalloonsProvider>
  )
}
