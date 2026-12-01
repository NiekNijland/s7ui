"use client"

import * as React from "react"

import { DitherImage } from "@/components/retro/dither-image"
import { Button } from "@/components/ui/button"
import type { DitherAlgorithm } from "@/lib/dither"

const ALGORITHMS: { value: DitherAlgorithm; label: string }[] = [
  { value: "atkinson", label: "Atkinson" },
  { value: "floyd-steinberg", label: "Floyd–Steinberg" },
  { value: "bayer4", label: "Bayer 4×4" },
  { value: "bayer8", label: "Bayer 8×8" },
  { value: "threshold", label: "Threshold" },
]

const WIDTH = 480
const HEIGHT = 300

/** Paints a small landscape (gradients, a sun, hills, a shaded ball) and returns a blob URL. */
function drawScene(): Promise<string | null> {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext("2d")
  if (!context) return Promise.resolve(null)

  const sky = context.createLinearGradient(0, 0, 0, HEIGHT * 0.7)
  sky.addColorStop(0, "#14255e")
  sky.addColorStop(0.55, "#a6508f")
  sky.addColorStop(1, "#f7a84a")
  context.fillStyle = sky
  context.fillRect(0, 0, WIDTH, HEIGHT)

  const sun = context.createRadialGradient(330, 150, 4, 330, 150, 90)
  sun.addColorStop(0, "#fffbe6")
  sun.addColorStop(0.35, "#ffd65c")
  sun.addColorStop(1, "rgba(255, 180, 80, 0)")
  context.fillStyle = sun
  context.fillRect(0, 0, WIDTH, HEIGHT)

  const hill = (points: [number, number][], top: string, bottom: string) => {
    const gradient = context.createLinearGradient(0, 120, 0, HEIGHT)
    gradient.addColorStop(0, top)
    gradient.addColorStop(1, bottom)
    context.fillStyle = gradient
    context.beginPath()
    context.moveTo(0, HEIGHT)
    for (const [x, y] of points) context.lineTo(x, y)
    context.lineTo(WIDTH, HEIGHT)
    context.closePath()
    context.fill()
  }
  hill(
    [
      [0, 170],
      [90, 120],
      [170, 165],
      [260, 110],
      [360, 175],
      [480, 130],
    ],
    "#5a4a7a",
    "#2a2540",
  )
  hill(
    [
      [0, 225],
      [120, 190],
      [240, 230],
      [350, 200],
      [480, 235],
    ],
    "#3f7a4a",
    "#183820",
  )

  const ball = context.createRadialGradient(108, 214, 6, 128, 236, 52)
  ball.addColorStop(0, "#ffffff")
  ball.addColorStop(0.25, "#7fc6ff")
  ball.addColorStop(1, "#0a2a66")
  context.fillStyle = ball
  context.beginPath()
  context.arc(128, 236, 46, 0, Math.PI * 2)
  context.fill()

  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : null), "image/png"),
  )
}

export default function DitherImageDemo() {
  const [src, setSrc] = React.useState<string | null>(null)
  const [replay, setReplay] = React.useState(0)

  React.useEffect(() => {
    let url: string | null = null
    let cancelled = false
    drawScene().then((result) => {
      url = result
      if (cancelled && url) URL.revokeObjectURL(url)
      else setSrc(url)
    })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  const placeholder = (width: number, height: number) => (
    <span className="block max-w-full bg-gray-light" style={{ width, aspectRatio: `${width} / ${height}` }} />
  )

  return (
    <div className="flex flex-col gap-6">
      <figure className="m-0 flex flex-col items-start gap-2">
        {src ? (
          <DitherImage
            key={replay}
            src={src}
            alt="Hills at sunset with a shaded ball in the foreground"
            width={WIDTH}
            height={HEIGHT}
            pixelSize={2}
            reveal="scan"
            colorToggle
          />
        ) : (
          placeholder(WIDTH, HEIGHT)
        )}
        <figcaption className="flex items-center gap-3 font-text type-ui">
          Atkinson, 2 px dots, drawn top-down.
          <Button size="sm" onClick={() => setReplay((value) => value + 1)}>
            Replay
          </Button>
        </figcaption>
      </figure>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ALGORITHMS.map((algorithm) => (
          <figure key={algorithm.value} className="m-0 flex flex-col gap-1">
            {src ? (
              <DitherImage
                src={src}
                alt={`The same scene, ${algorithm.label}`}
                width={240}
                height={150}
                algorithm={algorithm.value}
                colorToggle
              />
            ) : (
              placeholder(240, 150)
            )}
            <figcaption className="font-chrome type-chrome">{algorithm.label}</figcaption>
          </figure>
        ))}
        <figure className="m-0 flex flex-col gap-1">
          {src ? (
            <DitherImage
              src={src}
              alt="The same scene, Atkinson with custom ink and paper"
              width={240}
              height={150}
              contrast={1.3}
              gamma={1.2}
              ink="#2a2540"
              paper="#f4ecd8"
              colorToggle
            />
          ) : (
            placeholder(240, 150)
          )}
          <figcaption className="font-chrome type-chrome">Atkinson, contrast 1.3, sepia</figcaption>
        </figure>
      </div>
    </div>
  )
}
