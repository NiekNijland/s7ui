"use client"

import * as React from "react"

import {
  DevicePicker,
  FileServerIcon,
  NetworkPrinterIcon,
  PrinterIcon,
  type DevicePickerDeviceType,
} from "@/components/retro/device-picker"
import { Window } from "@/components/retro/window"

const TYPES: DevicePickerDeviceType[] = [
  {
    id: "printer",
    name: "Desk Printer",
    icon: <PrinterIcon />,
    prompt: "Select a printer port:",
    backgroundPrinting: true,
    devices: [
      { id: "port-a", name: "Port A" },
      { id: "port-b", name: "Port B" },
    ],
  },
  {
    id: "network-printer",
    name: "Laser Printer",
    icon: <NetworkPrinterIcon />,
    prompt: "Select a printer:",
    backgroundPrinting: true,
    devices: [
      { id: "lobby", name: "Lobby Laser" },
      { id: "studio", name: "Studio Proofs" },
      { id: "second-floor", name: "Second Floor" },
      { id: "workshop", name: "Workshop (offline)", disabled: true },
    ],
  },
  {
    id: "file-server",
    name: "File Sharing",
    icon: <FileServerIcon />,
    prompt: "Select a file server:",
    devices: [
      { id: "archive", name: "Archive" },
      { id: "projects", name: "Projects" },
      { id: "public", name: "Public Folder" },
    ],
  },
]

export default function DevicePickerDemo() {
  const [chosen, setChosen] = React.useState("Nothing chosen yet.")

  return (
    <div className="flex flex-col gap-3">
      <Window title="Device Picker" onClose={() => {}} className="w-fit max-w-full">
        <DevicePicker
          types={TYPES}
          defaultTypeId="network-printer"
          defaultDeviceId="studio"
          onSelect={(device, type) => setChosen(`${type.name}: ${device.name}`)}
        />
      </Window>
      <p className="m-0 font-text type-ui" aria-live="polite">
        {chosen}
      </p>
    </div>
  )
}
