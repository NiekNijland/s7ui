"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Slider } from "@/components/ui/slider"

export default function DrawerDemo() {
  const [volume, setVolume] = React.useState([5])

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="default">Sound…</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Sound</DrawerTitle>
            <DrawerDescription>Drag the title bar down, or press Esc, to put it away.</DrawerDescription>
          </DrawerHeader>
          <div className="flex items-center gap-3 px-4">
            <span className="font-text type-ui">Volume:</span>
            <Slider aria-label="Volume" min={0} max={7} step={1} value={volume} onValueChange={setVolume} />
            <span className="w-4 font-text type-ui tabular-nums">{volume[0]}</span>
          </div>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button>Cancel</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="default">OK</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
