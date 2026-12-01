"use client"

import * as React from "react"

import { BUSY_FRAME_MS, BUSY_FRAMES, cursorCss } from "@/lib/cursors"

/*
 * Shows the busy cursor (an original pocket watch, see lib/cursors) while
 * `active`, on <html> or on a target element and everything inside it.
 *
 * - The hand sweeps round one frame per 125ms; under
 *   prefers-reduced-motion the watch stands still on its first frame.
 * - The target gets aria-busy="true" while busy.
 * - Everything is put back on cleanup (or when `active` turns false).
 *
 *   useBusyCursor(saving)
 *   useBusyCursor(loading, { target: panelRef })
 *
 * The cursor is set through a CSS variable and one injected rule with
 * !important, so buttons and links (cursor: default/pointer) show the
 * watch too.
 */

type BusyCursorTarget = HTMLElement | React.RefObject<HTMLElement | null> | null | undefined

type UseBusyCursorOptions = {
  /** Element to mark busy. Defaults to document.documentElement. */
  target?: BusyCursorTarget
}

const STYLE_ID = "s7ui-busy-cursor"
const ATTRIBUTE = "data-s7-busy-cursor"
const VARIABLE = "--s7-busy-cursor"
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

let frames: string[] | null = null

/** CSS values of every frame, built once. */
function busyFrames() {
  frames ??= Array.from({ length: BUSY_FRAMES }, (_, frame) => cursorCss("busy", frame))
  return frames
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement("style")
  style.id = STYLE_ID
  style.textContent = `[${ATTRIBUTE}],[${ATTRIBUTE}] *{cursor:var(${VARIABLE}) !important}`
  document.head.appendChild(style)
}

function resolve(target: BusyCursorTarget): HTMLElement | null {
  if (target === undefined) return typeof document === "undefined" ? null : document.documentElement
  if (target === null) return null
  return target instanceof HTMLElement ? target : target.current
}

function useBusyCursor(active: boolean, { target }: UseBusyCursorOptions = {}) {
  React.useEffect(() => {
    if (!active) return
    const element = resolve(target)
    if (!element) return

    ensureStyle()
    const css = busyFrames()
    const previousBusy = element.getAttribute("aria-busy")
    const previousVariable = element.style.getPropertyValue(VARIABLE)
    // Nested busy regions: only the outermost hook clears the attribute.
    const owner = !element.hasAttribute(ATTRIBUTE)

    element.setAttribute(ATTRIBUTE, "")
    element.setAttribute("aria-busy", "true")
    element.style.setProperty(VARIABLE, css[0])

    let timer: number | undefined
    if (!window.matchMedia(REDUCED_MOTION).matches) {
      let frame = 0
      timer = window.setInterval(() => {
        frame = (frame + 1) % css.length
        element.style.setProperty(VARIABLE, css[frame])
      }, BUSY_FRAME_MS)
    }

    return () => {
      window.clearInterval(timer)
      if (owner) element.removeAttribute(ATTRIBUTE)
      if (previousBusy === null) element.removeAttribute("aria-busy")
      else element.setAttribute("aria-busy", previousBusy)
      if (previousVariable) element.style.setProperty(VARIABLE, previousVariable)
      else element.style.removeProperty(VARIABLE)
    }
  }, [active, target])
}

export { useBusyCursor, type BusyCursorTarget, type UseBusyCursorOptions }
