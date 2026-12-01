"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

const TOOLS = ["Pencil", "Brush", "Eraser", "Lasso", "Bucket", "Spray"]

export default function PopoverDemo() {
  const [tool, setTool] = React.useState("Pencil")

  return (
    <div className="flex flex-wrap items-start gap-4 pb-28">
      <Popover>
        <PopoverTrigger asChild>
          <Button>Dimensions…</Button>
        </PopoverTrigger>
        <PopoverContent align="start" aria-labelledby="popover-dimensions-title">
          <PopoverHeader>
            <PopoverTitle id="popover-dimensions-title">Dimensions</PopoverTitle>
            <PopoverDescription>Set the size of the picture.</PopoverDescription>
          </PopoverHeader>
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
            <Label htmlFor="popover-width">Width:</Label>
            <Input id="popover-width" defaultValue="512" />
            <Label htmlFor="popover-height">Height:</Label>
            <Input id="popover-height" defaultValue="342" />
          </div>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button>Tools: {tool}</Button>
        </PopoverTrigger>
        <PopoverContent titleBar closeLabel="Close Tools" aria-label="Tools" align="start" className="w-auto">
          <div role="group" aria-label="Tools" className="grid grid-cols-2 gap-px border border-ink bg-ink">
            {TOOLS.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={tool === name}
                onClick={() => setTool(name)}
                className="h-(--s7-control-height) min-w-16 cursor-default border-0 bg-paper px-2 font-chrome type-chrome text-ink active:bg-ink active:text-paper aria-pressed:bg-ink aria-pressed:text-paper"
              >
                {name}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
