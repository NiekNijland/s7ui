"use client"

import * as React from "react"

/*
 * PixelSnap and usePixelSnap keep a bitmap label on whole device pixels.
 *
 * The s7 faces are drawn on a pixel grid, so a glyph that starts at x.5 is
 * smeared over two columns of gray. Centring (flex, text-align, a fixed
 * min-width) and fractional layouts (percent widths, 1fr columns) put text
 * there all the time. The hook measures where the element's text starts
 * and moves it to the nearest whole device pixel by moving up to half a
 * pixel of padding from one side to the other: the box keeps its size and
 * position, only the text moves. It only ever moves the first line, so use
 * it on single-line labels (buttons, titles, icon names).
 *
 * One shared ResizeObserver (on the element, two ancestors, the enclosing
 * window or dialog and the page), a MutationObserver on the page, resize,
 * the end of animations and font loading re-check every snapped element in
 * one animation frame.
 */

const tracked = new Map<HTMLElement, number>()
/** Elements that cannot be snapped at the current size; retried on resize. */
const stuck = new Set<HTMLElement>()
let observer: ResizeObserver | null = null
let mutations: MutationObserver | null = null
let frame = 0

/** Left edge of the first visible run of text (a nested button may centre it again). */
function textStart(element: HTMLElement): number | null {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    range.selectNodeContents(node)
    const rect = range.getBoundingClientRect()
    if (rect.width > 0) return rect.left
  }
  return null
}

const onWholePixel = (x: number, ratio: number) => Math.abs(Math.round(x * ratio) - x * ratio) < 0.01

function clear(element: HTMLElement) {
  element.style.removeProperty("padding-left")
  element.style.removeProperty("padding-right")
  tracked.set(element, 0)
}

function snap(element: HTMLElement) {
  if (!tracked.has(element) || stuck.has(element)) return
  const ratio = window.devicePixelRatio || 1
  const current = textStart(element)
  if (current === null || onWholePixel(current, ratio)) return
  // Padding must change at once, so the move can be measured: a transition
  // (even the 0.01ms ones of a reduced-motion reset) would report the old value.
  const transition = element.style.transitionProperty
  element.style.transitionProperty = "none"
  try {
    place(element, ratio)
  } finally {
    element.style.transitionProperty = transition
  }
}

function place(element: HTMLElement, ratio: number) {
  clear(element)
  const x = textStart(element)
  if (x === null || onWholePixel(x, ratio)) return
  const style = getComputedStyle(element)
  const left = parseFloat(style.paddingLeft) || 0
  const right = parseFloat(style.paddingRight) || 0
  const shift = (Math.round(x * ratio) - x * ratio) / ratio
  // Move by `shift`, or the other way by the rest of the pixel; keep the
  // first that really lands on a whole pixel (layout can round the move).
  for (const move of [shift, shift > 0 ? shift - 1 / ratio : shift + 1 / ratio]) {
    if (right < move || left < -move) continue
    element.style.paddingLeft = `${left + move}px`
    element.style.paddingRight = `${right - move}px`
    tracked.set(element, move)
    const moved = textStart(element)
    if (moved !== null && onWholePixel(moved, ratio)) return
  }
  // Neither works here: leave it alone until the page resizes.
  clear(element)
  stuck.add(element)
}

function schedule() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    for (const element of tracked.keys()) snap(element)
  })
}

/** Sizes changed: give every element another chance. */
function retry() {
  stuck.clear()
  schedule()
}

function start() {
  observer = new ResizeObserver(retry)
  observer.observe(document.documentElement)
  // Any change to the page can move a label without resizing anything
  // observed (a window opening beside it, hydration, a class toggle). The
  // check is one layout read per frame and writes nothing when all is well.
  mutations = new MutationObserver((records) => {
    // Our own padding changes are not news.
    if (records.every((record) => record.attributeName === "style" && tracked.has(record.target as HTMLElement))) return
    schedule()
  })
  mutations.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true })
  window.addEventListener("resize", retry)
  window.addEventListener("load", schedule)
  document.addEventListener("animationend", schedule, true)
  document.addEventListener("transitionend", schedule, true)
  // A web font that finishes loading late reflows text without any DOM change.
  document.fonts?.addEventListener("loadingdone", retry)
  void document.fonts?.ready.then(() => {
    schedule()
    // Late layout (images, lazy content) can still move things a little.
    window.setTimeout(schedule, 300)
  })
}

function stop() {
  observer?.disconnect()
  observer = null
  mutations?.disconnect()
  mutations = null
  window.removeEventListener("resize", retry)
  window.removeEventListener("load", schedule)
  document.removeEventListener("animationend", schedule, true)
  document.removeEventListener("transitionend", schedule, true)
  document.fonts?.removeEventListener("loadingdone", retry)
}

function track(element: HTMLElement) {
  if (tracked.size === 0) start()
  tracked.set(element, 0)
  // Border boxes: trading padding never changes them, so snapping does not
  // trigger itself.
  observer?.observe(element, { box: "border-box" })
  const parent = element.parentElement
  if (parent) observer?.observe(parent, { box: "border-box" })
  if (parent?.parentElement) observer?.observe(parent.parentElement, { box: "border-box" })
  const container = element.closest<HTMLElement>('[data-slot="window"], [role="dialog"], [role="alertdialog"]')
  if (container) observer?.observe(container, { box: "border-box" })
  schedule()
}

function untrack(element: HTMLElement) {
  stuck.delete(element)
  if (!tracked.delete(element)) return
  element.style.removeProperty("padding-left")
  element.style.removeProperty("padding-right")
  // Parents may be shared with other snapped labels, so only the element
  // itself is unobserved; stop() drops everything once the last one goes.
  observer?.unobserve(element)
  if (tracked.size === 0) stop()
}

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

/**
 * Drop `<PixelSnap />` inside an element (it renders a hidden span) to snap
 * that element's text. Server components can render it, so a component that
 * is not a client component itself (Button, Kbd) can still snap.
 */
function PixelSnap() {
  const ref = React.useCallback((node: HTMLSpanElement | null) => {
    const target = node?.parentElement
    if (!target) return
    track(target)
    return () => untrack(target)
  }, [])
  return <span ref={ref} aria-hidden="true" data-slot="pixel-snap" hidden />
}

/**
 * Returns a callback ref that snaps the element's text to whole device
 * pixels. Pass the component's own `ref` prop to merge it.
 */
function usePixelSnap<T extends HTMLElement>(ref?: React.Ref<T>, enabled = true): React.RefCallback<T> {
  return React.useCallback(
    (node: T | null) => {
      setRef(ref, node)
      if (!node || !enabled) return
      track(node)
      return () => {
        untrack(node)
        setRef(ref, null)
      }
    },
    [ref, enabled],
  )
}

export { PixelSnap, usePixelSnap }
