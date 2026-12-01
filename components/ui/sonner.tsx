"use client"

import type * as React from "react"
import { toast, Toaster as Sonner, type ToasterProps } from "sonner"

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

// The mini title bar, drawn as the toast's own background (Sonner owns its
// ::before and ::after): five 1px stripes inset 1px, then a 1px rule at 13px.
const STRIPES = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='100%' height='9' shape-rendering='crispEdges'>" +
    [0, 2, 4, 6, 8].map((y) => `<rect y='${y}' width='100%' height='1'/>`).join("") +
    "</svg>",
)}")`

const titleBarStyle: React.CSSProperties = {
  backgroundColor: "var(--s7-white, #fff)",
  backgroundImage: `${STRIPES}, linear-gradient(var(--s7-black, #000), var(--s7-black, #000))`,
  backgroundSize: "calc(100% - 2px) 9px, 100% 1px",
  backgroundPosition: "1px 2px, 0 13px",
  backgroundRepeat: "no-repeat",
  imageRendering: "pixelated",
}

const pushButton = cn(buttonVariants({ variant: "secondary", size: "sm" }), "min-w-14 px-3")

function Toaster({
  position = "top-right",
  expand = true,
  gap = 8,
  closeButton = true,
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
        closeButtonAriaLabel: "Close",
        ...toastOptions,
        style: { ...titleBarStyle, ...toastOptions?.style },
        unstyled: true,
        classNames: {
          ...classNames,
          toast: cn(
            "flex w-(--width) flex-wrap items-start gap-2 s7-frame px-2.5 pt-[20px] pb-2.5 text-ink",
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
            // A 9×9 close box with a 1px white gap, cutting the stripes.
            "absolute top-[2px] left-[6px] z-10 size-[9px] cursor-default border border-ink bg-paper p-0 shadow-[0_0_0_1px_var(--s7-white,#fff)] active:bg-ink",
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
