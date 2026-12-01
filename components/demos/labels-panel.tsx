"use client"

import * as React from "react"

import { FileLabelTag } from "@/components/retro/file-label"
import { DEFAULT_LABEL_NAMES, LabelsPanel, type LabelNames } from "@/components/retro/labels-panel"
import { Window } from "@/components/retro/window"

export default function LabelsPanelDemo() {
  const [names, setNames] = React.useState<LabelNames>({ ...DEFAULT_LABEL_NAMES, cool: "Shared", hot: "Urgent" })

  return (
    <div className="flex flex-wrap items-start gap-8">
      <Window title="Labels" onClose={() => {}} className="w-fit max-w-full">
        <LabelsPanel value={names} onChange={setNames} framed={false} />
      </Window>
      <section>
        <h3 className="mb-2 font-chrome type-chrome">In use</h3>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 font-text type-ui">
          {(Object.keys(names) as (keyof LabelNames)[]).map((label) => (
            <li key={label}>
              <FileLabelTag label={label} names={names} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
