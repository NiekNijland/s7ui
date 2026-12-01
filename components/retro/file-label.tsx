import type * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { cn } from "@/lib/utils"

/*
 * Finder labels, as in the System 7 Label menu: seven colours with names
 * you can rename (the Labels control panel did the same). The colours are
 * the `label-*` tokens from the theme.
 */

type FileLabel = "none" | "essential" | "hot" | "in-progress" | "cool" | "personal" | "project-1" | "project-2"

type FileLabelNames = Partial<Record<FileLabel, string>>

/** Label menu order. */
const FILE_LABELS: readonly FileLabel[] = [
  "none",
  "essential",
  "hot",
  "in-progress",
  "cool",
  "personal",
  "project-1",
  "project-2",
]

const DEFAULT_FILE_LABEL_NAMES: Record<FileLabel, string> = {
  none: "None",
  essential: "Essential",
  hot: "Hot",
  "in-progress": "In Progress",
  cool: "Cool",
  personal: "Personal",
  "project-1": "Project 1",
  "project-2": "Project 2",
}

/** @deprecated Use DEFAULT_FILE_LABEL_NAMES. */
const FINDER_LABEL_NAMES = DEFAULT_FILE_LABEL_NAMES

/* Full class names so Tailwind finds them. */
const LABEL_CLASSES: Record<FileLabel, { text: string; bg: string }> = {
  none: { text: "", bg: "bg-paper" },
  essential: { text: "text-label-essential", bg: "bg-label-essential" },
  hot: { text: "text-label-hot", bg: "bg-label-hot" },
  "in-progress": { text: "text-label-in-progress", bg: "bg-label-in-progress" },
  cool: { text: "text-label-cool", bg: "bg-label-cool" },
  personal: { text: "text-label-personal", bg: "bg-label-personal" },
  "project-1": { text: "text-label-project-1", bg: "bg-label-project-1" },
  "project-2": { text: "text-label-project-2", bg: "bg-label-project-2" },
}

/** The display name of a label, with optional renames. */
function fileLabelName(label: FileLabel, names?: FileLabelNames) {
  return names?.[label] ?? DEFAULT_FILE_LABEL_NAMES[label]
}

/** CSS colour of a label (`undefined` for "none"). */
function fileLabelColor(label: FileLabel) {
  return label === "none" ? undefined : `var(--s7-label-${label})`
}

/**
 * Tailwind class for a label: `text` tints currentColor (and so the ink
 * of a Bitmap icon), `bg` fills a swatch.
 */
function fileLabelClass(label: FileLabel, kind: "text" | "bg" = "text") {
  return LABEL_CLASSES[label][kind]
}

/** Sort key in Label menu order. */
function fileLabelIndex(label: FileLabel | undefined) {
  return FILE_LABELS.indexOf(label ?? "none")
}

const DOT = [
  "...####...",
  ".##xxxx##.",
  ".#xxxxxx#.",
  "#xxxxxxxx#",
  "#xxxxxxxx#",
  "#xxxxxxxx#",
  "#xxxxxxxx#",
  ".#xxxxxx#.",
  ".##xxxx##.",
  "...####...",
]

const DOT_PALETTES = {} as Record<FileLabel, Record<string, string>>
for (const label of FILE_LABELS) DOT_PALETTES[label] = { x: fileLabelColor(label) ?? "var(--s7-white, #fff)" }

type FileLabelDotProps = Omit<BitmapProps, "rows" | "palette"> & {
  label: FileLabel
  names?: FileLabelNames
}

/**
 * A 10px stepped dot in the label colour with a 1px ink ring ("none" is
 * hollow). It is an image named after the label; pass `aria-hidden` when
 * the name is already written next to it.
 */
function FileLabelDot({ label, names, className, "aria-hidden": ariaHidden, ...props }: FileLabelDotProps) {
  return (
    <Bitmap
      data-slot="file-label-dot"
      data-label={label}
      rows={DOT}
      palette={DOT_PALETTES[label]}
      title={ariaHidden ? undefined : fileLabelName(label, names)}
      aria-hidden={ariaHidden}
      className={cn("text-ink", className)}
      {...props}
    />
  )
}

/** Dot plus name, as in the list view's Label column. */
function FileLabelTag({
  label,
  names,
  className,
  ...props
}: React.ComponentProps<"span"> & { label: FileLabel; names?: FileLabelNames }) {
  return (
    <span data-slot="file-label" className={cn("inline-flex items-center gap-1.5", className)} {...props}>
      <FileLabelDot label={label} aria-hidden />
      {fileLabelName(label, names)}
    </span>
  )
}

export {
  FileLabelDot,
  FileLabelTag,
  FILE_LABELS,
  DEFAULT_FILE_LABEL_NAMES,
  FINDER_LABEL_NAMES,
  fileLabelName,
  fileLabelColor,
  fileLabelClass,
  fileLabelIndex,
  type FileLabel,
  type FileLabelNames,
  type FileLabelDotProps,
}
