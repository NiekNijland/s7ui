"use client"

import * as React from "react"

import { FindFile, FindFileDialog, type FindCriteria } from "@/components/retro/find-file"
import { Button } from "@/components/ui/button"

function describe(criteria: FindCriteria) {
  return `${criteria.attribute} ${criteria.operator} “${criteria.value}”, scope: ${criteria.scope}${
    criteria.allAtOnce ? ", all at once" : ""
  }`
}

export default function FindFileDemo() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState<FindCriteria | null>(null)

  return (
    <div className="flex flex-col items-start gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setOpen(true)}>Find…</Button>
        <p className="m-0 font-text type-ui" aria-live="polite">
          {last ? `Find: ${describe(last)}` : "Nothing searched yet."}
        </p>
      </div>
      <FindFileDialog open={open} onOpenChange={setOpen} onFind={setLast} defaultValue="Letter" />

      <div className="w-full max-w-[480px] s7-modal-frame">
        <div className="border-2 border-ink p-4">
          <FindFile aria-label="Find (embedded)" defaultMoreChoices defaultValue="Report" onFind={setLast} />
        </div>
      </div>
    </div>
  )
}
