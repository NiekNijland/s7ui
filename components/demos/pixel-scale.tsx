"use client"

import * as React from "react"

import { PixelScale } from "@/components/retro/pixel-scale"
import { ComputerIcon, FloppyIcon, FolderIcon } from "@/components/retro/icons"

export default function PixelScaleDemo() {
  const [scale, setScale] = React.useState(1)
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 font-text type-ui text-gray-dark">
        Drag the bottom-right corner of the frame to resize it. The 160×100 scene below only ever grows by whole steps.
      </p>
      <div className="w-full max-w-[720px] min-w-[200px] resize-x overflow-hidden border border-dashed border-gray-dark p-2">
        <PixelScale width={160} height={100} onScaleChange={setScale}>
          <div className="flex h-full flex-col s7-desktop">
            <div className="flex h-4 items-center border-b border-ink bg-paper px-1 font-chrome type-chrome">Scene</div>
            <div className="flex flex-1 items-center justify-around">
              <ComputerIcon />
              <FolderIcon />
              <FloppyIcon />
            </div>
          </div>
        </PixelScale>
      </div>
      <p className="m-0 font-text type-ui" aria-live="polite">
        Scale: {Number.isInteger(scale) ? `${scale}×` : `${scale.toFixed(2)}× (smooth, too narrow for 1×)`}
      </p>
    </div>
  )
}
