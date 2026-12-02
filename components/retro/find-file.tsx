"use client"

import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

/*
 * The file browser's Find dialog.
 *
 * - Fewer choices: "Find: [name]" — finds items whose name contains it.
 * - More choices: "Find and select items whose [name ▾] [contains ▾]
 *   [value]", "Search [on all disks ▾]" and an "all at once" check box.
 * - Find is the default button (Return) and stays gray until there is
 *   something to look for; Cancel and Esc close the dialog.
 *
 * <FindFile> is the form on its own (to embed it anywhere);
 * <FindFileDialog> puts it in the modal frame.
 *
 *   <FindFileDialog open={open} onOpenChange={setOpen} onFind={(criteria) => search(criteria)} />
 */

type FindAttribute = "name" | "size" | "kind" | "label" | "date-modified"

type FindOperator = "contains" | "starts-with" | "is" | "is-less-than" | "is-greater-than" | "is-before" | "is-after"

type FindCriteria = {
  attribute: FindAttribute
  operator: FindOperator
  value: string
  /** The chosen search scope (a `scopes` value). */
  scope: string
  /** Select every match at once instead of one at a time. */
  allAtOnce: boolean
  /** Whether the criteria came from the "More Choices" form. */
  moreChoices: boolean
}

type FindScope = { value: string; label: string }

type FindFileLabels = {
  find?: string
  findPrompt?: string
  whose?: string
  search?: string
  allAtOnce?: string
  moreChoices?: string
  fewerChoices?: string
  cancel?: string
  /** Accessible names of the criteria controls. */
  attribute?: string
  operator?: string
  value?: string
  attributes?: Partial<Record<FindAttribute, string>>
  operators?: Partial<Record<FindOperator, string>>
}

const DEFAULT_LABELS = {
  find: "Find",
  findPrompt: "Find:",
  whose: "Find and select items whose",
  search: "Search",
  allAtOnce: "all at once",
  moreChoices: "More Choices",
  fewerChoices: "Fewer Choices",
  cancel: "Cancel",
  attribute: "Attribute",
  operator: "Comparison",
  value: "Value",
}

const ATTRIBUTE_LABELS: Record<FindAttribute, string> = {
  name: "name",
  size: "size",
  kind: "kind",
  label: "label",
  "date-modified": "date modified",
}

const OPERATOR_LABELS: Record<FindOperator, string> = {
  contains: "contains",
  "starts-with": "starts with",
  is: "is",
  "is-less-than": "is less than",
  "is-greater-than": "is greater than",
  "is-before": "is before",
  "is-after": "is after",
}

/** The comparisons that make sense for each attribute; the first is the default. */
const OPERATORS: Record<FindAttribute, readonly FindOperator[]> = {
  name: ["contains", "starts-with", "is"],
  kind: ["contains", "starts-with", "is"],
  label: ["is", "contains", "starts-with"],
  size: ["is-less-than", "is-greater-than", "is"],
  "date-modified": ["is", "is-before", "is-after"],
}

const ATTRIBUTES = Object.keys(ATTRIBUTE_LABELS) as FindAttribute[]

const DEFAULT_SCOPES: readonly FindScope[] = [
  { value: "all-disks", label: "on all disks" },
  { value: "desktop", label: "on the desktop" },
  { value: "selection", label: "inside the selection" },
]

/* An original drawing: a magnifying glass over a page. */
const FIND_ICON = [
  "................................",
  "................................",
  "...############.................",
  "...#oooooooooo##................",
  "...#oooooooooo#o#...............",
  "...#oooooooooo#oo#..............",
  "...#oooooooooo#ooo#.............",
  "...#oooooooooo######............",
  "...#ooooooooooooooo#............",
  "...#ooooooooooooooo#............",
  "...#oo########oo#####...........",
  "...#oooooooooo#########.........",
  "...#ooooooooo###ooooo###........",
  "...#oo######o##o##oooo##........",
  "...#oooooooo##o#ooooooo##.......",
  "...#oooooooo##o#ooooooo##.......",
  "...#oo#####o##ooooooooo##.......",
  "...#oooooooo##ooooooooo##.......",
  "...#oooooooo##ooooooooo##.......",
  "...#oo#####oo##ooooooo##........",
  "...#ooooooooo###ooooo###........",
  "...#oooooooooo###########.......",
  "...#oo######oooo#####..###......",
  "...#ooooooooooooooo#....###.....",
  "...#ooooooooooooooo#.....###....",
  "...#oo###########oo#......###...",
  "...#ooooooooooooooo#.......###..",
  "...#################........###.",
  ".............................###",
  "..............................##",
  "................................",
  "................................",
]

type FindFileProps = Omit<React.ComponentProps<"form">, "onSubmit" | "children"> & {
  /** Called with the criteria when Find is pressed. */
  onFind: (criteria: FindCriteria) => void
  /** Called by Cancel. Hides the button when omitted. */
  onCancel?: () => void
  defaultValue?: string
  defaultAttribute?: FindAttribute
  /** Start with "More Choices" open. */
  defaultMoreChoices?: boolean
  scopes?: readonly FindScope[]
  defaultScope?: string
  /** The 32×32 icon at the left; pass null for none. */
  icon?: React.ReactNode
  labels?: FindFileLabels
  /** Id of the element that names the form (FindFileDialog wires this). */
  titleId?: string
}

function FindIcon() {
  return <Bitmap rows={FIND_ICON} />
}

function FindFile({
  onFind,
  onCancel,
  defaultValue = "",
  defaultAttribute = "name",
  defaultMoreChoices = false,
  scopes = DEFAULT_SCOPES,
  defaultScope,
  icon,
  labels,
  titleId,
  className,
  ...props
}: FindFileProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const attributeLabels = { ...ATTRIBUTE_LABELS, ...labels?.attributes }
  const operatorLabels = { ...OPERATOR_LABELS, ...labels?.operators }

  const [more, setMore] = React.useState(defaultMoreChoices)
  const [value, setValue] = React.useState(defaultValue)
  const [attribute, setAttribute] = React.useState<FindAttribute>(defaultAttribute)
  const [operator, setOperator] = React.useState<FindOperator>(OPERATORS[defaultAttribute][0])
  const [scopeState, setScope] = React.useState<string | null>(null)
  // Scopes can arrive after mount: resolve the default at render, not in initial state.
  const scope = scopeState ?? defaultScope ?? scopes[0]?.value ?? ""
  const [allAtOnce, setAllAtOnce] = React.useState(false)
  const fieldRef = React.useRef<HTMLInputElement>(null)
  const id = React.useId()
  const switched = React.useRef(false)

  // Switching between fewer and more choices: keep focus in the text field.
  React.useEffect(() => {
    if (!switched.current) return
    switched.current = false
    fieldRef.current?.focus()
    fieldRef.current?.select()
  }, [more])

  const canFind = value.trim() !== ""

  const changeAttribute = (next: string) => {
    const nextAttribute = next as FindAttribute
    setAttribute(nextAttribute)
    if (!OPERATORS[nextAttribute].includes(operator)) setOperator(OPERATORS[nextAttribute][0])
  }

  return (
    <form
      data-slot="find-file"
      aria-labelledby={titleId}
      className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4 text-ink", className)}
      onSubmit={(event) => {
        event.preventDefault()
        if (!canFind) return
        onFind(
          more
            ? { attribute, operator, value, scope, allAtOnce, moreChoices: true }
            : { attribute: "name", operator: "contains", value, scope, allAtOnce: false, moreChoices: false },
        )
      }}
      {...props}
    >
      {icon !== null && (
        <div data-slot="find-file-icon" className="row-span-2 flex size-8 items-center justify-center self-start">
          {icon ?? <FindIcon />}
        </div>
      )}

      <div className={cn("flex min-w-0 flex-col gap-3", icon === null && "col-span-2")}>
        {more ? (
          <>
            <p id={`${id}-whose`} className="m-0 font-chrome type-chrome">
              {text.whose}
            </p>
            <div role="group" aria-labelledby={`${id}-whose`} className="flex flex-wrap items-center gap-2">
              <Select value={attribute} onValueChange={changeAttribute}>
                <SelectTrigger aria-label={text.attribute} className="w-32 min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ATTRIBUTES.map((key) => (
                    <SelectItem key={key} value={key}>
                      {attributeLabels[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={operator} onValueChange={(next) => setOperator(next as FindOperator)}>
                <SelectTrigger aria-label={text.operator} className="w-36 min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPERATORS[attribute].map((key) => (
                    <SelectItem key={key} value={key}>
                      {operatorLabels[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                ref={fieldRef}
                aria-label={text.value}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="w-40 min-w-0 flex-1"
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor={`${id}-scope`}>{text.search}</Label>
                <Select value={scope} onValueChange={setScope}>
                  <SelectTrigger id={`${id}-scope`} className="min-w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {scopes.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Label className="gap-2">
                <Checkbox checked={allAtOnce} onCheckedChange={(checked) => setAllAtOnce(checked === true)} />
                {text.allAtOnce}
              </Label>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Label htmlFor={`${id}-field`}>{text.findPrompt}</Label>
            <Input
              ref={fieldRef}
              id={`${id}-field`}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1"
            />
          </div>
        )}
      </div>

      <div
        data-slot="find-file-buttons"
        className={cn("flex flex-wrap items-center gap-4 pt-1", icon === null ? "col-span-2" : "col-start-2")}
      >
        <Button
          type="button"
          aria-expanded={more}
          onClick={() => {
            switched.current = true
            setMore((open) => !open)
          }}
          className="mr-auto"
        >
          {more ? text.fewerChoices : text.moreChoices}
        </Button>
        {onCancel && (
          <Button type="button" onClick={onCancel}>
            {text.cancel}
          </Button>
        )}
        <Button type="submit" variant="default" disabled={!canFind}>
          {text.find}
        </Button>
      </div>
    </form>
  )
}

type FindFileDialogProps = Omit<FindFileProps, "onCancel" | "titleId"> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Accessible title of the dialog (not drawn: the dialog has no title bar). */
  title?: string
  /** Keep the dialog open after Find. */
  keepOpen?: boolean
}

function FindFileDialog({
  open,
  defaultOpen,
  onOpenChange,
  title = "Find",
  keepOpen = false,
  onFind,
  className,
  ...props
}: FindFileDialogProps) {
  const [openState, setOpenState] = React.useState(defaultOpen ?? false)
  const titleId = React.useId()
  const isOpen = open ?? openState
  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent aria-describedby={undefined} className={cn("max-w-[480px]", className)}>
        <DialogTitle id={titleId} className="sr-only">
          {title}
        </DialogTitle>
        <FindFile
          {...props}
          titleId={titleId}
          onCancel={() => setOpen(false)}
          onFind={(criteria) => {
            onFind(criteria)
            if (!keepOpen) setOpen(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

export {
  FindFile,
  FindFileDialog,
  type FindAttribute,
  type FindCriteria,
  type FindFileDialogProps,
  type FindFileLabels,
  type FindFileProps,
  type FindOperator,
  type FindScope,
}
