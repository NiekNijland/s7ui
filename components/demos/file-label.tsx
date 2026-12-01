import { FILE_LABELS, FileLabelDot, FileLabelTag, type FileLabelNames } from "@/components/retro/file-label"

// Renamed like the Labels control panel: a status per label.
const STATUS: FileLabelNames = {
  none: "Archived",
  "in-progress": "In progress",
  cool: "Shared",
  "project-1": "Published",
}

export default function FileLabelDemo() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <section>
        <h3 className="mb-2 font-chrome type-chrome">Default names</h3>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 font-text type-ui">
          {FILE_LABELS.map((label) => (
            <li key={label}>
              <FileLabelTag label={label} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="mb-2 font-chrome type-chrome">Renamed</h3>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 font-text type-ui">
          {(["project-1", "cool", "in-progress", "none"] as const).map((label) => (
            <li key={label}>
              <FileLabelTag label={label} names={STATUS} />
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-2 font-text type-ui">
          A dot on its own (named for screen readers): <FileLabelDot label="hot" />
        </p>
      </section>
    </div>
  )
}
