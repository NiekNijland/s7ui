"use client"

import * as React from "react"

import { ControlPanel, ControlPanelSection } from "@/components/retro/control-panel"
import {
  DEFAULT_FILE_LABEL_NAMES,
  FILE_LABELS,
  fileLabelClass,
  type FileLabel,
  type FileLabelNames,
} from "@/components/retro/file-label"
import { Bitmap } from "@/components/ui/bitmap"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/*
 * A Labels control panel: the seven file label colours, each with an
 * editable name. Pass the names to FileLabelTag / fileLabelName() so
 * renames show up everywhere.
 *
 *   const [names, setNames] = React.useState(DEFAULT_LABEL_NAMES)
 *   <LabelsPanel value={names} onChange={setNames} />
 *
 * onChange fires on every keystroke with all seven names. A name left
 * empty goes back to its default when the field loses focus.
 */

type EditableLabel = Exclude<FileLabel, "none">

const EDITABLE_LABELS = FILE_LABELS.filter((label): label is EditableLabel => label !== "none")

type LabelNames = Record<EditableLabel, string>

const DEFAULT_LABEL_NAMES = Object.fromEntries(
  EDITABLE_LABELS.map((label) => [label, DEFAULT_FILE_LABEL_NAMES[label]]),
) as LabelNames

type LabelsPanelLabels = {
  title: string
  /** Accessible name of a name field, e.g. "Label 1 name (orange)". */
  field: (index: number, color: string) => string
  /** Colour names, read with each field (the swatch itself is not text). */
  colors: Record<EditableLabel, string>
}

const DEFAULT_LABELS: LabelsPanelLabels = {
  title: "Labels",
  field: (index, color) => `Label ${index} name (${color})`,
  colors: {
    essential: "orange",
    hot: "red",
    "in-progress": "magenta",
    cool: "cyan",
    personal: "blue",
    "project-1": "dark green",
    "project-2": "brown",
  },
}

const TAG_ICON = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "..........###################...",
  ".........#ooooooooooooooooooo#..",
  "........#oooooooooooooooooooo#..",
  ".......#ooooooooooooooooooooo#..",
  "......#oooooooooooooooooooooo#..",
  ".....#oooo###ooooooooooooooo#...",
  "....#ooo#ooo#oo#########oooo#...",
  "...#oooo#ooo#oooooooooooooo#....",
  "..#ooooo#ooo#oo######ooooo#.....",
  "...#oooo#ooo#oooooooooooo#......",
  "....#ooo#ooo#ooooooooooo#.......",
  ".....#oooo###ooooooooooo#.......",
  "......#ooooooooooooooooo#.......",
  ".......#oooooooooooooooo#.......",
  "........#ooooooooooooooo#.......",
  ".........#oooooooooooooo#.......",
  "..........###############.......",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
]

type LabelsPanelProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** Draw the outer frame (pass false inside a <Window>). */
  framed?: boolean
  /** The seven names (controlled). Missing ones use the defaults. */
  value?: FileLabelNames
  defaultValue?: FileLabelNames
  onChange?: (names: LabelNames) => void
  /** Longest name. */
  maxLength?: number
  labels?: Partial<Omit<LabelsPanelLabels, "colors">> & { colors?: Partial<Record<EditableLabel, string>> }
}

function LabelsPanel({
  value,
  defaultValue,
  onChange,
  maxLength = 31,
  labels: labelsProp,
  className,
  ...props
}: LabelsPanelProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp, colors: { ...DEFAULT_LABELS.colors, ...labelsProp?.colors } }
  const [local, setLocal] = React.useState<LabelNames>({ ...DEFAULT_LABEL_NAMES, ...defaultValue })
  const names: LabelNames = value ? { ...DEFAULT_LABEL_NAMES, ...value } : local

  const rename = (label: EditableLabel, name: string) => {
    const next = { ...names, [label]: name }
    setLocal(next)
    onChange?.(next)
  }

  return (
    <ControlPanel data-slot="labels-panel" className={cn("w-[280px]", className)} {...props}>
      <ControlPanelSection icon={<Bitmap rows={TAG_ICON} />} label={labels.title}>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {EDITABLE_LABELS.map((label, index) => (
            <li key={label} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                data-label={label}
                className={cn(
                  "h-3 w-6 shrink-0 border border-ink forced-color-adjust-none",
                  fileLabelClass(label, "bg"),
                )}
              />
              <Input
                value={names[label]}
                maxLength={maxLength}
                spellCheck={false}
                aria-label={labels.field(index + 1, labels.colors[label])}
                onChange={(event) => rename(label, event.target.value)}
                onBlur={(event) => {
                  if (!event.target.value.trim()) rename(label, DEFAULT_LABEL_NAMES[label])
                }}
                className="min-w-0 flex-1"
              />
            </li>
          ))}
        </ul>
      </ControlPanelSection>
    </ControlPanel>
  )
}

export { LabelsPanel, DEFAULT_LABEL_NAMES, type LabelsPanelProps, type LabelsPanelLabels, type LabelNames }
