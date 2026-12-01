"use client"

import { Avatar as AvatarPrimitive } from "radix-ui"
import * as React from "react"

import { DitherImage } from "@/components/retro/dither-image"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * Avatar on Radix Avatar, with shadcn/ui's API and slots: a square
 * portrait in a 1px black frame (24, 32 or 40px). Until the image loads,
 * or when it fails, AvatarFallback shows initials in the chrome face on a
 * sparse dither.
 *
 *   <Avatar dither>
 *     <AvatarImage src="/portrait.jpg" alt="" />
 *     <AvatarFallback>JD</AvatarFallback>
 *   </Avatar>
 *
 * `dither` shows the photo as a 1-bit Atkinson dither (DitherImage: a
 * canvas, crisp on any screen; the photo is stretched to the square, so
 * crop it square). `dither="filter"` is the light option: the <img> stays
 * and a CSS grayscale/contrast filter with pixelated scaling suggests a
 * 1-bit screen. Set it on Avatar or on one AvatarImage.
 */

type AvatarSize = "sm" | "default" | "lg"
type AvatarDither = boolean | "filter"

/* Inner size in CSS px (the box minus its 1px frame). */
const INNER: Record<AvatarSize, number> = { sm: 22, default: 30, lg: 38 }

const AvatarContext = React.createContext<{ size: AvatarSize; dither: AvatarDither }>({
  size: "default",
  dither: false,
})

type AvatarProps = React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: AvatarSize
  /** Show the image in 1-bit: true = canvas dither, "filter" = CSS filter. */
  dither?: AvatarDither
}

function Avatar({ className, size = "default", dither = false, ...props }: AvatarProps) {
  const context = React.useMemo(() => ({ size, dither }), [size, dither])
  return (
    <AvatarContext.Provider value={context}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        data-size={size}
        className={cn(
          "group/avatar relative flex size-8 shrink-0 overflow-hidden border border-ink bg-paper select-none",
          "data-[size=lg]:size-10 data-[size=sm]:size-6",
          className,
        )}
        {...props}
      />
    </AvatarContext.Provider>
  )
}

function AvatarImage({
  className,
  src,
  alt = "",
  dither: ditherProp,
  onLoadingStatusChange,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image> & { dither?: AvatarDither }) {
  const context = React.useContext(AvatarContext)
  const [status, setStatus] = React.useState<"idle" | "loading" | "loaded" | "error">("idle")
  const dither = ditherProp ?? context.dither

  if (dither === true && typeof src === "string" && src) {
    const inner = INNER[context.size]
    return (
      <>
        {/* Radix loads the image and swaps out the fallback; the dither is drawn on top once it has loaded. */}
        <AvatarPrimitive.Image
          src={src}
          alt=""
          hidden
          {...props}
          onLoadingStatusChange={(next) => {
            setStatus(next)
            onLoadingStatusChange?.(next)
          }}
        />
        {status === "loaded" && (
          <DitherImage
            data-slot="avatar-image"
            src={src}
            alt={alt}
            width={inner}
            height={inner}
            loading="eager"
            contrast={1.3}
            crossOrigin={props.crossOrigin}
            className={cn("absolute inset-0 size-full", className)}
          />
        )}
      </>
    )
  }

  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      src={src}
      alt={alt}
      className={cn(
        "aspect-square size-full object-cover",
        dither === "filter" && "[filter:grayscale(1)_contrast(2)] pixelated",
        className,
      )}
      onLoadingStatusChange={onLoadingStatusChange}
      {...props}
    />
  )
}

function AvatarFallback({ className, children, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center bg-paper bg-(image:--s7-pattern-light) bg-size-[8px_8px] font-chrome type-chrome text-ink pixelated",
        className,
      )}
      {...props}
    >
      {/* A white plate behind the letters keeps them readable on the dither. */}
      <span className="bg-paper px-px">
        {children}
        <PixelSnap />
      </span>
    </AvatarPrimitive.Fallback>
  )
}

/** A status mark in the bottom-right corner, e.g. online/away. */
function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex size-2.5 items-center justify-center border border-paper bg-ink text-paper",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=sm]/avatar:size-2 [&>svg]:hidden group-data-[size=lg]/avatar:[&>svg]:block",
        className,
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:outline-1 *:data-[slot=avatar]:outline-paper *:data-[slot=avatar]:outline-solid",
        className,
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center border border-ink bg-paper font-chrome type-chrome text-ink outline-1 outline-paper outline-solid",
        "group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6",
        className,
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount, type AvatarProps }
