"use client"

import * as React from "react"

import { CloseBoxGlyph, ZoomBoxGlyph } from "@/components/ui/pixel-glyphs"
import { cn } from "@/lib/utils"

/* ---------------------------------------------------------------------------
 * TitleBarBox: the 11×11 close/zoom box. Shows its pressed state while the
 * pointer (or Space/Enter) is down, has a ≥24px hit area (44px coarse) and
 * a 1px white gap that cuts the stripes. Reusable in dialogs and stickies.
 * Inside a title bar with the `s7-titlebar` utility it follows the
 * appearance: a bevelled gray box in colour, the plain box in 1-bit.
 * ------------------------------------------------------------------------- */

type TitleBarBoxProps = Omit<React.ComponentProps<"button">, "children"> & {
  /** Accessible name, e.g. "Close". */
  label: string
  /** Built-in glyph when no children are given. */
  glyph?: "close" | "zoom"
  /** Place it in a title bar: 3px from the top, 8px from this edge. */
  side?: "left" | "right"
  /** Custom glyph; a function receives the pressed state. */
  children?: React.ReactNode | ((pressed: boolean) => React.ReactNode)
}

function TitleBarBox({
  label,
  glyph = "close",
  side,
  className,
  children,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
  onDoubleClick,
  ...props
}: TitleBarBoxProps) {
  const [pressed, setPressed] = React.useState(false)

  const content =
    typeof children === "function"
      ? children(pressed)
      : (children ?? (glyph === "zoom" ? <ZoomBoxGlyph pressed={pressed} /> : <CloseBoxGlyph pressed={pressed} />))

  return (
    <button
      type="button"
      aria-label={label}
      data-slot="title-bar-box"
      data-pressed={pressed || undefined}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        // Keep the title bar from starting a drag.
        event.stopPropagation()
        if (event.button === 0) setPressed(true)
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        setPressed(false)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        setPressed(false)
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event)
        setPressed(false)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key === " " || event.key === "Enter") setPressed(true)
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event)
        setPressed(false)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        setPressed(false)
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event)
        // A double-click on a box is not a double-click on the title bar.
        event.stopPropagation()
      }}
      className={cn(
        "relative grid size-[11px] shrink-0 cursor-default place-items-center border-0 p-0 text-ink",
        // Inside an s7-titlebar in the colour appearance: a gray face and a
        // gap in the title bar's face colour (the glyph draws the bevel).
        "bg-[var(--s7-box-face,var(--s7-white,#fff))]",
        "shadow-[-1px_0_0_var(--s7-box-gap,var(--s7-white,#fff)),1px_0_0_var(--s7-box-gap,var(--s7-white,#fff))]",
        "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "focus-visible:outline-offset-1",
        side && "absolute top-[3px] z-10",
        side === "left" && "left-2",
        side === "right" && "right-2",
        className,
      )}
      {...props}
    >
      {content}
    </button>
  )
}

/* ---------------------------------------------------------------------------
 * Window
 * ------------------------------------------------------------------------- */

export { TitleBarBox, type TitleBarBoxProps }
