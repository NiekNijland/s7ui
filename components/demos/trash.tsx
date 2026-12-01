"use client"

import * as React from "react"

import { Trash } from "@/components/retro/trash"

export default function TrashDemo() {
  const [full, setFull] = React.useState(true)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4 s7-desktop p-4">
        <Trash full={full} onOpen={() => setFull(false)} />
        <Trash label="Empty Trash" />
      </div>
      <p className="font-text type-ui text-gray-dark" aria-live="polite">
        {full ? "Double-click the full Trash to empty it." : "The Trash is empty."}
      </p>
    </div>
  )
}
