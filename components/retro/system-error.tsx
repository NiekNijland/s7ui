"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { BombIcon } from "@/components/retro/alert-icons"
import { Button } from "@/components/ui/button"
import { PopupTriangleGlyph, SubmenuTriangleGlyph } from "@/components/ui/pixel-glyphs"
import { cn } from "@/lib/utils"

/*
 * "Sorry, a system error occurred." — the bomb alert as a React error
 * boundary.
 *
 *   <SystemErrorBoundary resetKeys={[documentId]} onError={report}>
 *     <Editor />
 *   </SystemErrorBoundary>
 *
 * - `SystemErrorAlert` is the presentational alert: bomb icon, message,
 *   "ID = n", Resume and Restart (the default button), and an optional
 *   disclosure with the error message and component stack.
 * - `SystemErrorBoundary` catches render errors below it. Restart resets
 *   the boundary (re-renders the children). Resume does the same but is
 *   only enabled when `resetKeys` are given, i.e. when the app has a way to
 *   change the state that crashed. Changing a reset key also resets.
 * - `variant="inline"` puts the alert where the content was (say, inside
 *   a window); "screen" covers the viewport over the desktop pattern, or,
 *   with `backdrop="none"`, over the frozen screen (the page stays visible
 *   behind the bomb, as on a real crash, but takes no input).
 * - Errors from event handlers, effects and promises are not caught by
 *   React; pass them to `useThrowToBoundary()` from
 *   hooks/use-throw-to-boundary.
 *
 * Next.js App Router — app/error.tsx (Next 16 passes `retry`; earlier
 * versions call it `reset`):
 *
 *   "use client"
 *   import { SystemErrorAlert, systemErrorId } from "@/components/retro/system-error"
 *
 *   export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
 *     return (
 *       <SystemErrorAlert
 *         variant="screen"
 *         errorId={systemErrorId(error)}
 *         message={error instanceof Error ? error.message : String(error)}
 *         onRestart={() => retry()}
 *         resumeDisabled
 *       />
 *     )
 *   }
 */

type SystemErrorLabels = {
  /** Default "Sorry, a system error occurred." */
  title?: string
  /** Label before the number. Default "ID". */
  id?: string
  restart?: string
  resume?: string
  /** Disclosure button. Default "Details". */
  details?: string
  /** Heading above the component stack. Default "Component stack". */
  componentStack?: string
}

type SystemErrorAlertProps = Omit<React.ComponentProps<"div">, "title"> & {
  errorId?: number
  /** Shown in the details disclosure. */
  message?: string
  componentStack?: string
  /** Offer the details disclosure. */
  showDetails?: boolean
  onRestart?: () => void
  onResume?: () => void
  resumeDisabled?: boolean
  /** "inline" (default) sits in the flow; "screen" covers the viewport. */
  variant?: "inline" | "screen"
  /** Screen variant: the desktop pattern behind the alert (default) or "none" to keep the frozen page visible. */
  backdrop?: "pattern" | "none"
  /** Move focus to Restart when the alert appears. Default true. */
  autoFocus?: boolean
  labels?: SystemErrorLabels
}

const DEFAULT_LABELS: Required<SystemErrorLabels> = {
  title: "Sorry, a system error occurred.",
  id: "ID",
  restart: "Restart",
  resume: "Resume",
  details: "Details",
  componentStack: "Component stack",
}

/* ------------------------------------------------------------------ */
/* Error IDs                                                          */
/* ------------------------------------------------------------------ */

function hash(text: string) {
  let value = 0x811c9dc5
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 0x01000193)
  }
  return value >>> 0
}

/**
 * A stable "ID = n" for an error, in the spirit of the old numbered system
 * errors: a failed chunk load is 15 (the segment loader), a blown stack is
 * 28 (stack ran into the heap), a TypeError 2, a SyntaxError 3; anything
 * else hashes its message into 1–32.
 */
function systemErrorId(error: unknown): number {
  const message = error instanceof Error ? error.message : String(error)
  if (error instanceof Error) {
    if (
      error.name === "ChunkLoadError" ||
      /loading (css )?chunk [\w-]+ failed|failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module/i.test(
        message,
      )
    ) {
      return 15
    }
    if ((error instanceof RangeError && /call stack/i.test(message)) || /too much recursion/i.test(message)) return 28
    if (error instanceof TypeError) return 2
    if (error instanceof SyntaxError) return 3
  }
  return (hash(message) % 32) + 1
}

// Typed locally so the file compiles without @types/node (Vite's tsconfig).
declare const process: { env: { NODE_ENV?: string } }

function isDevelopment() {
  try {
    // Next, webpack and Vite replace process.env.NODE_ENV at build time;
    // where nothing does and there is no `process`, this throws: no details.
    // (No import.meta, so the file also parses in CommonJS test runners.)
    return process.env.NODE_ENV !== "production"
  } catch {
    return false
  }
}

function subscribeNothing() {
  return () => {}
}

/**
 * Makes every other child of <body> inert while the full-screen alert is
 * up, so focus and clicks cannot reach the page (or a dialog) under it.
 */
function inertOutside(keep: Element) {
  const changed: Element[] = []
  for (const child of Array.from(document.body.children)) {
    if (child === keep || child.contains(keep) || child.hasAttribute("inert")) continue
    if (child instanceof HTMLScriptElement || child instanceof HTMLStyleElement) continue
    child.setAttribute("inert", "")
    changed.push(child)
  }
  return () => changed.forEach((child) => child.removeAttribute("inert"))
}

/* ------------------------------------------------------------------ */
/* Alert                                                              */
/* ------------------------------------------------------------------ */

function SystemErrorAlert({
  errorId,
  message,
  componentStack,
  showDetails = false,
  onRestart,
  onResume,
  resumeDisabled = false,
  variant = "inline",
  backdrop = "pattern",
  autoFocus = true,
  labels: labelsProp,
  className,
  onKeyDown,
  ...props
}: SystemErrorAlertProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const titleId = React.useId()
  const descriptionId = React.useId()
  const detailsId = React.useId()
  const restartRef = React.useRef<HTMLButtonElement>(null)
  const screenRef = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const hasDetails = showDetails && Boolean(message || componentStack)
  // The screen variant portals to <body>, which the server cannot do: render
  // nothing until hydrated, so server and client agree.
  const mounted = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  )
  const shown = variant === "inline" || mounted

  React.useEffect(() => {
    if (!shown) return
    const screen = variant === "screen" ? screenRef.current : null
    const restoreInert = screen ? inertOutside(screen) : undefined
    let timer: number | undefined
    if (autoFocus) {
      const focus = () => restartRef.current?.focus({ preventScroll: variant === "inline" })
      focus()
      // A menu or dialog that just closed may put focus back on its trigger.
      if (screen) timer = window.setTimeout(() => !screen.contains(document.activeElement) && focus(), 0)
    }
    // Escape must not close a dialog underneath (Radix listens on document).
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") event.stopPropagation()
    }
    if (screen) window.addEventListener("keydown", onKeyDown, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("keydown", onKeyDown, true)
      restoreInert?.()
    }
  }, [autoFocus, variant, shown])

  // The full-screen alert is modal: keep Tab inside it.
  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (variant !== "screen" || event.key !== "Tab" || event.defaultPrevented) return
    const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), [tabindex='0']")]
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const alert = (
    <div
      role="alertdialog"
      aria-modal={variant === "screen" ? true : undefined}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-slot="system-error-alert"
      data-variant={variant}
      onKeyDown={trapFocus}
      className={cn("w-full max-w-md s7-modal-frame text-ink", variant === "inline" && className)}
      {...props}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-y-4 border-2 border-ink p-4">
        <div className="col-start-1 row-start-1 mr-4 flex size-8 items-center justify-center">
          <BombIcon />
        </div>
        <div className="col-start-2 row-start-1 flex min-h-8 flex-col justify-center gap-2">
          <p id={titleId} className="m-0 font-chrome type-chrome">
            {labels.title}
          </p>
          <p id={descriptionId} className="m-0 font-chrome type-chrome">
            {errorId !== undefined && `${labels.id} = ${errorId}`}
          </p>
        </div>

        {hasDetails && (
          <div className="col-span-2 flex flex-col gap-2">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen((value) => !value)}
              className="flex cursor-default items-center gap-1.5 self-start border-0 bg-transparent p-0 font-chrome type-chrome text-ink focus-visible:outline-offset-1"
            >
              <span aria-hidden="true" className="grid size-[11px] place-items-center">
                {open ? <PopupTriangleGlyph /> : <SubmenuTriangleGlyph />}
              </span>
              {labels.details}
            </button>
            <div id={detailsId} hidden={!open} className="flex flex-col gap-2">
              {message && <p className="m-0 font-mono text-xs break-words whitespace-pre-wrap">{message}</p>}
              {componentStack && (
                <>
                  <p className="m-0 font-chrome type-chrome">{labels.componentStack}</p>
                  <pre
                    tabIndex={0}
                    className="m-0 max-h-40 overflow-auto border border-ink p-2 font-mono text-xs focus-visible:outline-offset-1"
                  >
                    {componentStack.replace(/^\s+/gm, "").trim()}
                  </pre>
                </>
              )}
            </div>
          </div>
        )}

        <div className="col-span-2 flex flex-wrap items-center justify-end gap-4 pt-1">
          <Button type="button" onClick={onResume} disabled={resumeDisabled || !onResume}>
            {labels.resume}
          </Button>
          <Button ref={restartRef} type="button" variant="default" onClick={onRestart}>
            {labels.restart}
          </Button>
        </div>
      </div>
    </div>
  )

  if (variant === "inline") return alert

  if (!mounted) return null

  const screen = (
    <div
      ref={screenRef}
      data-slot="system-error-screen"
      data-s7-modal=""
      className={cn(
        // Above toasts (sonner uses 999999999); pointer events on even when
        // a Radix modal turned them off on <body>.
        "pointer-events-auto fixed inset-0 z-[2147483100] flex items-start justify-center overflow-auto px-4 pt-[20vh]",
        backdrop === "pattern" && "s7-desktop",
        className,
      )}
    >
      {alert}
    </div>
  )
  // Portal to <body>, so a transformed ancestor (a dragged window) cannot trap position: fixed.
  return createPortal(screen, document.body)
}

/* ------------------------------------------------------------------ */
/* Boundary                                                           */
/* ------------------------------------------------------------------ */

type SystemErrorResetDetails = { reason: "restart" | "resume" | "keys" }

type SystemErrorFallbackProps = {
  error: unknown
  errorId: number
  componentStack?: string
  reset: () => void
}

type SystemErrorBoundaryProps = {
  children?: React.ReactNode
  /** Reset when any of these change (compared with Object.is). Also enables Resume. */
  resetKeys?: readonly unknown[]
  onReset?: (details: SystemErrorResetDetails) => void
  onError?: (error: unknown, info: React.ErrorInfo) => void
  variant?: "inline" | "screen"
  /** Screen variant: "pattern" (default) or "none" to show the frozen page behind the alert. */
  backdrop?: "pattern" | "none"
  /** Offer the message and component stack. Default: only outside production builds. */
  showDetails?: boolean
  labels?: SystemErrorLabels
  /** Class names for the alert (inline) or the screen (screen). */
  className?: string
  /** Replace the alert entirely. */
  fallback?: (props: SystemErrorFallbackProps) => React.ReactNode
}

type SystemErrorBoundaryState = {
  error: unknown
  hasError: boolean
  componentStack?: string
  returnFocus: HTMLElement | null
  /** The focused element's ancestors when the error hit, to find its re-rendered copy. */
  returnAncestors: HTMLElement[]
}

function keysChanged(previous: readonly unknown[] = [], next: readonly unknown[] = []) {
  return previous.length !== next.length || previous.some((value, index) => !Object.is(value, next[index]))
}

class SystemErrorBoundary extends React.Component<SystemErrorBoundaryProps, SystemErrorBoundaryState> {
  state: SystemErrorBoundaryState = { error: null, hasError: false, returnFocus: null, returnAncestors: [] }

  static getDerivedStateFromError(error: unknown): Partial<SystemErrorBoundaryState> {
    // Still the old DOM: remember what had focus so we can go back to it.
    const active = typeof document !== "undefined" ? document.activeElement : null
    const returnFocus = active instanceof HTMLElement && active !== document.body ? active : null
    const returnAncestors: HTMLElement[] = []
    for (let node = returnFocus?.parentElement; node; node = node.parentElement) returnAncestors.push(node)
    return { error, hasError: true, returnFocus, returnAncestors }
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    this.setState({ componentStack: info.componentStack ?? undefined })
    this.props.onError?.(error, info)
  }

  componentDidUpdate(previousProps: SystemErrorBoundaryProps, previousState: SystemErrorBoundaryState) {
    if (this.state.hasError && previousState.hasError && keysChanged(previousProps.resetKeys, this.props.resetKeys)) {
      this.reset("keys")
      return
    }
    if (previousState.hasError && !this.state.hasError) {
      // After the alert's effects are cleaned up: until then the page behind it is still inert.
      const { returnFocus, returnAncestors } = previousState
      window.setTimeout(() => this.restoreFocus(returnFocus, returnAncestors), 0)
    }
  }

  reset = (reason: SystemErrorResetDetails["reason"] = "restart") => {
    this.props.onReset?.({ reason })
    this.setState({ error: null, hasError: false, componentStack: undefined })
  }

  restoreFocus(target: HTMLElement | null, ancestors: HTMLElement[] = []) {
    if (!target) return
    let element = target.isConnected ? target : target.id ? document.getElementById(target.id) : null
    // The boundary re-rendered its children: look for the same control (tag, name, text) near where it was.
    const anchor = element ? null : ancestors.find((node) => node.isConnected)
    if (anchor) {
      const name = target.getAttribute("aria-label")
      element =
        [...anchor.querySelectorAll<HTMLElement>(target.tagName)].find(
          (candidate) => candidate.getAttribute("aria-label") === name && candidate.textContent === target.textContent,
        ) ?? null
    }
    element?.focus({ preventScroll: true })
  }

  render() {
    const { hasError, error, componentStack } = this.state
    if (!hasError) return this.props.children

    const errorId = systemErrorId(error)
    if (this.props.fallback) {
      return this.props.fallback({ error, errorId, componentStack, reset: () => this.reset("restart") })
    }
    const canResume = Boolean(this.props.resetKeys?.length)
    return (
      <SystemErrorAlert
        variant={this.props.variant}
        backdrop={this.props.backdrop}
        className={this.props.className}
        errorId={errorId}
        message={error instanceof Error ? `${error.name}: ${error.message}` : String(error)}
        componentStack={componentStack}
        showDetails={this.props.showDetails ?? isDevelopment()}
        labels={this.props.labels}
        onRestart={() => this.reset("restart")}
        onResume={canResume ? () => this.reset("resume") : undefined}
        resumeDisabled={!canResume}
      />
    )
  }
}

export {
  SystemErrorAlert,
  SystemErrorBoundary,
  systemErrorId,
  type SystemErrorAlertProps,
  type SystemErrorBoundaryProps,
  type SystemErrorFallbackProps,
  type SystemErrorLabels,
  type SystemErrorResetDetails,
}
