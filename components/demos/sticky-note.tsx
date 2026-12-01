"use client"

import * as React from "react"

import { StickyNote } from "@/components/retro/sticky-note"

export default function StickiesDemo() {
  const [open, setOpen] = React.useState(true)

  return (
    <div className="flex flex-wrap items-start gap-6 s7-desktop p-4">
      {open ? (
        <StickyNote title="Note" onClose={() => setOpen(false)} className="w-56">
          <p className="m-0">Call the printer shop before Friday.</p>
        </StickyNote>
      ) : (
        <button type="button" className="bg-paper px-2 font-chrome type-chrome" onClick={() => setOpen(true)}>
          Bring the note back
        </button>
      )}
      <StickyNote
        title="Note Pad"
        className="w-56"
        bodyClassName="min-h-24"
        pages={[
          <p key="1" className="m-0">
            Page one. Click the folded corner or the arrows.
          </p>,
          <p key="2" className="m-0">
            Page two.
          </p>,
          <p key="3" className="m-0">
            Page three. After the last page it starts again at one.
          </p>,
        ]}
      />
    </div>
  )
}
