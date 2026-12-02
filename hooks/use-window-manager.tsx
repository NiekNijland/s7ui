"use client"

import * as React from "react"

import { prefersReducedMotion } from "@/hooks/use-media-query"

/*
 * Keeps track of which window is in front, the stacking order, where
 * windows were dragged to, how big they were resized, and which are
 * rolled up (WindowShade), zoomed or closed. Clean Up (tidy) puts windows
 * back at the position and size their layout gives them. Windows outside a provider manage themselves and are active.
 *
 * Opening and closing can be animated (e.g. zooming rectangles): pass
 * `animate` to the provider and a source/target to open()/close().
 *
 *   <WindowManagerProvider initialActiveId="notes" animate={zoomRects}>
 *     <Window windowId="notes" title="Notes" />
 *   </WindowManagerProvider>
 *
 *   manager.open("notes", { from: iconElement })
 *   manager.close("notes", { to: iconElement })
 */

type Offset = { x: number; y: number }

/** A window's outer size in CSS pixels. */
type Size = { width: number; height: number }

type WindowState = {
  offset: Offset
  shaded: boolean
  zoomed: boolean
  closed: boolean
  /** Set by dragging the grow box: undefined = never resized, null = back to the layout's size (Clean Up). */
  size?: Size | null
}

type RectSource = DOMRect | Element

type OpenOptions = {
  /** Where the window comes from (an icon, a menu item), for `animate`. */
  from?: RectSource
}

type CloseOptions = {
  /** Where the window goes to, for `animate`. */
  to?: RectSource
}

/** Draws the transition between two rects; resolve when done. */
type AnimateWindow = (from: DOMRect, to: DOMRect, kind: "open" | "close") => Promise<void>

type WindowRefs = {
  /** The window's outer element: measured for open/close animations. */
  element?: React.RefObject<HTMLElement | null>
  /** Receives focus when this window becomes active after another closes. */
  focusTarget?: React.RefObject<HTMLElement | null>
}

type WindowManager = {
  activeId: string | null
  /** Back to front. */
  order: string[]
  windows: Record<string, WindowState>
  activate: (id: string) => void
  register: (id: string, refs?: WindowRefs) => () => void
  moveBy: (id: string, delta: Offset) => void
  /** Sets a window's size (null: back to the size the layout gives it). */
  setSize: (id: string, size: Size | null) => void
  toggleShade: (id: string) => void
  toggleZoom: (id: string) => void
  open: (id: string, options?: OpenOptions) => void
  /** Closes a window and returns the id of the window that is now active. */
  close: (id: string, options?: CloseOptions) => string | null
  /** Clean Up: put every window back where the layout wants it. */
  tidy: () => void
  /** Moves focus to a window's title. Returns false when it has none. */
  focus: (id: string) => boolean
  /** Runs a pending open animation; Window calls this when it reappears. */
  playOpen: (id: string, element: HTMLElement) => void
}

const EMPTY: WindowState = { offset: { x: 0, y: 0 }, shaded: false, zoomed: false, closed: false }

type State = {
  activeId: string | null
  order: string[]
  windows: Record<string, WindowState>
}

type Action =
  | { type: "activate"; id: string }
  | { type: "register"; id: string }
  | { type: "unregister"; id: string }
  | { type: "update"; id: string; change: (state: WindowState) => Partial<WindowState> }
  | { type: "close"; id: string }
  | { type: "open"; id: string }
  | { type: "tidy" }

/** The front-most window that is still open, skipping `except`. */
function topmostOpen(state: State, except?: string) {
  for (let index = state.order.length - 1; index >= 0; index -= 1) {
    const id = state.order[index]
    if (id !== except && !state.windows[id]?.closed) return id
  }
  return null
}

/** The active window: activeId while it is mounted and open, else the front-most open one. */
function effectiveActive(state: State) {
  const { activeId } = state
  if (activeId !== null && state.order.includes(activeId) && !state.windows[activeId]?.closed) return activeId
  return topmostOpen(state)
}

function activate(state: State, id: string): State {
  const inFront = state.order[state.order.length - 1] === id
  if (state.activeId === id && inFront) return state
  return {
    ...state,
    activeId: id,
    order: inFront ? state.order : [...state.order.filter((key) => key !== id), id],
  }
}

function patch(state: State, id: string, change: (window: WindowState) => Partial<WindowState>): State {
  const current = state.windows[id] ?? EMPTY
  return { ...state, windows: { ...state.windows, [id]: { ...current, ...change(current) } } }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "activate":
      return activate(state, action.id)
    case "register": {
      if (state.order.includes(action.id)) return state
      // New windows open behind the others, except the one that starts active.
      const order = state.activeId === action.id ? [...state.order, action.id] : [action.id, ...state.order]
      return { ...state, order, activeId: state.activeId ?? action.id }
    }
    case "unregister":
      // activeId may now name a missing window: effectiveActive() then falls
      // back to the front-most open one, and the id comes back to life if
      // the window remounts (Strict Mode, keyed remounts).
      if (!state.order.includes(action.id)) return state
      return { ...state, order: state.order.filter((key) => key !== action.id) }
    case "update":
      return patch(state, action.id, action.change)
    case "close": {
      const next = patch(state, action.id, () => ({ closed: true }))
      return effectiveActive(state) === action.id ? { ...next, activeId: topmostOpen(next, action.id) } : next
    }
    case "open":
      return activate(
        patch(state, action.id, () => ({ closed: false, shaded: false })),
        action.id,
      )
    case "tidy":
      return {
        ...state,
        windows: Object.fromEntries(
          Object.entries(state.windows).map(([key, window]) => [
            key,
            { ...window, offset: { x: 0, y: 0 }, size: null },
          ]),
        ),
      }
  }
}

function toRect(source: RectSource) {
  return source instanceof Element ? source.getBoundingClientRect() : source
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const WindowManagerContext = React.createContext<WindowManager | null>(null)

function WindowManagerProvider({
  initialActiveId = null,
  animate,
  children,
}: {
  initialActiveId?: string | null
  /** Draws open/close transitions (e.g. zooming rectangles). Skipped under reduced motion. */
  animate?: AnimateWindow
  children: React.ReactNode
}) {
  const [state, dispatch] = React.useReducer(reducer, {
    activeId: initialActiveId,
    order: [],
    windows: {},
  })

  const stateRef = React.useRef(state)
  const animateRef = React.useRef(animate)
  useIsomorphicLayoutEffect(() => {
    stateRef.current = state
    animateRef.current = animate
  })
  const refs = React.useRef(new Map<string, WindowRefs>())
  const pendingOpen = React.useRef(new Map<string, DOMRect>())

  const actions = React.useMemo(() => {
    const run = (from: DOMRect, to: DOMRect, kind: "open" | "close") => {
      const draw = animateRef.current
      if (!draw || prefersReducedMotion()) return Promise.resolve()
      return draw(from, to, kind).catch(() => {})
    }

    return {
      activate: (id: string) => dispatch({ type: "activate", id }),
      register: (id: string, windowRefs?: WindowRefs) => {
        if (windowRefs) refs.current.set(id, windowRefs)
        dispatch({ type: "register", id })
        return () => {
          if (refs.current.get(id) === windowRefs) refs.current.delete(id)
          dispatch({ type: "unregister", id })
        }
      },
      moveBy: (id: string, delta: Offset) =>
        dispatch({
          type: "update",
          id,
          change: (window) => ({ offset: { x: window.offset.x + delta.x, y: window.offset.y + delta.y } }),
        }),
      setSize: (id: string, size: Size | null) => dispatch({ type: "update", id, change: () => ({ size }) }),
      toggleShade: (id: string) => dispatch({ type: "update", id, change: (window) => ({ shaded: !window.shaded }) }),
      toggleZoom: (id: string) => dispatch({ type: "update", id, change: (window) => ({ zoomed: !window.zoomed }) }),
      open: (id: string, options?: OpenOptions) => {
        if (options?.from) pendingOpen.current.set(id, toRect(options.from))
        else pendingOpen.current.delete(id)
        dispatch({ type: "open", id })
      },
      close: (id: string, options?: CloseOptions) => {
        const current = stateRef.current
        const active = effectiveActive(current)
        const next = active === id ? topmostOpen(current, id) : active
        const element = refs.current.get(id)?.element?.current
        const from = element?.getBoundingClientRect()
        dispatch({ type: "close", id })
        if (from && options?.to) void run(from, toRect(options.to), "close")
        return next
      },
      tidy: () => dispatch({ type: "tidy" }),
      focus: (id: string) => {
        const target = refs.current.get(id)?.focusTarget?.current
        if (!target) return false
        target.focus()
        return true
      },
      playOpen: (id: string, element: HTMLElement) => {
        const from = pendingOpen.current.get(id)
        if (!from) return
        pendingOpen.current.delete(id)
        if (!animateRef.current || prefersReducedMotion()) return
        const to = element.getBoundingClientRect()
        // The window appears when the rectangles arrive.
        element.style.visibility = "hidden"
        void run(from, to, "open").finally(() => {
          element.style.visibility = ""
        })
      },
    }
  }, [])

  const value = React.useMemo<WindowManager>(
    () => ({ ...state, activeId: effectiveActive(state), ...actions }),
    [state, actions],
  )

  return <WindowManagerContext.Provider value={value}>{children}</WindowManagerContext.Provider>
}

function useWindowManager() {
  return React.useContext(WindowManagerContext)
}

/** State and actions for one window, managed when inside a provider. */
function useManagedWindow(id: string | undefined, refs?: WindowRefs) {
  const manager = useWindowManager()
  const [local, setLocal] = React.useState<WindowState>(EMPTY)
  const register = manager?.register
  const element = refs?.element
  const focusTarget = refs?.focusTarget

  React.useEffect(() => {
    if (id && register) return register(id, { element, focusTarget })
  }, [id, register, element, focusTarget])

  if (manager && id) {
    const state = manager.windows[id] ?? EMPTY
    const index = manager.order.indexOf(id)
    return {
      ...state,
      managed: true as const,
      active: manager.activeId === id,
      zIndex: 10 + Math.max(0, index),
      activate: () => manager.activate(id),
      moveBy: (delta: Offset) => manager.moveBy(id, delta),
      setSize: (size: Size | null) => manager.setSize(id, size),
      toggleShade: () => manager.toggleShade(id),
      toggleZoom: () => manager.toggleZoom(id),
      open: (options?: OpenOptions) => manager.open(id, options),
      close: (options?: CloseOptions) => manager.close(id, options),
      focus: (otherId: string) => manager.focus(otherId),
      playOpen: (node: HTMLElement) => manager.playOpen(id, node),
    }
  }

  return {
    ...local,
    managed: false as const,
    active: true,
    zIndex: undefined,
    activate: () => {},
    moveBy: (delta: Offset) =>
      setLocal((state) => ({ ...state, offset: { x: state.offset.x + delta.x, y: state.offset.y + delta.y } })),
    setSize: (size: Size | null) => setLocal((state) => ({ ...state, size })),
    toggleShade: () => setLocal((state) => ({ ...state, shaded: !state.shaded })),
    toggleZoom: () => setLocal((state) => ({ ...state, zoomed: !state.zoomed })),
    open: () => setLocal((state) => ({ ...state, closed: false, shaded: false })),
    close: (): string | null => {
      setLocal((state) => ({ ...state, closed: true }))
      return null
    },
    focus: () => false,
    playOpen: () => {},
  }
}

export {
  WindowManagerProvider,
  useWindowManager,
  useManagedWindow,
  type AnimateWindow,
  type CloseOptions,
  type Offset,
  type Size,
  type OpenOptions,
  type WindowManager,
  type WindowRefs,
  type WindowState,
}
