"use client"

import * as React from "react"

import { Slider } from "@/components/ui/slider"

export default function SliderDemo() {
  const [volume, setVolume] = React.useState([3])

  return (
    <div className="flex flex-wrap items-start gap-12">
      <div className="grid w-64 gap-6">
        <div className="grid gap-1">
          <p id="slider-demo-volume" className="font-chrome type-chrome">
            Volume: {volume[0]}
          </p>
          <Slider aria-labelledby="slider-demo-volume" value={volume} onValueChange={setVolume} min={0} max={7} ticks />
          <div className="flex justify-between font-text type-ui text-gray-dark" aria-hidden="true">
            <span>Off</span>
            <span>Loud</span>
          </div>
        </div>
        <div className="grid gap-1">
          <p id="slider-demo-plain" className="font-chrome type-chrome">
            Without ticks
          </p>
          <Slider aria-labelledby="slider-demo-plain" defaultValue={[40]} />
        </div>
        <div className="grid gap-1">
          <p id="slider-demo-range" className="font-chrome type-chrome">
            Range
          </p>
          <Slider aria-labelledby="slider-demo-range" defaultValue={[20, 70]} ticks={11} />
        </div>
        <div className="grid gap-1">
          <p id="slider-demo-disabled" className="font-chrome type-chrome text-gray-dark">
            Disabled
          </p>
          <Slider aria-labelledby="slider-demo-disabled" defaultValue={[60]} ticks={5} disabled />
        </div>
      </div>
      <div className="grid h-48 justify-items-center gap-1">
        <Slider aria-label="Balance" orientation="vertical" defaultValue={[50]} ticks={9} />
        <span className="font-chrome type-chrome" aria-hidden="true">
          Balance
        </span>
      </div>
    </div>
  )
}
