"use client"

import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { Label } from "@/components/ui/label"
import { ListBox } from "@/components/ui/list-box"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { matchTypeahead, typeaheadInput } from "@/lib/file-view"
import { cn } from "@/lib/utils"

/*
 * A device chooser in the spirit of the early-'90s DevicePicker: device types
 * as a scrolling column of 32×32 icons on the left, the named devices of
 * the chosen type on the right ("Select a printer:"), and a row of
 * switches underneath (background printing, network on/off) with a small
 * version string.
 *
 *   <DevicePicker types={types} onSelect={(device, type) => …} />
 *
 * Everything is data: pass your own types, devices, icons and prompts.
 * Both lists are ARIA listboxes (one Tab stop each, arrow keys, Home/End,
 * type-ahead). Background printing only shows for types that set
 * `backgroundPrinting: true`.
 */

/* ---------------------------------------------------------------- icons */

type ChooserIconProps = Omit<BitmapProps, "rows">

const PRINTER_ROWS = [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  ".........##############.........",
  ".........#oooooooooooo#.........",
  ".........#o##########o#.........",
  ".........#oooooooooooo#.........",
  ".........#o##########o#.........",
  ".........#oooooooooooo#.........",
  ".........#o#######oooo#.........",
  "...##########################...",
  "...#oooooooooooooooooooooooo##..",
  "...#oo####################oo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oo#o#ooooooooooooooo##oo##..",
  "...#oooooooooooooooooooooooo##..",
  "...###########################..",
  "....##########################..",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
]

const NETWORK_PRINTER_ROWS = [
  "................................",
  "................................",
  ".........##############.........",
  ".........#oooooooooooo#.........",
  ".........#o##########o#.........",
  ".........#oooooooooooo#.........",
  ".........#o##########o#.........",
  ".........#oooooooooooo#.........",
  ".........#o#######oooo#.........",
  "...##########################...",
  "...#oooooooooooooooooooooooo##..",
  "...#oo####################oo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oooooooooooooooooooooooo##..",
  "...#oo#o#ooooooooooooooo##oo##..",
  "...#oooooooooooooooooooooooo##..",
  "...###########################..",
  "....##########################..",
  "................#...............",
  "................#...............",
  "..............#####.............",
  "..............#ooo#.............",
  "....###########o#o###########...",
  "..............#ooo#.............",
  "..............#####.............",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
]

const FILE_SERVER_ROWS = [
  "................................",
  "................................",
  "........################........",
  "........#oooooooooooooo##.......",
  "........#oooooooooooooo##.......",
  "........#o############o##.......",
  "........#o#oooooooooo#o##.......",
  "........#o#o#####ooo##o##.......",
  "........#o############o##.......",
  "........#oooooooooooooo##.......",
  "........#o############o##.......",
  "........#o#oooooooooo#o##.......",
  "........#o#o#####ooo##o##.......",
  "........#o############o##.......",
  "........#oooooooooooooo##.......",
  "........#oooooooooooooo##.......",
  "........#oo##########oo##.......",
  "........#oooooooooooooo##.......",
  "........#oo##########oo##.......",
  "........#oooooooooooooo##.......",
  "........#oo##########oo##.......",
  "........#oooooooooooooo##.......",
  "........#oo##########oo##.......",
  "........#oooooooooooooo##.......",
  "........#ooooooooooo##o##.......",
  "........#oooooooooooooo##.......",
  "........#################.......",
  ".........################.......",
  "................#...............",
  "...#............#...........#...",
  "...##########################...",
  "................................",
]

/** A desktop printer with a sheet in the feeder. 32×32. */
function PrinterIcon(props: ChooserIconProps) {
  return <Bitmap rows={PRINTER_ROWS} {...props} />
}

/** A printer on a network cable. 32×32. */
function NetworkPrinterIcon(props: ChooserIconProps) {
  return <Bitmap rows={NETWORK_PRINTER_ROWS} {...props} />
}

/** A tower file server on a network cable. 32×32. */
function FileServerIcon(props: ChooserIconProps) {
  return <Bitmap rows={FILE_SERVER_ROWS} {...props} />
}

/* ---------------------------------------------------------------- types */

type DevicePickerDevice = {
  id: string
  name: string
  disabled?: boolean
}

type DevicePickerDeviceType = {
  id: string
  name: string
  /** A 32×32 icon. */
  icon?: React.ReactNode
  /** Heading of the device list, e.g. "Select a printer:". */
  prompt?: string
  devices: readonly DevicePickerDevice[]
  /** Show the Background Printing switch for this type. */
  backgroundPrinting?: boolean
}

type DevicePickerLabels = {
  types: string
  /** Device-list heading for types without a `prompt`. */
  prompt: string
  empty: string
  backgroundPrinting: string
  on: string
  off: string
  network: string
  active: string
  inactive: string
}

const DEFAULT_LABELS: DevicePickerLabels = {
  types: "Device types",
  prompt: "Select a device:",
  empty: "None found",
  backgroundPrinting: "Background Printing:",
  on: "On",
  off: "Off",
  network: "Network:",
  active: "Active",
  inactive: "Inactive",
}

/* ------------------------------------------------------- type list (icons) */

function TypeList({
  types,
  value,
  onValueChange,
  label,
}: {
  types: readonly DevicePickerDeviceType[]
  value: string | null
  onValueChange: (id: string) => void
  label: string
}) {
  const baseId = React.useId()
  const listRef = React.useRef<HTMLDivElement>(null)
  const typeahead = React.useRef({ text: "", time: 0 })
  const index = types.findIndex((type) => type.id === value)
  const optionId = (at: number) => `${baseId}-type-${at}`

  React.useEffect(() => {
    const list = listRef.current
    const option = list?.querySelector<HTMLElement>(`[data-index="${index}"]`)
    const viewport = list?.closest<HTMLElement>("[data-slot=scroll-area-viewport]")
    if (!option || !viewport) return
    const row = option.getBoundingClientRect()
    const view = viewport.getBoundingClientRect()
    if (row.top < view.top) viewport.scrollTop -= view.top - row.top
    else if (row.bottom > view.bottom) viewport.scrollTop += row.bottom - view.bottom
  }, [index])

  const move = (to: number) => {
    const type = types[Math.max(0, Math.min(types.length - 1, to))]
    if (type) onValueChange(type.id)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, () => void> = {
      ArrowDown: () => move(index + 1),
      ArrowRight: () => move(index + 1),
      ArrowUp: () => move(index < 0 ? types.length - 1 : index - 1),
      ArrowLeft: () => move(index < 0 ? types.length - 1 : index - 1),
      Home: () => move(0),
      End: () => move(types.length - 1),
    }
    const action = steps[event.key]
    if (action) {
      event.preventDefault()
      return action()
    }
    const text = typeaheadInput(typeahead.current, event)
    if (text === null) return
    event.preventDefault()
    const match = matchTypeahead(types, text)
    if (match) onValueChange(match.id)
  }

  return (
    <div
      data-slot="chooser-types"
      className="flex h-full min-h-0 flex-col border border-ink bg-paper has-[[role=listbox]:focus]:outline-2 has-[[role=listbox]:focus]:outline-offset-2 has-[[role=listbox]:focus]:outline-ink has-[[role=listbox]:focus]:outline-solid"
    >
      <ScrollArea className="h-full min-h-0 flex-1">
        <div
          ref={listRef}
          role="listbox"
          tabIndex={0}
          aria-label={label}
          aria-activedescendant={index >= 0 ? optionId(index) : undefined}
          onKeyDown={onKeyDown}
          onFocus={() => {
            if (index < 0) move(0)
          }}
          className="group/list flex min-h-full cursor-default flex-col gap-2 px-1 py-2 font-text type-ui outline-hidden select-none"
        >
          {types.map((type, at) => {
            const selected = at === index
            return (
              <div
                key={type.id}
                id={optionId(at)}
                role="option"
                data-index={at}
                aria-selected={selected}
                onPointerDown={(event) => {
                  if (event.button === 0) onValueChange(type.id)
                }}
                className="group/option flex flex-col items-center gap-0.5 text-center"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center group-aria-selected/option:brightness-50"
                >
                  {type.icon ?? <PrinterIcon />}
                </span>
                <span
                  data-slot="chooser-type-label"
                  className={cn(
                    "max-w-full truncate px-0.5",
                    selected && "bg-highlight text-highlight-foreground",
                    "group-focus-visible/list:group-aria-selected/option:outline-1 group-focus-visible/list:group-aria-selected/option:outline-offset-1 group-focus-visible/list:group-aria-selected/option:outline-ink group-focus-visible/list:group-aria-selected/option:outline-dotted",
                  )}
                >
                  {type.name}
                </span>
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}

/* -------------------------------------------------------------- chooser */

type DevicePickerProps = Omit<React.ComponentProps<"div">, "onSelect" | "defaultValue"> & {
  types: readonly DevicePickerDeviceType[]
  /** Chosen type (controlled). */
  typeId?: string
  defaultTypeId?: string
  onTypeChange?: (type: DevicePickerDeviceType) => void
  /** Chosen device of the chosen type (controlled). */
  deviceId?: string | null
  defaultDeviceId?: string | null
  onSelect?: (device: DevicePickerDevice, type: DevicePickerDeviceType) => void
  /** Enter or double-click on a device. */
  onOpen?: (device: DevicePickerDevice, type: DevicePickerDeviceType) => void
  backgroundPrinting?: boolean
  defaultBackgroundPrinting?: boolean
  onBackgroundPrintingChange?: (on: boolean) => void
  networkActive?: boolean
  defaultNetworkActive?: boolean
  onNetworkActiveChange?: (active: boolean) => void
  /** Small print at the bottom left. Pass null to hide it. */
  version?: React.ReactNode
  labels?: Partial<DevicePickerLabels>
}

function DevicePicker({
  types,
  typeId: typeIdProp,
  defaultTypeId,
  onTypeChange,
  deviceId: deviceIdProp,
  defaultDeviceId = null,
  onSelect,
  onOpen,
  backgroundPrinting: backgroundProp,
  defaultBackgroundPrinting = false,
  onBackgroundPrintingChange,
  networkActive: networkProp,
  defaultNetworkActive = true,
  onNetworkActiveChange,
  version = "Version 1.0",
  labels: labelsProp,
  className,
  ...props
}: DevicePickerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [localTypeId, setLocalTypeId] = React.useState(defaultTypeId ?? types[0]?.id ?? null)
  const [localDeviceId, setLocalDeviceId] = React.useState<string | null>(defaultDeviceId)
  const [localBackground, setLocalBackground] = React.useState(defaultBackgroundPrinting)
  const [localNetwork, setLocalNetwork] = React.useState(defaultNetworkActive)
  const promptId = React.useId()
  const backgroundId = React.useId()
  const networkId = React.useId()

  const typeId = typeIdProp ?? localTypeId
  const type = types.find((candidate) => candidate.id === typeId) ?? null
  const deviceId = deviceIdProp !== undefined ? deviceIdProp : localDeviceId
  const devices = type?.devices ?? []
  const background = backgroundProp ?? localBackground
  const network = networkProp ?? localNetwork

  const chooseType = (id: string) => {
    if (id === typeId) return
    const next = types.find((candidate) => candidate.id === id)
    if (!next) return
    setLocalTypeId(id)
    setLocalDeviceId(null)
    onTypeChange?.(next)
  }

  const chooseDevice = (id: string | undefined) => {
    const device = devices.find((candidate) => candidate.id === id)
    if (!device || !type || device.id === deviceId) return
    setLocalDeviceId(device.id)
    onSelect?.(device, type)
  }

  return (
    <div
      data-slot="chooser"
      className={cn("flex w-[480px] max-w-full flex-col gap-3 bg-paper p-3 font-text type-ui text-ink", className)}
      {...props}
    >
      <div className="flex h-56 min-h-0 gap-4">
        <div className="w-32 shrink-0">
          <TypeList types={types} value={typeId} onValueChange={chooseType} label={labels.types} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p id={promptId} className="m-0 font-chrome type-chrome">
            {type?.prompt ?? labels.prompt}
          </p>
          <ListBox
            key={type?.id}
            aria-labelledby={promptId}
            items={devices}
            value={deviceId ? [deviceId] : []}
            onValueChange={([id]) => chooseDevice(id)}
            onOpen={(item) => {
              const device = devices.find((candidate) => candidate.id === item.id)
              if (device && type) onOpen?.(device, type)
            }}
            emptyLabel={labels.empty}
            className="min-h-0 flex-1"
            style={{ height: "auto" }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t border-ink pt-3">
        <span className="font-text type-ui text-gray-dark">{version}</span>
        <div className="flex flex-col items-end gap-2">
          {type?.backgroundPrinting && (
            <div className="flex items-center gap-3">
              <span id={backgroundId} className="font-chrome type-chrome">
                {labels.backgroundPrinting}
              </span>
              <RadioGroup
                aria-labelledby={backgroundId}
                value={background ? "on" : "off"}
                onValueChange={(next) => {
                  setLocalBackground(next === "on")
                  onBackgroundPrintingChange?.(next === "on")
                }}
                className="flex gap-3"
              >
                <Label>
                  <RadioGroupItem value="on" />
                  {labels.on}
                </Label>
                <Label>
                  <RadioGroupItem value="off" />
                  {labels.off}
                </Label>
              </RadioGroup>
            </div>
          )}
          <div className="flex items-center gap-3">
            <span id={networkId} className="font-chrome type-chrome">
              {labels.network}
            </span>
            <RadioGroup
              aria-labelledby={networkId}
              value={network ? "active" : "inactive"}
              onValueChange={(next) => {
                setLocalNetwork(next === "active")
                onNetworkActiveChange?.(next === "active")
              }}
              className="flex gap-3"
            >
              <Label>
                <RadioGroupItem value="active" />
                {labels.active}
              </Label>
              <Label>
                <RadioGroupItem value="inactive" />
                {labels.inactive}
              </Label>
            </RadioGroup>
          </div>
        </div>
      </div>
    </div>
  )
}

export {
  DevicePicker,
  PrinterIcon,
  NetworkPrinterIcon,
  FileServerIcon,
  type DevicePickerProps,
  type DevicePickerLabels,
  type DevicePickerDevice,
  type DevicePickerDeviceType,
}
