"use client"

import * as React from "react"

import { prefersReducedMotion } from "@/hooks/use-media-query"
import { BUSY_FRAME_MS, BUSY_FRAMES, cursorCss } from "@/lib/cursors"

/*
 * Shows the busy cursor (an original pocket watch, see lib/cursors) while
 * `active`, on <html> or on a target element and everything inside it.
 *
 * - The hand sweeps round one frame per 125ms; under
 *   prefers-reduced-motion the watch stands still on its first frame.
 * - A `target` you pass gets aria-busy="true" while busy (<html> never
 *   does: screen readers could then ignore the whole page).
 * - Overlapping hooks on the same element share one cursor and count
 *   down, so the first to finish never clears the others.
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

type BusyState = {
  /** Hooks currently showing the cursor on this element. */
  count: number
  /** Of those, hooks that also mark it aria-busy. */
  busyCount: number
  previousBusy: string | null
  previousVariable: string
  hadAttribute: boolean
  timer?: number
}

/* One shared state per element, so overlapping hooks never undo each other. */
const states = new WeakMap<HTMLElement, BusyState>()

function acquire(element: HTMLElement, markBusy: boolean) {
  let state = states.get(element)
  if (!state) {
    ensureStyle()
    const css = busyFrames()
    const created: BusyState = {
      count: 0,
      busyCount: 0,
      previousBusy: element.getAttribute("aria-busy"),
      previousVariable: element.style.getPropertyValue(VARIABLE),
      hadAttribute: element.hasAttribute(ATTRIBUTE),
    }
    element.setAttribute(ATTRIBUTE, "")
    element.style.setProperty(VARIABLE, css[0])
    if (!prefersReducedMotion()) {
      let frame = 0
      created.timer = window.setInterval(() => {
        frame = (frame + 1) % css.length
        element.style.setProperty(VARIABLE, css[frame])
      }, BUSY_FRAME_MS)
    }
    states.set(element, created)
    state = created
  }
  const current = state
  current.count += 1
  if (markBusy) {
    if (current.busyCount === 0) element.setAttribute("aria-busy", "true")
    current.busyCount += 1
  }

  return () => {
    current.count -= 1
    if (markBusy) {
      current.busyCount -= 1
      if (current.busyCount === 0) {
        if (current.previousBusy === null) element.removeAttribute("aria-busy")
        else element.setAttribute("aria-busy", current.previousBusy)
      }
    }
    if (current.count > 0) return
    window.clearInterval(current.timer)
    if (!current.hadAttribute) element.removeAttribute(ATTRIBUTE)
    if (current.previousVariable) element.style.setProperty(VARIABLE, current.previousVariable)
    else element.style.removeProperty(VARIABLE)
    states.delete(element)
  }
}

function useBusyCursor(active: boolean, { target }: UseBusyCursorOptions = {}) {
  // aria-busy only on an element you name: on <html> it could make screen
  // readers ignore the whole page (live regions included).
  const markBusy = target !== undefined
  React.useEffect(() => {
    if (!active) return
    const element = resolve(target)
    if (!element) return
    return acquire(element, markBusy)
  }, [active, target, markBusy])
}

export { useBusyCursor, type BusyCursorTarget, type UseBusyCursorOptions }
