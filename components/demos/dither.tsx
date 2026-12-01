"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { bitsToRgba, DITHER_ALGORITHMS, ditherPixels, type DitherAlgorithm } from "@/lib/dither"

const WIDTH = 128
const HEIGHT = 64

/* A soft radial gradient: enough gray levels to show each algorithm. */
function gradient() {
  const rgba = new Uint8ClampedArray(WIDTH * HEIGHT * 4)
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const dx = (x - WIDTH * 0.35) / WIDTH
      const dy = (y - HEIGHT * 0.4) / HEIGHT
      const value = Math.max(0, Math.min(255, 40 + 520 * Math.hypot(dx, dy) + (x / WIDTH) * 60))
      const p = (y * WIDTH + x) * 4
      rgba[p] = rgba[p + 1] = rgba[p + 2] = value
      rgba[p + 3] = 255
    }
  }
  return rgba
}

const SOURCE = gradient()

export default function DitherDemo() {
  const [algorithm, setAlgorithm] = React.useState<DitherAlgorithm>("atkinson")
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const id = React.useId()

  React.useEffect(() => {
    const context = canvasRef.current?.getContext("2d")
    if (!context) return
    const bits = ditherPixels(SOURCE, WIDTH, HEIGHT, { algorithm })
    const image = context.createImageData(WIDTH, HEIGHT)
    bitsToRgba(bits, undefined, undefined, image.data)
    context.putImageData(image, 0, 0)
  }, [algorithm])

  return (
    <div className="flex flex-col items-start gap-3 font-text type-ui">
      <div className="flex items-center gap-2">
        <Label htmlFor={`${id}-algorithm`}>Algorithm:</Label>
        <NativeSelect
          id={`${id}-algorithm`}
          value={algorithm}
          onChange={(event) => setAlgorithm(event.target.value as DitherAlgorithm)}
        >
          {DITHER_ALGORITHMS.map((name) => (
            <NativeSelectOption key={name} value={name}>
              {name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        role="img"
        aria-label={`A gray gradient dithered to 1 bit with ${algorithm}`}
        className="border border-ink [image-rendering:pixelated]"
        style={{ width: WIDTH * 2, height: HEIGHT * 2 }}
      />
    </div>
  )
}
