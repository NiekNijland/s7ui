"use client"

import * as React from "react"
import { DateLib, type DayButton, DayPicker, getDefaultClassNames, type Locale, Nav } from "react-day-picker"

import type { Button } from "@/components/ui/button"
import { PopupTriangleGlyph, ScrollArrowGlyph } from "@/components/ui/pixel-glyphs"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * A desk calendar on the pixel grid (react-day-picker): the month name in
 * the chrome face between two little arrow boxes (the hollow arrows of
 * the scroll bar, filled while pressed), then the days in a grid of 1px
 * lines. Today wears an inner frame, the selected day inverts, and the
 * days inside a range are filled with the 50% checkerboard, each number
 * on a white chip so it stays readable. Days outside the month are gray.
 *
 * Cells follow `--s7-control-height` (+4px), so the grid grows with the
 * density setting. Selected days carry aria-selected/data-selected, which
 * globals.css maps to Highlight in forced colors.
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  components,
  labels,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar w-fit bg-paper p-2 font-chrome type-chrome text-ink [--cell-size:calc(var(--s7-control-height)+4px)]",
        String.raw`rtl:**:[.rdp-button\_next>*]:-scale-x-100`,
        String.raw`rtl:**:[.rdp-button\_previous>*]:-scale-x-100`,
        className,
      )}
      captionLayout={captionLayout}
      locale={locale}
      labels={{
        // Start with the visible day number, so speech users can say what they see (WCAG 2.5.3).
        labelDayButton: (date, modifiers, options, dateLib) => {
          let label = (dateLib ?? new DateLib(options)).format(date, "d MMMM yyyy, EEEE")
          if (modifiers.today) label = `${label}, today`
          if (modifiers.selected) label = `${label}, selected`
          return label
        },
        ...labels,
      }}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString(locale?.code ?? "en-US", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn("relative flex flex-col gap-4 sm:flex-row", defaultClassNames.months),
        month: cn("flex w-full flex-col gap-2", defaultClassNames.month),
        nav: cn(
          "pointer-events-none absolute inset-x-0 top-0 flex h-(--cell-size) w-full items-center justify-between",
          defaultClassNames.nav,
        ),
        button_previous: cn(navButtonClass(buttonVariant), defaultClassNames.button_previous),
        button_next: cn(navButtonClass(buttonVariant), defaultClassNames.button_next),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-[calc(var(--cell-size)+4px)]",
          defaultClassNames.month_caption,
        ),
        dropdowns: cn("flex h-(--cell-size) w-full items-center justify-center gap-2", defaultClassNames.dropdowns),
        dropdown_root: cn(
          "relative h-(--s7-control-height) border border-ink bg-paper text-ink shadow-s7",
          "has-focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000),1px_1px_0_0_var(--s7-black,#000)]",
          "has-[select:disabled]:border-gray-mid has-[select:disabled]:text-gray-mid",
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn(
          "absolute inset-0 w-full cursor-default appearance-none bg-paper font-text type-ui opacity-0",
          defaultClassNames.dropdown,
        ),
        caption_label: cn(
          "px-px font-chrome type-chrome whitespace-nowrap select-none",
          captionLayout !== "label" && "pointer-events-none flex h-full items-center gap-2 pr-1.5 pl-2",
          defaultClassNames.caption_label,
        ),
        month_grid: cn("border-collapse", defaultClassNames.month_grid),
        weekdays: cn(defaultClassNames.weekdays),
        weekday: cn(
          "h-(--cell-size) w-(--cell-size) px-px py-0 text-center align-middle font-chrome type-chrome font-normal text-ink select-none",
          defaultClassNames.weekday,
        ),
        weeks: cn(defaultClassNames.weeks),
        week: cn(defaultClassNames.week),
        week_number_header: cn("w-(--cell-size) select-none", defaultClassNames.week_number_header),
        week_number: cn(
          "size-(--cell-size) border border-ink px-px py-0 text-center align-middle font-text type-ui font-normal text-gray-dark select-none",
          defaultClassNames.week_number,
        ),
        day: cn(
          "group/day relative size-(--cell-size) border border-ink p-0 text-center select-none",
          defaultClassNames.day,
        ),
        range_start: cn(defaultClassNames.range_start),
        range_middle: cn(defaultClassNames.range_middle),
        range_end: cn(defaultClassNames.range_end),
        today: cn(defaultClassNames.today),
        outside: cn("text-gray-dark", defaultClassNames.outside),
        disabled: cn("text-gray-mid", defaultClassNames.disabled),
        hidden: cn("text-transparent", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        // Not a <nav> landmark: a page can show several calendars, and the buttons are named.
        Nav: (props) => <Nav {...props} role="none" aria-label={undefined} />,
        Root: ({ className, rootRef, ...props }) => (
          <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />
        ),
        Chevron: ({ className, orientation }) => {
          if (orientation === "left" || orientation === "right") {
            return (
              <span className={cn("relative block size-[15px]", className)}>
                <ScrollArrowGlyph direction={orientation} className="absolute inset-0 group-active/nav:hidden" />
                <ScrollArrowGlyph
                  direction={orientation}
                  pressed
                  className="absolute inset-0 hidden group-active/nav:block"
                />
              </span>
            )
          }
          return <PopupTriangleGlyph className={className} />
        },
        DayButton: ({ ...props }) => <CalendarDayButton locale={locale} {...props} />,
        // The month name and weekday letters snap to whole pixels (see PixelSnap).
        CaptionLabel: ({ children, ...props }) => (
          <span {...props}>
            {children}
            <PixelSnap />
          </span>
        ),
        WeekNumber: ({ children, week, ...props }) => {
          void week // not a DOM attribute
          return (
            <th {...props}>
              {children}
              <PixelSnap />
            </th>
          )
        },
        Weekday: ({ children, ...props }) => (
          <th {...props}>
            {children}
            <PixelSnap />
          </th>
        ),
        ...components,
      }}
      {...props}
    />
  )
}

/** The little arrow boxes beside the month name. */
function navButtonClass(variant: React.ComponentProps<typeof Button>["variant"]) {
  return cn(
    "group/nav pointer-events-auto relative grid size-[17px] cursor-default place-items-center border border-ink bg-paper p-0 text-ink select-none",
    variant !== "ghost" && "rounded-(--s7-radius-button)",
    "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
    "focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)] focus-visible:outline-hidden",
    "aria-disabled:pointer-events-none aria-disabled:border-gray-mid aria-disabled:text-gray-mid",
    "disabled:pointer-events-none disabled:border-gray-mid disabled:text-gray-mid",
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  children,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const selectedSingle = modifiers.selected && !modifiers.range_start && !modifiers.range_end && !modifiers.range_middle

  return (
    <button
      ref={ref}
      type="button"
      data-slot="calendar-day-button"
      data-day={day.date.toLocaleDateString(locale?.code ?? "en-US")}
      data-selected={modifiers.selected || undefined}
      data-selected-single={selectedSingle}
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-today={modifiers.today}
      data-outside={modifiers.outside}
      className={cn(
        "group/day-button relative flex size-full min-w-(--cell-size) cursor-default items-center justify-center border-0 bg-transparent p-0 font-chrome type-chrome text-current",
        "active:bg-ink active:text-paper",
        // Today: an inner frame, 2px in from the grid line.
        "data-[today=true]:shadow-[inset_0_0_0_2px_var(--s7-white,#fff),inset_0_0_0_3px_var(--s7-black,#000)]",
        // The chosen day, and both ends of a range, invert.
        "data-[selected-single=true]:bg-ink data-[selected-single=true]:text-paper",
        "data-[range-start=true]:bg-ink data-[range-start=true]:text-paper",
        "data-[range-end=true]:bg-ink data-[range-end=true]:text-paper",
        "data-[selected=true]:data-[today=true]:shadow-[inset_0_0_0_2px_var(--s7-black,#000),inset_0_0_0_3px_var(--s7-white,#fff)]",
        // Inside a range: the checkerboard, the number on a white chip.
        "data-[range-middle=true]:s7-checker data-[range-middle=true]:text-ink",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink focus-visible:outline-solid",
        "data-[range-middle=true]:focus-visible:outline-ink data-[selected=true]:focus-visible:outline-paper",
        "disabled:pointer-events-none",
        "forced-colors:data-[selected=true]:bg-[Highlight] forced-colors:data-[selected=true]:text-[HighlightText] forced-colors:data-[selected=true]:forced-color-adjust-none",
        defaultClassNames.day_button,
        className,
      )}
      {...props}
    >
      <span
        data-slot="calendar-day-label"
        className="px-0.5 group-active/day-button:bg-transparent group-data-[range-middle=true]/day-button:bg-paper"
      >
        {children}
        <PixelSnap />
      </span>
    </button>
  )
}

export { Calendar, CalendarDayButton }
