"use client"

import type * as React from "react"

import { DesktopIcon, type DesktopIconProps } from "@/components/retro/desktop-icon"
import { TrashIcon } from "@/components/retro/icons"

/*
 * The Trash on the desktop. `full` swaps in the bulging can with its lid
 * pushed up by paper, and tells screen readers it is full. Opening it
 * (`onOpen`) or emptying it is up to you, e.g. with an alert dialog.
 */

type TrashProps = Omit<DesktopIconProps, "icon" | "label"> & {
  /** Something is in the Trash. */
  full?: boolean
  /** Name under the icon. */
  label?: React.ReactNode
  /** Read after the name by screen readers when the Trash is full. */
  fullText?: string
}

function Trash({ full = false, label = "Trash", fullText = "full", ...props }: TrashProps) {
  return (
    <DesktopIcon
      data-full={full}
      icon={<TrashIcon full={full} />}
      // A string label gets "Trash, full" as one name; the sr-only span would be read as "Trash , full".
      aria-label={full && typeof label === "string" ? `${label}, ${fullText}` : undefined}
      label={
        <>
          {label}
          {full && typeof label !== "string" && <span className="sr-only">, {fullText}</span>}
        </>
      }
      {...props}
    />
  )
}

export { Trash, type TrashProps }
