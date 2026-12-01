"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const SIDES = ["top", "right", "bottom", "left"] as const

export default function SheetDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="default">Get Info</Button>
        </SheetTrigger>
        <SheetContent title="Newsletter Info">
          <SheetHeader>
            <SheetTitle>Newsletter</SheetTitle>
            <SheetDescription>Change the name and comments of this document.</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="sheet-name">Name:</Label>
              <Input id="sheet-name" defaultValue="Newsletter" />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="sheet-locked" />
              <Label htmlFor="sheet-locked">Locked</Label>
            </div>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button>Cancel</Button>
            </SheetClose>
            <SheetClose asChild>
              <Button variant="default">Save</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {SIDES.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button>{side[0].toUpperCase() + side.slice(1)}</Button>
          </SheetTrigger>
          <SheetContent side={side} title={`From the ${side}`}>
            <SheetHeader>
              <SheetDescription>This sheet slid in from the {side} edge in four hard steps.</SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant="default">OK</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}
