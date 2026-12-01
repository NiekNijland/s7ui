"use client"

import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

/*
 * Form layout, the shadcn Field API in the manner of a classic dialog:
 * labels in the chrome face, help text in the text face (gray-dark), and
 * errors in red after a small stop sign.
 *
 * - <Field orientation="horizontal"> puts the label left of the control,
 *   on one line, as dialogs did ("Name: [______]"). "responsive" does
 *   that only once the surrounding <FieldGroup> is wide enough.
 * - <FieldSet> + <FieldLegend> group related fields (wrap them in a
 *   <GroupBox> for the framed look).
 * - A <FieldLabel> that wraps a whole <Field> becomes a framed choice
 *   card; it gets a double frame while its control is checked.
 * - <FieldSeparator> is the gray dotted line of menus, optionally with
 *   a word in the middle.
 */

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "m-0 flex min-w-0 flex-col gap-4 border-0 p-0",
        "has-[>[data-slot=checkbox-group]]:gap-2 has-[>[data-slot=radio-group]]:gap-2",
        className,
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn("mb-2 p-0 font-chrome type-chrome text-ink", "data-[variant=legend]:mb-3", className)}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5",
        "data-[slot=checkbox-group]:gap-2 *:data-[slot=field-group]:gap-4",
        className,
      )}
      {...props}
    />
  )
}

const fieldVariants = cva("group/field flex w-full gap-2 data-[invalid=true]:text-sys-red", {
  variants: {
    orientation: {
      vertical: "flex-col gap-1 *:w-full [&>.sr-only]:w-auto",
      horizontal: [
        "flex-row items-center",
        "*:data-[slot=field-label]:flex-auto",
        "has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio],[role=switch]]:mt-0.5",
      ],
      responsive: [
        "flex-col gap-1 *:w-full [&>.sr-only]:w-auto",
        "@md/field-group:flex-row @md/field-group:items-center @md/field-group:gap-2 @md/field-group:*:w-auto",
        "@md/field-group:*:data-[slot=field-label]:flex-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio],[role=switch]]:mt-0.5",
      ],
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("group/field-content flex flex-1 flex-col gap-0.5", className)}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2",
        "group-data-[disabled=true]/field:text-gray-mid group-data-[invalid=true]/field:text-sys-red",
        // A label that wraps a whole field: a framed choice card.
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:items-stretch has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-ink has-[>[data-slot=field]]:bg-paper",
        "has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--s7-black,#000)]",
        "forced-colors:has-data-[state=checked]:outline-2 forced-colors:has-data-[state=checked]:-outline-offset-2",
        "*:data-[slot=field]:p-2",
        className,
      )}
      {...props}
    />
  )
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 font-chrome type-chrome text-ink group-data-[disabled=true]/field:text-gray-mid",
        className,
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "m-0 text-left font-text type-ui text-gray-dark group-has-[[data-orientation=horizontal]]/field:text-balance",
        "[[data-variant=legend]+&]:-mt-2",
        "[&>a]:text-ink [&>a]:underline [&>a]:underline-offset-2",
        className,
      )}
      {...props}
    />
  )
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn("relative -my-2 h-4", className)}
      {...props}
    >
      <Separator variant="dotted" className="absolute inset-x-0 top-1/2" />
      {children && (
        <span
          data-slot="field-separator-content"
          className="relative mx-auto block w-fit bg-paper px-2 font-text type-ui text-gray-dark"
        >
          {children}
        </span>
      )}
    </div>
  )
}

// An original stop sign: an octagon with a white bar, 11×11.
const STOP = [
  "...#####...",
  "..#######..",
  ".#########.",
  "###########",
  "###########",
  "##ooooooo##",
  "###########",
  "###########",
  ".#########.",
  "..#######..",
  "...#####...",
]

/** The small stop sign in front of error text (decorative). */
function StopGlyph(props: Omit<BitmapProps, "rows">) {
  return <Bitmap rows={STOP} {...props} />
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = React.useMemo(() => {
    if (children) return children
    if (!errors?.length) return null

    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()]
    if (uniqueErrors.length === 1) return uniqueErrors[0]?.message

    return (
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    )
  }, [children, errors])

  if (!content) return null

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("flex items-start gap-1.5 font-text type-ui text-sys-red", className)}
      {...props}
    >
      <StopGlyph className="mt-0.5" />
      <div className="min-w-0">{content}</div>
    </div>
  )
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  StopGlyph,
}
