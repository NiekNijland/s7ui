"use client"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const SIDES = ["top", "right", "bottom", "left"] as const

export default function TooltipDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6 p-12">
      {SIDES.map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button>{side[0].toUpperCase() + side.slice(1)}</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>A balloon on the {side}.</TooltipContent>
        </Tooltip>
      ))}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="default">Long</Button>
        </TooltipTrigger>
        <TooltipContent>
          Tooltips wrap at 16rem. Move the pointer onto the balloon to read it; Esc closes it.
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
