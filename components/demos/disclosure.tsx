"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Disclosure, DisclosureContent, DisclosureTrigger } from "@/components/ui/disclosure"
import { Label } from "@/components/ui/label"

export default function DisclosureDemo() {
  return (
    <div className="grid max-w-sm gap-4">
      <Disclosure>
        <DisclosureTrigger>More Choices</DisclosureTrigger>
        <DisclosureContent className="flex flex-col gap-2 pt-2 pl-5">
          <div className="flex items-center gap-2">
            <Checkbox id="disclosure-demo-subfolders" defaultChecked />
            <Label htmlFor="disclosure-demo-subfolders">Search inside folders</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="disclosure-demo-case" />
            <Label htmlFor="disclosure-demo-case">Match case</Label>
          </div>
        </DisclosureContent>
      </Disclosure>

      <Disclosure defaultOpen>
        <DisclosureTrigger>System Folder</DisclosureTrigger>
        <DisclosureContent className="pl-5 font-text type-ui">
          <ul className="flex flex-col">
            {["Control Panels", "Extensions", "Fonts", "Preferences", "Startup Items"].map((name) => (
              <li key={name} className="flex h-(--s7-row-height) items-center">
                {name}
              </li>
            ))}
          </ul>
        </DisclosureContent>
      </Disclosure>
    </div>
  )
}
