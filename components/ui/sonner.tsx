"use client"

import type * as React from "react"
import { toast, Toaster as Sonner, type ToasterProps as SonnerProps } from "sonner"

import { Bitmap } from "@/components/ui/bitmap"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * Toasts as small notification windows: a modeless 1px frame with a 1px
 * shadow, a striped mini title bar with a close box, a 16×16 icon per type
 * (original drawings), a title in the chrome face, a description in the
 * text face, and the action and cancel as push buttons.
 *
 * Top right by default, expanded (stacked toasts would be scaled, and a
 * scaled 1px line is no longer crisp). Sonner already pauses on hover and
 * focus, has a hotkey (Alt+T) and drops its motion under reduced motion.
 *
 *   <Toaster />
 *   toast("File saved", { description: "Report.txt · 12K", action: { label: "Open", onClick } })
 */

type IconRows = readonly string[]

// 16×16 icons, "#" ink and "o" white.
const NOTE_ICON: IconRows = [
  "....######......",
  "..##oooooo##....",
  ".#oooo##oooo#...",
  ".#oooo##oooo#...",
  "#oooooooooooo#..",
  "#ooooo###oooo#..",
  "#oooooo##oooo#..",
  "#oooooo##oooo#..",
  "#oooooo##oooo#..",
  ".#ooooo##ooo#...",
  ".#oooo####oo#...",
  "..##oooooo##....",
  "....#oo####.....",
  "....#o#.........",
  "....##..........",
  "....#...........",
]

const CHECK_ICON: IconRows = [
  "................",
  ".############...",
  ".#oooooooooo#.#.",
  ".#oooooooooo##..",
  ".#ooooooooo##...",
  ".#oooooooo##o#..",
  ".#o##ooooo##o#..",
  ".#o###ooo##oo#..",
  ".#oo###o##ooo#..",
  ".#ooo####oooo#..",
  ".#oooo##ooooo#..",
  ".#oooooooooooo#.",
  ".##############.",
  "..#############.",
  "................",
  "................",
]

const CAUTION_ICON: IconRows = [
  ".......##.......",
  "......#oo#......",
  "......#oo#......",
  ".....#oooo#.....",
  ".....#o##o#.....",
  "....#oo##oo#....",
  "....#oo##oo#....",
  "...#ooo##ooo#...",
  "...#ooo##ooo#...",
  "..#oooo##oooo#..",
  "..#oooooooooo#..",
  ".#ooooo##ooooo#.",
  ".#ooooo##ooooo#.",
  "#oooooooooooooo#",
  "################",
  "................",
]

const STOP_ICON: IconRows = [
  ".....######.....",
  "....#oooooo#....",
  "...#o######o#...",
  "..#o########o#..",
  ".#o##########o#.",
  "#o############o#",
  "#o############o#",
  "#o#oooooooooo#o#",
  "#o#oooooooooo#o#",
  "#o############o#",
  "#o############o#",
  ".#o##########o#.",
  "..#o########o#..",
  "...#o######o#...",
  "....#oooooo#....",
  ".....######.....",
]

const WATCH_ICON: IconRows = [
  ".....######.....",
  ".....#oooo#.....",
  "....########....",
  "...#oooooooo#...",
  "..#ooooo#oooo#..",
  ".#oooooo#ooooo#.",
  ".#oooooo#ooooo#.",
  ".#oooooo#ooooo#.",
  ".#oooooo####oo#.",
  ".#oooooooooooo#.",
  ".#oooooooooooo#.",
  "..#oooooooooo#..",
  "...#oooooooo#...",
  "....########....",
  ".....#oooo#.....",
  ".....######.....",
]

function ToastIcon({ rows }: { rows: IconRows }) {
  return <Bitmap rows={rows} className="text-ink" />
}

// The palette title bar (the same 10px bar as Popover's titleBar and the
// card stack's palette), drawn as the toast's own background (Sonner owns
// its ::before and ::after): four 1px stripes inset 1px from y = 1, then a
// 1px rule at 9px. The stripes and face are the title bar tokens, so the bar
// follows [data-s7-appearance=color] like a window's. Layers, top first:
// the white body, the rule, face-coloured bands that trim the repeating
// stripe tile to five rows inset 1px, then the stripe tile itself.
const FACE = "var(--s7-titlebar-face, var(--s7-white, #fff))"
const solid = (color: string) => `linear-gradient(${color}, ${color})`

const titleBarStyle: React.CSSProperties = {
  backgroundColor: FACE,
  backgroundImage: [
    solid("var(--s7-white, #fff)"),
    solid("var(--s7-black, #000)"),
    solid(FACE),
    solid(FACE),
    solid(FACE),
    "var(--s7-titlebar-stripes)",
  ].join(", "),
  backgroundSize: "100% 100%, 100% 1px, 100% 1px, 1px 100%, 1px 100%, 8px 2px",
  backgroundPosition: "0 10px, 0 9px, 0 0, 0 0, 100% 0, 1px 1px",
  backgroundRepeat: "no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, repeat",
  imageRendering: "pixelated",
}

type ToasterProps = SonnerProps & {
  /** Accessible name of every toast's close box. Default "Close". */
  closeLabel?: string
}

const pushButton = cn(buttonVariants({ variant: "secondary", size: "sm" }), "min-w-14 px-3")

function Toaster({
  position = "top-right",
  expand = true,
  gap = 8,
  closeButton = true,
  closeLabel = "Close",
  icons,
  toastOptions,
  className,
  style,
  ...props
}: ToasterProps) {
  const classNames = toastOptions?.classNames
  return (
    <Sonner
      theme="light"
      position={position}
      expand={expand}
      gap={gap}
      closeButton={closeButton}
      className={cn("toaster group", className)}
      style={{ "--width": "320px", ...style } as React.CSSProperties}
      icons={{
        success: <ToastIcon rows={CHECK_ICON} />,
        info: <ToastIcon rows={NOTE_ICON} />,
        warning: <ToastIcon rows={CAUTION_ICON} />,
        error: <ToastIcon rows={STOP_ICON} />,
        loading: <ToastIcon rows={WATCH_ICON} />,
        // The close box is drawn by the button's own frame.
        close: <span aria-hidden="true" />,
        ...icons,
      }}
      toastOptions={{
        closeButtonAriaLabel: closeLabel,
        ...toastOptions,
        style: { ...titleBarStyle, ...toastOptions?.style },
        unstyled: true,
        classNames: {
          ...classNames,
          toast: cn(
            "flex w-(--width) flex-wrap items-start gap-2 s7-frame px-2.5 pt-[16px] pb-2.5 text-ink",
            "focus-visible:outline-offset-2",
            classNames?.toast,
          ),
          icon: cn("relative mt-0 flex size-4 shrink-0 items-center justify-center [&>*]:shrink-0", classNames?.icon),
          content: cn("flex min-w-0 flex-1 basis-[calc(100%-24px)] flex-col", classNames?.content),
          title: cn("font-chrome type-chrome", classNames?.title),
          description: cn("font-text type-ui", classNames?.description),
          actionButton: cn(pushButton, "ml-auto [[data-cancel]+&]:ml-0", classNames?.actionButton),
          cancelButton: cn(pushButton, "ml-auto", classNames?.cancelButton),
          closeButton: cn(
            // A 7×7 close box with a 1px gap in the bar's face, cutting the stripes.
            "absolute top-[1px] left-[6px] z-10 size-[7px] cursor-default border border-ink p-0 active:bg-ink",
            "bg-[var(--s7-titlebar-box-face,var(--s7-white,#fff))] shadow-[0_0_0_1px_var(--s7-titlebar-face,var(--s7-white,#fff))]",
            "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
            "focus-visible:outline-offset-1",
            classNames?.closeButton,
          ),
        },
      }}
      {...props}
    />
  )
}

export { Toaster, toast, type ToasterProps }
