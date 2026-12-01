"use client"

import * as React from "react"

import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar"

/** Paints a neutral, faceless portrait (head and shoulders) and returns a blob URL. */
function usePortrait(hue: number) {
  const [url, setUrl] = React.useState<string>()

  React.useEffect(() => {
    let revoked = false
    let made: string | undefined
    const canvas = document.createElement("canvas")
    canvas.width = 120
    canvas.height = 120
    const context = canvas.getContext("2d")
    if (!context) return
    const sky = context.createLinearGradient(0, 0, 120, 120)
    sky.addColorStop(0, `hsl(${hue} 30% 62%)`)
    sky.addColorStop(1, `hsl(${hue + 40} 30% 42%)`)
    context.fillStyle = sky
    context.fillRect(0, 0, 120, 120)
    const body = context.createRadialGradient(50, 95, 5, 60, 110, 60)
    body.addColorStop(0, `hsl(${hue + 180} 30% 30%)`)
    body.addColorStop(1, `hsl(${hue + 180} 40% 8%)`)
    context.fillStyle = body
    context.beginPath()
    context.ellipse(60, 125, 48, 38, 0, 0, Math.PI * 2)
    context.fill()
    const head = context.createRadialGradient(52, 44, 4, 60, 52, 28)
    head.addColorStop(0, "hsl(30 50% 95%)")
    head.addColorStop(1, "hsl(25 35% 68%)")
    context.fillStyle = head
    context.beginPath()
    context.ellipse(60, 52, 22, 26, 0, 0, Math.PI * 2)
    context.fill()
    canvas.toBlob((blob) => {
      if (!blob || revoked) return
      made = URL.createObjectURL(blob)
      setUrl(made)
    })
    return () => {
      revoked = true
      if (made) URL.revokeObjectURL(made)
    }
  }, [hue])

  return url
}

export default function AvatarDemo() {
  const portrait = usePortrait(200)
  const second = usePortrait(20)
  const third = usePortrait(120)

  return (
    <div className="grid gap-6 font-text type-ui">
      <div className="flex flex-wrap items-end gap-6">
        <figure className="grid justify-items-center gap-1">
          <Avatar size="lg">
            <AvatarFallback>KL</AvatarFallback>
          </Avatar>
          <figcaption>Fallback</figcaption>
        </figure>
        <figure className="grid justify-items-center gap-1">
          <Avatar size="lg">
            <AvatarImage src={portrait} alt="Portrait" />
            <AvatarFallback>AB</AvatarFallback>
          </Avatar>
          <figcaption>Image</figcaption>
        </figure>
        <figure className="grid justify-items-center gap-1">
          <Avatar size="lg" dither="filter">
            <AvatarImage src={portrait} alt="Portrait" />
            <AvatarFallback>AB</AvatarFallback>
          </Avatar>
          <figcaption>dither=&quot;filter&quot;</figcaption>
        </figure>
        <figure className="grid justify-items-center gap-1">
          <Avatar size="lg" dither>
            <AvatarImage src={portrait} alt="Portrait" />
            <AvatarFallback>AB</AvatarFallback>
          </Avatar>
          <figcaption>dither</figcaption>
        </figure>
      </div>

      <div className="flex items-end gap-4">
        <Avatar size="sm" dither>
          <AvatarImage src={second} alt="" />
          <AvatarFallback>S</AvatarFallback>
        </Avatar>
        <Avatar dither>
          <AvatarImage src={second} alt="" />
          <AvatarFallback>MD</AvatarFallback>
        </Avatar>
        <Avatar size="lg" dither>
          <AvatarImage src={second} alt="" />
          <AvatarFallback>LG</AvatarFallback>
          <AvatarBadge aria-label="Online" role="img" />
        </Avatar>
      </div>

      <AvatarGroup>
        <Avatar dither>
          <AvatarImage src={portrait} alt="" />
          <AvatarFallback>AB</AvatarFallback>
        </Avatar>
        <Avatar dither>
          <AvatarImage src={second} alt="" />
          <AvatarFallback>CD</AvatarFallback>
        </Avatar>
        <Avatar dither>
          <AvatarImage src={third} alt="" />
          <AvatarFallback>EF</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>GH</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+4</AvatarGroupCount>
      </AvatarGroup>
    </div>
  )
}
