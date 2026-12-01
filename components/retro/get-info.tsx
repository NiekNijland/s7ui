"use client"

import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/*
 * The content of a Finder "Get Info" window. Put it in a Window titled
 * "<name> Info" with only a close box:
 *
 *   <Window title="Read Me Info" onClose={close} shadeable={false}>
 *     <GetInfo icon={<DocumentIcon />} name="Read Me" … />
 *   </Window>
 *
 * Layout as in System 7: big icon and name on top, then right-aligned
 * labels with colons ("Kind:", "Size:", "Where:") in the chrome face and
 * values in the text face in a <dl>, a Comments box, and the Locked check
 * box at the bottom left. Locking makes editable comments read-only.
 */

type GetInfoField = {
  /** Written with a colon; a trailing colon you pass is not doubled. */
  label: string
  value: React.ReactNode
  /** Draw a line above this field to start a new group. */
  divider?: boolean
}

type GetInfoProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** A 32×32 icon. */
  icon: React.ReactNode
  name: React.ReactNode
  /** Line under the name, e.g. "System 7.1". */
  kind?: React.ReactNode
  fields?: readonly GetInfoField[]
  /** Read-only comments, or the controlled value when `editable`. */
  comments?: string
  defaultComments?: string
  onCommentsChange?: (comments: string) => void
  /** Comments become a text field. Locked items stay read-only. */
  editable?: boolean
  /** Same as labels.comments. */
  commentsLabel?: string
  /** Hide the Locked check box with `showLocked={false}`. */
  showLocked?: boolean
  locked?: boolean
  defaultLocked?: boolean
  onLockedChange?: (locked: boolean) => void
  /** Same as labels.locked. */
  lockedLabel?: string
  /** Replace the English strings (commentsLabel/lockedLabel win when set). */
  labels?: Partial<GetInfoLabels>
}

type GetInfoLabels = {
  comments: string
  locked: string
}

function withColon(label: string) {
  return `${label.replace(/:\s*$/, "")}:`
}

function GetInfo({
  icon,
  name,
  kind,
  fields = [],
  comments,
  defaultComments,
  onCommentsChange,
  editable = false,
  commentsLabel: commentsLabelProp,
  showLocked = true,
  locked: lockedProp,
  defaultLocked = false,
  onLockedChange,
  lockedLabel: lockedLabelProp,
  labels,
  className,
  ...props
}: GetInfoProps) {
  const commentsLabel = commentsLabelProp ?? labels?.comments ?? "Comments"
  const lockedLabel = lockedLabelProp ?? labels?.locked ?? "Locked"
  const [innerLocked, setInnerLocked] = React.useState(defaultLocked)
  const locked = lockedProp ?? innerLocked
  const commentsId = React.useId()
  const lockedId = React.useId()

  const setLocked = (next: boolean) => {
    if (lockedProp === undefined) setInnerLocked(next)
    onLockedChange?.(next)
  }

  return (
    <div data-slot="get-info" className={cn("flex flex-col gap-3 p-3 text-ink", className)} {...props}>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="m-0 font-chrome type-chrome break-words">{name}</p>
          {kind && <p className="m-0 font-text type-ui">{kind}</p>}
        </div>
      </div>

      {fields.length > 0 && (
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-2 border-t border-ink pt-2">
          {fields.map((field, index) => (
            <div
              key={`${field.label}-${index}`}
              className={cn(
                "col-span-2 grid grid-cols-subgrid py-0.5",
                field.divider && "mt-1.5 border-t border-ink pt-2",
              )}
            >
              <dt className="text-right font-chrome type-chrome whitespace-nowrap">{withColon(field.label)}</dt>
              <dd className="m-0 min-w-0 font-text type-ui break-words">{field.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {(editable || comments !== undefined || defaultComments !== undefined) && (
        <div className="flex flex-col gap-1">
          {editable ? (
            <>
              <Label htmlFor={commentsId}>{withColon(commentsLabel)}</Label>
              <Textarea
                id={commentsId}
                value={comments}
                defaultValue={comments === undefined ? defaultComments : undefined}
                onChange={(event) => onCommentsChange?.(event.target.value)}
                readOnly={locked}
                rows={3}
                className="min-h-14 resize-none font-text type-ui read-only:text-gray-dark"
              />
            </>
          ) : (
            <>
              <p id={commentsId} className="m-0 font-chrome type-chrome">
                {withColon(commentsLabel)}
              </p>
              <div
                role="note"
                aria-labelledby={commentsId}
                className="min-h-14 border border-ink px-2 py-1 font-text type-ui break-words whitespace-pre-line"
              >
                {comments ?? defaultComments}
              </div>
            </>
          )}
        </div>
      )}

      {showLocked && (
        <div className="flex items-center gap-2 pt-1">
          <Checkbox id={lockedId} checked={locked} onCheckedChange={(checked) => setLocked(checked === true)} />
          <Label htmlFor={lockedId}>{lockedLabel}</Label>
        </div>
      )}
    </div>
  )
}

export { GetInfo, type GetInfoField, type GetInfoLabels, type GetInfoProps }
