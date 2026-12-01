"use client"

import * as React from "react"

import { Combobox, type ComboboxOption } from "@/components/ui/combobox"
import { Label } from "@/components/ui/label"

const FONTS: ComboboxOption[] = [
  { value: "chrome", label: "Chrome" },
  { value: "text", label: "Text" },
  { value: "courier", label: "Courier", keywords: ["monospace", "typewriter"] },
  { value: "helvetica", label: "Helvetica" },
  { value: "palatino", label: "Palatino" },
  { value: "symbol", label: "Symbol" },
  { value: "times", label: "Times" },
  { value: "zapf", label: "Zapf Dingbats", disabled: true },
]

const SIZES: ComboboxOption[] = ["9", "10", "12", "14", "18", "24", "36", "48"].map((size) => ({
  value: size,
  label: `${size} point`,
}))

export default function ComboboxDemo() {
  const [font, setFont] = React.useState("times")

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-2">
        <Label htmlFor="combobox-demo-font" className="w-12">
          Font:
        </Label>
        <Combobox
          id="combobox-demo-font"
          options={FONTS}
          value={font}
          onValueChange={setFont}
          searchPlaceholder="Find a font…"
          emptyText="No font found."
        />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="combobox-demo-size" className="w-12">
          Size:
        </Label>
        <Combobox id="combobox-demo-size" options={SIZES} placeholder="Choose a size" deselectable />
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor="combobox-demo-disabled" className="w-12">
          Style:
        </Label>
        <Combobox id="combobox-demo-disabled" options={FONTS} placeholder="Plain" disabled />
      </div>
    </div>
  )
}
