"use client"

import * as React from "react"

import {
  TitleBar,
  TitleBarBox,
  TitleBarStripes,
  titleBarTitleClass,
  type TitleBarBoxProps,
} from "@/components/ui/title-bar-box"
import { PixelSnap } from "@/components/ui/pixel-snap"
import { GrowBoxGlyph } from "@/components/ui/pixel-glyphs"
import { ScrollArea, type ScrollAreaProps } from "@/components/ui/scroll-area"
import { useManagedWindow, useWindowManager, type Offset, type Size } from "@/hooks/use-window-manager"
import { readStoredValue, subscribeToStoredValues, writeStoredValue } from "@/lib/stored-value"
import { cn } from "@/lib/utils"

/*
 * A document window in the early-'90s desktop style.
 *
 * - Only the front window is active: stripes, close box, zoom box and
 *   scroll bar parts (drawn in gray with a bevel in the colour appearance,
 *   see AppearanceProvider). Inactive windows show a blank title bar with a gray
 *   title (and their scroll bars go empty). The boxes stay in the tab
 *   order; focusing one brings the window to the front.
 * - Click the title (or press Enter/Space on it), or double-click the
 *   title bar, to roll the window up to its title bar (WindowShade).
 * - Drag the title bar: a dotted outline follows the pointer and the
 *   window jumps there when you let go; Esc cancels. Alt+Arrow keys on the
 *   focused title move it by 8px. Dragging is decoration only — the DOM
 *   order never changes — and is off on touch and small screens.
 * - With `resizable`, the grow box is a control: drag it and a dotted
 *   outline follows the pointer (the window is resized when you let go, as
 *   on the real thing; Esc cancels), or focus it and use the arrow keys
 *   (8px, 32px with Shift; Home/End for the smallest and largest size).
 *   The top-left corner stays put. The size is clamped to minWidth/minHeight,
 *   maxWidth/maxHeight and the viewport, lives in the window manager next
 *   to the position, is ignored while the window is zoomed, and is reset by
 *   Clean Up. `persist` remembers it in localStorage.
 * - Inside a WindowManagerProvider the close box closes the window (call
 *   event.preventDefault() in onClose to keep it open), focus moves to the
 *   next window's title, and open/close can be animated.
 */

const SMALL_SCREEN_QUERY = "(min-width: 900px)"

/*
 * A modal dialog makes the front window inactive, as on a real Mac: while
 * an open dialog or alert dialog has hidden the rest of the page from
 * assistive tech (Radix sets aria-hidden on everything outside it), a
 * window outside the dialog draws itself inactive. Menus also hide the
 * page but are not dialogs, so they leave the stripes alone.
 */
const OPEN_MODAL = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [data-s7-modal]'

function useBehindModal(ref: React.RefObject<HTMLElement | null>, closed: boolean) {
  const [behind, setBehind] = React.useState(false)
  React.useEffect(() => {
    const element = ref.current
    // A closed window renders nothing; reopening mounts a new element, so `closed` is a dependency.
    if (!element || closed) return
    const check = () =>
      setBehind(
        element.closest('[aria-hidden="true"], [inert]') !== null && document.querySelector(OPEN_MODAL) !== null,
      )
    const observer = new MutationObserver(check)
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-hidden", "inert", "data-state"],
    })
    check()
    return () => observer.disconnect()
  }, [ref, closed])
  return behind
}

function canDrag() {
  return typeof window !== "undefined" && window.matchMedia(`(pointer: fine) and ${SMALL_SCREEN_QUERY}`).matches
}

function canMove() {
  return typeof window !== "undefined" && window.matchMedia(SMALL_SCREEN_QUERY).matches
}

function menubarHeight() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--s7-menubar-height")) || 0
}

/** Keeps the title bar reachable: below the menu bar and at least 64px on screen. */
function clampOffset(dx: number, dy: number, bounds: DOMRect, top: number): Offset {
  return {
    x: Math.round(Math.max(-bounds.left, Math.min(window.innerWidth - 64 - bounds.left, dx))),
    y: Math.round(Math.max(top - bounds.top, Math.min(window.innerHeight - 20 - bounds.top, dy))),
  }
}

const RESIZE_STEP = 8
const RESIZE_STEP_LARGE = 32

function parseSize(raw: string | null): Size | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value !== "object" || value === null) return null
    const { width, height } = value as Record<string, unknown>
    if (typeof width !== "number" || typeof height !== "number") return null
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null
    return { width, height }
  } catch {
    return null
  }
}

const ARROW_KEYS: Record<string, Offset> = {
  ArrowLeft: { x: -8, y: 0 },
  ArrowRight: { x: 8, y: 0 },
  ArrowUp: { x: 0, y: -8 },
  ArrowDown: { x: 0, y: 8 },
}

type WindowCloseEvent = {
  /** Keep the window open (e.g. to ask "Save changes?" first). */
  preventDefault: () => void
  readonly defaultPrevented: boolean
}

type WindowLabels = {
  close: string
  zoom: string
  /** Accessible name of the grow box on a resizable window. */
  resize: string
  /** Announced after a resize; {width} and {height} are replaced. */
  resized: string
  /** Hint read with the grow box. */
  resizeHint: string
}

type TitleTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "div" | "p" | "span"

type WindowProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  /** Accessible name when the title is not plain text. */
  label?: string
  /** Element for the title. Defaults to h2. */
  titleAs?: TitleTag
  /** Register with a WindowManagerProvider under this id. */
  windowId?: string
  /** Force the active look (overrides the manager). */
  active?: boolean
  /** Called by the close box. Shows the close box when given. */
  onClose?: (event: WindowCloseEvent) => void
  /** Show the close box without an onClose (managed windows close themselves). */
  closable?: boolean
  /** Where focus goes after closing. Defaults to the next window's title. */
  returnFocusRef?: React.RefObject<HTMLElement | null>
  /** Where the close animation goes (an icon), with a provider `animate`. */
  closeTo?: DOMRect | Element | null
  /** Accessible name of the close box. Same as labels.close. */
  closeLabel?: string
  /** Accessible name of the zoom box. Same as labels.zoom. */
  zoomLabel?: string
  /** Replace the English strings (closeLabel/zoomLabel win when set). */
  labels?: Partial<WindowLabels>
  /** Show the zoom box. Zooming adds data-zoomed for the layout to act on. */
  zoomable?: boolean
  /** Allow WindowShade. */
  shadeable?: boolean
  draggable?: boolean
  /** Finder-style header under the title bar, e.g. "3 items · 12 MB available". */
  header?: React.ReactNode
  /** Scroll bars around the content; omit for a plain content area. */
  scroll?: ScrollAreaProps["bars"]
  growBox?: boolean
  /** Let the grow box resize the window (outline while dragging, arrow keys on the focused box). Implies growBox. */
  resizable?: boolean
  /** Smallest size in px when resizable. Defaults to 160 × 96. */
  minWidth?: number
  minHeight?: number
  /** Largest size in px when resizable. The viewport limits it too. */
  maxWidth?: number
  maxHeight?: number
  /** Controlled size in px (null: the size the layout gives). The window asks for changes through onResize. */
  size?: Size | null
  /** Called with the new size when a resize ends (and on every keyboard step). */
  onResize?: (size: Size) => void
  /** Remember the size in localStorage under s7ui:window:<persist>. */
  persist?: string
  /** Accessible name of the grow box. Same as labels.resize. */
  resizeLabel?: string
  bodyClassName?: string
}

type DragState = {
  x: number
  y: number
  bounds: DOMRect
  top: number
  pointerId: number
  offset: Offset | null
  cleanup: () => void
}

type ResizeState = {
  x: number
  y: number
  width: number
  height: number
  bounds: DOMRect
  pointerId: number
  size: Size | null
  cleanup: () => void
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function Window({
  title,
  label,
  titleAs: TitleElement = "h2",
  windowId,
  active: activeProp,
  onClose,
  closable,
  returnFocusRef,
  closeTo,
  closeLabel: closeLabelProp,
  zoomLabel: zoomLabelProp,
  labels,
  zoomable = false,
  shadeable = true,
  draggable = false,
  header,
  scroll,
  growBox,
  resizable = false,
  minWidth = 160,
  minHeight = 96,
  maxWidth = Infinity,
  maxHeight = Infinity,
  size: sizeProp,
  onResize,
  persist,
  resizeLabel: resizeLabelProp,
  className,
  bodyClassName,
  style,
  children,
  onPointerDownCapture,
  onFocusCapture,
  ...props
}: WindowProps) {
  const closeLabel = closeLabelProp ?? labels?.close ?? "Close"
  const zoomLabel = zoomLabelProp ?? labels?.zoom ?? "Zoom"
  const resizeLabel = resizeLabelProp ?? labels?.resize ?? "Resize window"
  const resizedLabel = labels?.resized ?? "Window resized to {width} by {height}"
  const resizeHint = labels?.resizeHint ?? "Use the arrow keys to resize, Shift for larger steps."
  const resizeHintId = React.useId()
  const sectionRef = React.useRef<HTMLElement>(null)
  const titleRef = React.useRef<HTMLElement>(null)
  const managed = useManagedWindow(windowId, { element: sectionRef, focusTarget: titleRef })
  const manager = useWindowManager()
  const playOpen = windowId ? manager?.playOpen : undefined
  const active = activeProp ?? managed.active
  const behindModal = useBehindModal(sectionRef, managed.closed)
  const [ghost, setGhost] = React.useState<Offset | null>(null)
  const [resizeGhost, setResizeGhost] = React.useState<Size | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const drag = React.useRef<DragState | null>(null)
  const resize = React.useRef<ResizeState | null>(null)
  const storageKey = persist ? `s7ui:window:${persist}` : null
  const storedRaw = React.useSyncExternalStore(
    subscribeToStoredValues,
    () => (storageKey ? readStoredValue(storageKey) : null),
    () => null,
  )
  const storedSize = React.useMemo(() => parseSize(storedRaw), [storedRaw])
  // Was the window inactive when this pointer went down? Then the click only activates.
  const wasInactive = React.useRef(false)
  // A pointer press on the title: { suppress } once it activated or dragged.
  const titlePress = React.useRef<{ suppress: boolean } | null>(null)
  const bodyId = React.useId()
  const titleId = React.useId()

  React.useEffect(
    () => () => {
      drag.current?.cleanup()
      resize.current?.cleanup()
    },
    [],
  )

  // Reopened through the manager: play the pending open animation.
  useIsomorphicLayoutEffect(() => {
    if (!managed.closed && windowId && sectionRef.current) playOpen?.(windowId, sectionRef.current)
  }, [managed.closed, playOpen, windowId])

  if (managed.closed) return null

  const shaded = shadeable && managed.shaded
  const showClose = onClose !== undefined || closable === true
  const { moveBy } = managed
  // The manual size wins over the layout, except while zoomed (zooming leaves it alone, so un-zooming returns to it).
  const manualSize = sizeProp !== undefined ? sizeProp : managed.size !== undefined ? managed.size : storedSize
  const appliedSize = resizable && !managed.zoomed && manualSize ? manualSize : null
  const resizeDisabled = managed.zoomed || shaded
  const hasScrollCorner = scroll !== undefined && scroll !== "none"

  const toggleShade = () => {
    if (shadeable) managed.toggleShade()
  }

  const close = () => {
    let prevented = false
    onClose?.({
      preventDefault: () => {
        prevented = true
      },
      get defaultPrevented() {
        return prevented
      },
    })
    if (prevented) return
    const next = managed.managed ? managed.close(closeTo ? { to: closeTo } : undefined) : null
    if (returnFocusRef?.current) returnFocusRef.current.focus()
    else if (next) manager?.focus(next)
  }

  const finishDrag = (commit: boolean) => {
    const state = drag.current
    if (!state) return
    state.cleanup()
    drag.current = null
    if (state.offset) {
      if (titlePress.current) titlePress.current.suppress = true
      if (commit) moveBy(state.offset)
    }
    setGhost(null)
  }

  /** The sizes the grow box may produce from where this window is now. */
  const resizeLimits = (bounds: DOMRect) => {
    const minW = Math.max(1, minWidth)
    const minH = Math.max(1, minHeight)
    return {
      minW,
      minH,
      maxW: Math.max(minW, Math.min(maxWidth, document.documentElement.clientWidth - bounds.left)),
      maxH: Math.max(
        minH,
        Math.min(
          maxHeight,
          window.innerHeight -
            (bounds.top < window.innerHeight - minH ? Math.max(bounds.top, menubarHeight()) : menubarHeight()),
        ),
      ),
    }
  }

  const clampSize = (width: number, height: number, bounds: DOMRect): Size => {
    const { minW, minH, maxW, maxH } = resizeLimits(bounds)
    return {
      width: Math.round(Math.max(minW, Math.min(maxW, width))),
      height: Math.round(Math.max(minH, Math.min(maxH, height))),
    }
  }

  const commitSize = (next: Size) => {
    if (sizeProp === undefined) managed.setSize(next)
    if (storageKey) writeStoredValue(storageKey, JSON.stringify(next))
    onResize?.(next)
  }

  const finishResize = (commit: boolean) => {
    const state = resize.current
    if (!state) return
    state.cleanup()
    resize.current = null
    if (commit && state.size) {
      commitSize(state.size)
      setAnnouncement(
        resizedLabel.replace("{width}", String(state.size.width)).replace("{height}", String(state.size.height)),
      )
    }
    setResizeGhost(null)
  }

  const onGrowPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    // The first press on an inactive window only brings it to the front.
    if (!resizable || event.button !== 0 || resizeDisabled || resize.current || wasInactive.current) return
    const section = sectionRef.current
    if (!section) return
    const bounds = section.getBoundingClientRect()
    const move = (moveEvent: PointerEvent) => {
      const state = resize.current
      if (!state || moveEvent.pointerId !== state.pointerId) return
      const dx = moveEvent.clientX - state.x
      const dy = moveEvent.clientY - state.y
      if (!state.size && Math.abs(dx) < 3 && Math.abs(dy) < 3) return
      state.size = clampSize(state.width + dx, state.height + dy, state.bounds)
      setResizeGhost(state.size)
    }
    const up = (upEvent: PointerEvent) => {
      if (upEvent.pointerId === resize.current?.pointerId) finishResize(true)
    }
    const cancel = () => finishResize(false)
    const key = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key !== "Escape") return
      keyEvent.preventDefault()
      keyEvent.stopPropagation()
      finishResize(false)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", cancel)
    window.addEventListener("keydown", key, true)
    resize.current = {
      x: event.clientX,
      y: event.clientY,
      width: bounds.width,
      height: bounds.height,
      bounds,
      pointerId: event.pointerId,
      size: null,
      cleanup: () => {
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerup", up)
        window.removeEventListener("pointercancel", cancel)
        window.removeEventListener("keydown", key, true)
      },
    }
  }

  const onGrowKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const section = sectionRef.current
    if (!resizable || !section || resizeDisabled || event.altKey || event.ctrlKey || event.metaKey) return
    const bounds = section.getBoundingClientRect()
    const step = event.shiftKey ? RESIZE_STEP_LARGE : RESIZE_STEP
    const { minW, minH, maxW, maxH } = resizeLimits(bounds)
    let next: Size
    switch (event.key) {
      case "ArrowLeft":
        next = clampSize(bounds.width - step, bounds.height, bounds)
        break
      case "ArrowRight":
        next = clampSize(bounds.width + step, bounds.height, bounds)
        break
      case "ArrowUp":
        next = clampSize(bounds.width, bounds.height - step, bounds)
        break
      case "ArrowDown":
        next = clampSize(bounds.width, bounds.height + step, bounds)
        break
      case "Home":
        next = { width: Math.round(minW), height: Math.round(minH) }
        break
      case "End":
        next = { width: Math.round(maxW), height: Math.round(maxH) }
        break
      default:
        return
    }
    event.preventDefault()
    if (next.width === Math.round(bounds.width) && next.height === Math.round(bounds.height)) return
    commitSize(next)
    setAnnouncement(resizedLabel.replace("{width}", String(next.width)).replace("{height}", String(next.height)))
  }

  const growBoxProps = resizable
    ? ({
        "aria-label": resizeLabel,
        "aria-keyshortcuts":
          "ArrowUp ArrowDown ArrowLeft ArrowRight Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight Home End",
        "aria-disabled": resizeDisabled || undefined,
        "aria-describedby": resizeHintId,
        onPointerDown: onGrowPointerDown,
        onKeyDown: onGrowKeyDown,
      } satisfies React.ComponentProps<"button">)
    : undefined

  const onTitlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || event.button !== 0 || !canDrag() || drag.current) return
    if ((event.target as Element).closest("a, [data-slot=title-bar-box]")) return
    const section = sectionRef.current
    if (!section) return

    // Window-level listeners rather than pointer capture, so a click on the
    // title (WindowShade) still reaches the title button.
    const move = (moveEvent: PointerEvent) => {
      const state = drag.current
      if (!state || moveEvent.pointerId !== state.pointerId) return
      const dx = moveEvent.clientX - state.x
      const dy = moveEvent.clientY - state.y
      if (!state.offset && Math.abs(dx) < 3 && Math.abs(dy) < 3) return
      state.offset = clampOffset(dx, dy, state.bounds, state.top)
      setGhost(state.offset)
    }
    const up = (upEvent: PointerEvent) => {
      if (upEvent.pointerId === drag.current?.pointerId) finishDrag(true)
    }
    const cancel = () => finishDrag(false)
    const key = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key !== "Escape") return
      keyEvent.preventDefault()
      keyEvent.stopPropagation()
      finishDrag(false)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", cancel)
    window.addEventListener("keydown", key, true)
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      bounds: section.getBoundingClientRect(),
      top: menubarHeight(),
      pointerId: event.pointerId,
      offset: null,
      cleanup: () => {
        window.removeEventListener("pointermove", move)
        window.removeEventListener("pointerup", up)
        window.removeEventListener("pointercancel", cancel)
        window.removeEventListener("keydown", key, true)
      },
    }
  }

  const onTitleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const delta = ARROW_KEYS[event.key]
    if (!draggable || !event.altKey || !delta || !canMove()) return
    const section = sectionRef.current
    if (!section) return
    event.preventDefault()
    moveBy(clampOffset(delta.x, delta.y, section.getBoundingClientRect(), menubarHeight()))
  }

  const { x, y } = managed.offset

  return (
    <section
      ref={sectionRef}
      data-slot="window"
      data-active={active && !behindModal}
      data-shaded={shaded}
      data-zoomed={managed.zoomed}
      aria-labelledby={titleId}
      onPointerDownCapture={(event) => {
        onPointerDownCapture?.(event)
        wasInactive.current = !active
        managed.activate()
      }}
      onFocusCapture={(event) => {
        onFocusCapture?.(event)
        managed.activate()
      }}
      className={cn("group/window relative flex min-w-0 flex-col s7-frame", className)}
      style={{
        zIndex: managed.zIndex,
        transform: x || y ? `translate(${x}px, ${y}px)` : undefined,
        ...(appliedSize
          ? { width: appliedSize.width, maxWidth: "100vw", height: shaded ? "auto" : appliedSize.height }
          : null),
        ...style,
      }}
      {...props}
    >
      <TitleBar
        data-slot="window-titlebar"
        stripes={false}
        onPointerDown={onTitlePointerDown}
        onDoubleClick={(event) => {
          // The title button already toggled on the first click.
          if ((event.target as Element).closest("[data-slot=window-title-button]")) return
          toggleShade()
        }}
        className={cn(
          // s7-titlebar: white, or the bevelled gray face in the colour appearance.
          "touch-none",
          "group-data-[active=false]/window:bg-paper group-data-[active=false]/window:shadow-none",
          shaded && "h-(--s7-titlebar-height) border-b-0",
        )}
      >
        <TitleBarStripes className="group-data-[active=false]/window:hidden" />
        {showClose && (
          <TitleBarBox
            label={closeLabel}
            side="left"
            onClick={close}
            className="group-data-[active=false]/window:pointer-events-none group-data-[active=false]/window:opacity-0 group-data-[active=false]/window:focus-visible:opacity-100"
          />
        )}
        <TitleElement
          id={titleId}
          ref={shadeable ? undefined : (titleRef as React.Ref<never>)}
          tabIndex={shadeable ? undefined : -1}
          data-slot="window-title"
          className={cn(
            titleBarTitleClass,
            "group-data-[active=false]/window:bg-paper group-data-[active=false]/window:text-gray-dark focus-visible:outline-hidden",
          )}
        >
          {shadeable ? (
            <button
              ref={titleRef as React.Ref<HTMLButtonElement>}
              type="button"
              data-slot="window-title-button"
              aria-expanded={!shaded}
              aria-controls={bodyId}
              aria-label={label}
              aria-keyshortcuts={draggable ? "Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight" : undefined}
              onPointerDown={() => {
                titlePress.current = { suppress: wasInactive.current }
              }}
              onClick={(event) => {
                const press = titlePress.current
                titlePress.current = null
                // Keyboard (detail 0) and single clicks toggle, including
                // clicks from Voice Control and switch access; the first
                // click on an inactive window or the end of a drag does not.
                if (event.detail > 1 || (event.detail > 0 && press?.suppress)) return
                toggleShade()
              }}
              onKeyDown={onTitleKeyDown}
              className="max-w-full cursor-default truncate border-0 bg-transparent p-0 [color:inherit] [font:inherit]"
            >
              {title}
            </button>
          ) : (
            title
          )}
          <PixelSnap />
        </TitleElement>
        {zoomable && (
          <TitleBarBox
            label={zoomLabel}
            glyph="zoom"
            side="right"
            aria-pressed={managed.zoomed}
            onClick={managed.toggleZoom}
            className="group-data-[active=false]/window:pointer-events-none group-data-[active=false]/window:opacity-0 group-data-[active=false]/window:focus-visible:opacity-100"
          />
        )}
      </TitleBar>

      <div id={bodyId} hidden={shaded} className={cn("flex min-h-0 flex-1 flex-col", bodyClassName)}>
        {header && (
          <div
            data-slot="window-header"
            className="flex shrink-0 items-center justify-between gap-4 border-b-[3px] border-double border-ink px-3 py-0.5 font-text type-ui"
          >
            {header}
          </div>
        )}
        {scroll ? (
          <ScrollArea
            bars={scroll}
            growBox={growBox || resizable}
            growBoxProps={growBoxProps}
            labelledBy={titleId}
            className="min-h-0 flex-1"
          >
            {children}
          </ScrollArea>
        ) : (
          children
        )}
      </div>

      {resizable && !hasScrollCorner && !shaded && (
        <button
          type="button"
          data-slot="window-grow-box"
          {...growBoxProps}
          className="absolute right-0 bottom-0 z-10 grid size-4 cursor-default touch-none place-items-center border-0 border-t border-l border-ink bg-paper p-0 before:absolute before:-right-2 before:-bottom-2 before:size-(--s7-target-size) before:content-[''] focus-visible:outline-offset-[-3px]"
        >
          <GrowBoxGlyph className="group-data-[active=false]/window:invisible" />
        </button>
      )}

      {resizable && (
        <>
          <span id={resizeHintId} className="sr-only">
            {resizeHint}
          </span>
          <span role="status" className="sr-only">
            {announcement}
          </span>
        </>
      )}

      {resizeGhost && (
        <div
          aria-hidden="true"
          data-slot="window-resize-outline"
          className="pointer-events-none absolute -top-px -left-px z-10 border border-dotted border-ink"
          style={{ width: resizeGhost.width, height: resizeGhost.height }}
        />
      )}

      {ghost && (
        <div
          aria-hidden="true"
          data-slot="window-drag-outline"
          className="pointer-events-none absolute -inset-px border border-dotted border-ink"
          style={{ transform: `translate(${ghost.x}px, ${ghost.y}px)` }}
        />
      )}
    </section>
  )
}

export { Window, TitleBarBox, type WindowLabels, type WindowProps, type WindowCloseEvent, type TitleBarBoxProps }
