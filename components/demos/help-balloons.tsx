"use client"

import { HelpBalloonIcon } from "@/components/retro/alert-icons"
import { Balloon, HelpBalloonsProvider, HelpBalloonsToggle, useHelpBalloons } from "@/components/retro/help-balloons"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Menubar,
  MenubarContent,
  MenubarEnd,
  MenubarIconTrigger,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/ui/menubar"

function Status() {
  const { enabled, toggle } = useHelpBalloons()
  return (
    <p className="flex items-center gap-3 font-text type-ui">
      Balloons are {enabled ? "on" : "off"}.
      <Button size="sm" onClick={toggle}>
        Toggle
      </Button>
    </p>
  )
}

export default function HelpBalloonsDemo() {
  return (
    <HelpBalloonsProvider>
      <div className="flex w-full flex-col gap-6">
        <Menubar aria-label="Demo menu bar" className="border border-ink">
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New Folder</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarEnd>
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
          </MenubarEnd>
        </Menubar>

        <Status />

        <div className="flex flex-wrap items-start gap-6 pt-16">
          <Balloon content="Empties the Trash. Items in it are removed for good.">
            <Button>Empty Trash</Button>
          </Balloon>
          <Balloon content="Puts the selected items back where they came from." side="bottom">
            <Button>Put Away</Button>
          </Balloon>
          <Balloon content="This link opens the documentation.">
            <a href="#help-balloons" className="font-text type-ui underline underline-offset-2">
              Read more
            </a>
          </Balloon>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>Help menu</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <HelpBalloonsToggle as={DropdownMenuItem} showLabel="Turn Balloons On" hideLabel="Turn Balloons Off" />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </HelpBalloonsProvider>
  )
}
