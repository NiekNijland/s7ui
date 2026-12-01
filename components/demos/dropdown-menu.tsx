"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PopupTriangleGlyph } from "@/components/ui/pixel-glyphs"

export default function DropdownMenuDemo() {
  const [size, setSize] = React.useState("12")
  const [bold, setBold] = React.useState(false)
  const [italic, setItalic] = React.useState(true)

  return (
    <div className="flex flex-wrap items-start gap-4">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>
            Style <PopupTriangleGlyph />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuCheckboxItem
              checked={!bold && !italic}
              onCheckedChange={() => {
                setBold(false)
                setItalic(false)
              }}
            >
              Plain Text <DropdownMenuShortcut>T</DropdownMenuShortcut>
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={bold} onCheckedChange={(checked) => setBold(checked === true)}>
              <span className="font-bold">Bold</span> <DropdownMenuShortcut>B</DropdownMenuShortcut>
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={italic} onCheckedChange={(checked) => setItalic(checked === true)}>
              <span className="italic">Italic</span> <DropdownMenuShortcut>I</DropdownMenuShortcut>
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem disabled>
              <span className="underline">Underline</span> <DropdownMenuShortcut>U</DropdownMenuShortcut>
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Size</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={size} onValueChange={setSize}>
            {["9", "10", "12", "14", "18", "24"].map((value) => (
              <DropdownMenuRadioItem key={value} value={value}>
                {value} Point
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Font</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Pixelify Sans</DropdownMenuItem>
              <DropdownMenuItem>Inter</DropdownMenuItem>
              <DropdownMenuItem>JetBrains Mono</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            Delete Style… <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="font-text type-ui">
        {size} pt{bold ? ", bold" : ""}
        {italic ? ", italic" : ""}
      </p>
    </div>
  )
}
