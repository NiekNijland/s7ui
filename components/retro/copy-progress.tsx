"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

/*
 * The file browser's copy progress dialog: "Items remaining to be copied",
 * the item being copied, a progress bar and a Stop button, in the
 * title-less modal frame of System 7 progress dialogs. It is modeless:
 * it renders where you put it (usually a fixed spot a third of the way
 * down the screen) and blocks nothing.
 *
 *   <CopyProgress remaining={12} current="Letter to Ann" value={40} onStop={stop} />
 *
 * - `value` is 0–`max`; leave it out for the barber pole (preparing).
 * - Screen readers also hear the counts through a polite live region that
 *   speaks at most every `announceInterval` ms (the last state always
 *   gets through), so a fast copy does not flood them.
 * - Esc and ⌘. (Ctrl+. too) inside the dialog press Stop, as ⌘. did.
 */

type CopyProgressLabels = {
  /** Accessible name of the dialog. */
  dialog?: string
  /** "Items remaining to be copied:" */
  remaining?: string
  /** "Copying:" (or "Reading:", "Writing:", "Deleting:"…) */
  current?: string
  /** Text of the Stop button. */
  stop?: string
  /** What screen readers hear; defaults to "12 items remaining. Copying Letter to Ann." */
  announce?: (remaining: number, current: string | undefined) => string
}

type CopyProgressProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Items still to copy. */
  remaining: number
  /** Name of the item being copied. */
  current?: React.ReactNode
  /** Progress, 0–max. Leave undefined for an indeterminate bar. */
  value?: number
  max?: number
  /** Called by the Stop button, Esc and ⌘-period. Hides the button when omitted. */
  onStop?: () => void
  /** Grays the Stop button, e.g. while finishing up. */
  stopDisabled?: boolean
  /** Minimum time between screen reader announcements, in ms. */
  announceInterval?: number
  labels?: CopyProgressLabels
}

const DEFAULT_LABELS = {
  dialog: "Copy progress",
  remaining: "Items remaining to be copied:",
  current: "Copying:",
  stop: "Stop",
  announce: (remaining: number, current: string | undefined) =>
    `${remaining} ${remaining === 1 ? "item" : "items"} remaining.${current ? ` Copying ${current}.` : ""}`,
} satisfies Required<CopyProgressLabels>

/** Lets `value` through at most once per `interval` ms; the latest value always arrives. */
function useThrottled<T>(value: T, interval: number) {
  const [shown, setShown] = React.useState(value)
  const last = React.useRef(0)

  React.useEffect(() => {
    const wait = last.current + interval - Date.now()
    const timer = window.setTimeout(
      () => {
        last.current = Date.now()
        setShown(value)
      },
      Math.max(0, wait),
    )
    return () => window.clearTimeout(timer)
  }, [value, interval])

  return shown
}

function textOf(node: React.ReactNode): string | undefined {
  if (typeof node === "string" || typeof node === "number") return String(node)
  return undefined
}

function CopyProgress({
  remaining,
  current,
  value,
  max = 100,
  onStop,
  stopDisabled = false,
  announceInterval = 2000,
  labels,
  className,
  onKeyDown,
  ...props
}: CopyProgressProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const announcement = useThrottled(text.announce(remaining, textOf(current)), announceInterval)

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={text.dialog}
      data-slot="copy-progress"
      className={cn("w-full max-w-[360px] s7-modal-frame text-ink", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !onStop || stopDisabled) return
        if (event.key === "Escape" || (event.key === "." && (event.metaKey || event.ctrlKey))) {
          event.preventDefault()
          onStop()
        }
      }}
      {...props}
    >
      <div className="flex flex-col gap-3 border-2 border-ink px-4 pt-3 pb-4">
        <dl className="m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 font-chrome type-chrome">
          <dt>{text.remaining}</dt>
          <dd data-slot="copy-progress-remaining" className="m-0 tabular-nums">
            {remaining}
          </dd>
          <dt>{text.current}</dt>
          <dd data-slot="copy-progress-current" className="m-0 truncate">
            {current}
          </dd>
        </dl>
        <Progress aria-label={text.dialog} value={value} max={max} indeterminate={value === undefined} />
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
        {onStop && (
          <div className="flex justify-end">
            <Button
              data-slot="copy-progress-stop"
              onClick={onStop}
              disabled={stopDisabled}
              aria-keyshortcuts="Escape Meta+Period"
            >
              {text.stop}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export { CopyProgress, type CopyProgressLabels, type CopyProgressProps }
