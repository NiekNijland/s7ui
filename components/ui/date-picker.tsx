"use client"

import * as React from "react"
import type { Locale } from "react-day-picker"

import { Bitmap } from "@/components/ui/bitmap"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/*
 * A date field: shadcn's Popover + Calendar recipe, ready to use. The
 * closed control reads like a date in a Get Info window ("Tue, Dec 1,
 * 2026") inside a 1px field frame, with a small desk-calendar glyph; it
 * opens the desk calendar below, with the chosen day (or today) focused.
 * Picking a day closes it.
 *
 *   <DatePicker value={date} onValueChange={setDate} />
 *
 * `value={null}` is a controlled empty field. Change the wording with
 * `placeholder` and `formatDate` (or `locale`, which also localises the
 * calendar). Pass `timeZone` (e.g. "UTC") when the field is server
 * rendered, so the server and the browser print the same day.
 */

// An original desk-calendar glyph, 12×11: two rings, a black band, a grid of days.
const CALENDAR_GLYPH = [
  "..#......#..",
  "############",
  "############",
  "#..........#",
  "#.##.##.##.#",
  "#..........#",
  "#.##.##.##.#",
  "#..........#",
  "#.##.##....#",
  "#..........#",
  "############",
]

type DatePickerProps = Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange"> & {
  /** The chosen date (controlled). `null` for none. */
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (date: Date | undefined) => void
  /** Shown while no date is chosen. */
  placeholder?: string
  /** Turns the date into the text shown in the field. */
  formatDate?: (date: Date) => string
  /** date-fns / react-day-picker locale for the calendar and the default format. */
  locale?: Partial<Locale>
  /** IANA time zone for the default format and the calendar (e.g. "UTC"). */
  timeZone?: string
  /** Passed on to the <Calendar> (e.g. `disabled`, `startMonth`, `captionLayout`). */
  calendarProps?: Omit<React.ComponentProps<typeof Calendar>, "mode" | "selected" | "onSelect" | "required">
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  contentClassName?: string
  /** Accessible name of the pop-up calendar (a dialog). */
  calendarLabel?: string
}

function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  placeholder = "Pick a date",
  formatDate,
  locale,
  timeZone,
  calendarProps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  contentClassName,
  calendarLabel = "Choose a date",
  ...props
}: DatePickerProps) {
  const [valueState, setValueState] = React.useState<Date | null>(defaultValue)
  const [openState, setOpenState] = React.useState(defaultOpen)
  const value = valueProp === undefined ? valueState : valueProp
  const open = openProp ?? openState
  // A <Label htmlFor> replaces the button's name, so the value is also its description.
  const valueId = React.useId()
  const describedBy = [valueId, props["aria-describedby"]].filter(Boolean).join(" ")

  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }

  const format =
    formatDate ??
    ((date: Date) =>
      date.toLocaleDateString(locale?.code ?? "en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone,
      }))

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger {...{ asChild: true }}>
        <button
          type="button"
          data-slot="date-picker-trigger"
          data-placeholder={value ? undefined : ""}
          className={cn(
            "flex h-(--s7-control-height) w-fit min-w-44 cursor-default items-center justify-between gap-3 border border-ink bg-paper pr-1.5 pl-2 text-left font-text type-ui whitespace-nowrap text-ink select-none",
            "data-placeholder:text-gray-dark",
            "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
            "data-[state=open]:shadow-[inset_0_0_0_1px_var(--s7-black,#000)]",
            "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid",
            "aria-invalid:border-sys-red",
            className,
          )}
          {...props}
          aria-describedby={describedBy}
        >
          {/* The default format depends on the time zone; see `timeZone`. */}
          <span id={valueId} data-slot="date-picker-value" className="truncate" suppressHydrationWarning>
            {value ? format(value) : placeholder}
          </span>
          <Bitmap rows={CALENDAR_GLYPH} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={2}
        aria-label={calendarLabel}
        className={cn("w-auto gap-0 p-0", contentClassName)}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <Calendar
          autoFocus
          defaultMonth={value ?? undefined}
          locale={locale}
          timeZone={timeZone}
          {...calendarProps}
          mode="single"
          selected={value ?? undefined}
          onSelect={(date) => {
            setValueState(date ?? null)
            onValueChange?.(date)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker, type DatePickerProps }
