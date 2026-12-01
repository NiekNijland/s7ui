"use client"

import * as React from "react"

import { ControlPanel, ControlPanelSection } from "@/components/retro/control-panel"
import { ComputerIcon, HardDiskIcon } from "@/components/retro/icons"
import { Window } from "@/components/retro/window"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"

export default function ControlPanelDemo() {
  const [tracking, setTracking] = React.useState([3])
  const [cache, setCache] = React.useState("on")

  return (
    <Window title="General" onClose={() => {}} className="w-fit max-w-full">
      <ControlPanel columns={2} footer="v1.0" framed={false}>
        <ControlPanelSection icon={<ComputerIcon />} title="Pointer Speed">
          <Slider
            aria-label="Pointer speed"
            value={tracking}
            onValueChange={setTracking}
            min={0}
            max={6}
            ticks
            className="w-40"
          />
          <div className="flex justify-between font-text type-ui text-gray-dark" aria-hidden="true">
            <span>Slow</span>
            <span>Fast</span>
          </div>
        </ControlPanelSection>
        <ControlPanelSection icon={<HardDiskIcon />} title="Disk Cache">
          <RadioGroup aria-label="Disk cache" value={cache} onValueChange={setCache} className="gap-2">
            <Label>
              <RadioGroupItem value="on" />
              On
            </Label>
            <Label>
              <RadioGroupItem value="off" />
              Off
            </Label>
          </RadioGroup>
        </ControlPanelSection>
        <ControlPanelSection title="About" span={2} iconColumn>
          <p className="m-0 max-w-[40ch]">Sections sit in a grid separated by 1px lines; titles use the chrome face.</p>
        </ControlPanelSection>
      </ControlPanel>
    </Window>
  )
}
