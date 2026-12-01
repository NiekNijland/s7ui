"use client"

import * as React from "react"

import { GetInfo } from "@/components/retro/get-info"
import { DocumentIcon } from "@/components/retro/icons"
import { Window } from "@/components/retro/window"

export default function GetInfoDemo() {
  const [open, setOpen] = React.useState(true)
  const [comments, setComments] = React.useState("Start here: what is in this disk and how it is organised.")

  if (!open) {
    return (
      <button type="button" className="font-chrome type-chrome underline" onClick={() => setOpen(true)}>
        Open Read Me Info
      </button>
    )
  }

  return (
    <Window title="Read Me Info" onClose={() => setOpen(false)} shadeable={false} className="max-w-sm">
      <GetInfo
        icon={<DocumentIcon />}
        name="Read Me"
        kind="Last opened Mon, Mar 2, 1992"
        fields={[
          { label: "Kind", value: "Text document" },
          { label: "Size", value: "8K on disk (6,412 bytes used)" },
          { label: "Where", value: "Hard Disk: Projects:" },
          { label: "Created", value: "Sat, Feb 1, 1992, 10:14 AM", divider: true },
          { label: "Modified", value: "Mon, Mar 2, 1992, 4:48 PM" },
          { label: "Label", value: "Cool" },
        ]}
        editable
        comments={comments}
        onCommentsChange={setComments}
      />
    </Window>
  )
}
