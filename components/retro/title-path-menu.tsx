"use client"

import * as React from "react"

import { FolderIcon } from "@/components/retro/icons"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/*
 * The window title path pop-up: ⌘-click (Ctrl+click elsewhere) a folder
 * window's title to see where it lives, as a menu from the folder itself
 * up to the disk, each with a 16px icon. Choosing one navigates there.
 *
 *   <Window
 *     label="Letters"
 *     title={
 *       <TitlePathMenu path={[disk, documents, letters]} onNavigate={openFolder}>
 *         Letters
 *       </TitlePathMenu>
 *     }
 *   />
 *
 * - Right-click (or a long press that fires contextmenu) opens it too.
 * - Keyboard: Alt+↑, Shift+F10 or the Menu key on the focused title. The
 *   wrapper listens on the nearest focusable ancestor (the window's title
 *   button); used on its own it becomes focusable itself and also opens
 *   with Enter, Space and ↓.
 * - A plain click passes through, so the title keeps its own click (e.g.
 *   WindowShade).
 */

type TitlePathItem = {
  id: string
  name: string
  /** 16×16 icon; defaults to a folder. */
  icon?: React.ReactNode
}

type TitlePathMenuProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** From the outermost folder (or disk) to the current one. */
  path: readonly TitlePathItem[]
  /** Called with the id of the chosen folder (not for the current one). */
  onNavigate: (id: string) => void
  /** The title. */
  children: React.ReactNode
  /** Accessible name of the menu. */
  label?: string
}

// Only Tab-reachable hosts: a tabindex="-1" wrapper (a window's plain title)
// is focused by script alone, so the trigger then takes focus itself.
const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])"

// Radix stamps a disabled trigger; ours is only disabled so a plain click
// does not open it, so take the stamps back off.
const NOT_DISABLED = { "data-disabled": undefined, disabled: undefined } as React.HTMLAttributes<HTMLSpanElement>

/*
 * The menu is portalled, but React events still bubble through the React
 * tree: into the title button (WindowShade) and the title bar (drag).
 * Keep them inside the menu.
 */
const stop = (event: React.SyntheticEvent) => event.stopPropagation()
const STOP_REACT_BUBBLING = {
  onClick: stop,
  onDoubleClick: stop,
  onPointerDown: stop,
  onKeyDown: stop,
  onContextMenu: stop,
}

function isOpenKey(event: KeyboardEvent, standalone: boolean) {
  if (event.altKey && event.key === "ArrowUp") return true
  if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) return true
  return standalone && (event.key === "Enter" || event.key === " " || event.key === "ArrowDown")
}

function TitlePathMenu({
  path,
  onNavigate,
  children,
  label = "Enclosing folders",
  className,
  onPointerDown,
  onClick,
  onContextMenu,
  ...props
}: TitlePathMenuProps) {
  const [open, setOpen] = React.useState(false)
  const [standalone, setStandalone] = React.useState(false)
  const triggerRef = React.useRef<HTMLSpanElement>(null)
  const hostRef = React.useRef<HTMLElement | null>(null)

  // Listen for the keyboard shortcuts on the focusable title around us
  // (natively, so Alt+↑ does not also reach the window's move handler).
  React.useEffect(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const host = trigger.parentElement?.closest<HTMLElement>(FOCUSABLE) ?? null
    hostRef.current = host
    const alone = host === null
    setStandalone(alone)
    const target = host ?? trigger
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isOpenKey(event, alone)) return
      event.preventDefault()
      event.stopPropagation()
      setOpen(true)
    }
    target.addEventListener("keydown", onKeyDown)
    return () => target.removeEventListener("keydown", onKeyDown)
  }, [])

  const current = path[path.length - 1]
  const items = [...path].reverse()

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      {/* Disabled: Radix must not open on a plain click; we open it ourselves. */}
      <DropdownMenuTrigger {...{ asChild: true }} disabled>
        <span
          ref={triggerRef}
          {...NOT_DISABLED}
          data-slot="title-path-menu-trigger"
          tabIndex={standalone ? 0 : undefined}
          role={standalone ? "button" : undefined}
          aria-keyshortcuts={standalone ? "Alt+ArrowUp Shift+F10" : undefined}
          // Inside a title button the span has no role, so the menu state may not sit on it
          // (and the button's own aria-expanded is the WindowShade state).
          aria-haspopup={standalone ? "menu" : undefined}
          aria-expanded={standalone ? open : undefined}
          className={cn(
            // The inverted title gets 4px of room on each side, so no glyph touches its edge.
            "-mx-1 cursor-default px-1 data-[state=open]:bg-highlight data-[state=open]:text-highlight-foreground",
            standalone && "focus-visible:outline-offset-1",
            className,
          )}
          onPointerDown={(event) => {
            onPointerDown?.(event)
            if (event.defaultPrevented || event.button !== 0 || !(event.metaKey || event.ctrlKey)) return
            // ⌘-click: open the path instead of starting a drag or a selection.
            event.preventDefault()
            setOpen(true)
          }}
          onClick={(event) => {
            onClick?.(event)
            if (event.metaKey || event.ctrlKey) {
              // Keep the title's own click (WindowShade) out of it.
              event.preventDefault()
              event.stopPropagation()
            }
          }}
          onContextMenu={(event) => {
            onContextMenu?.(event)
            if (event.defaultPrevented) return
            event.preventDefault()
            setOpen(true)
          }}
          {...props}
        >
          {children}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        {...STOP_REACT_BUBBLING}
        aria-label={label}
        align="center"
        sideOffset={1}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          ;(hostRef.current ?? triggerRef.current)?.focus()
        }}
      >
        {items.map((item) => (
          <DropdownMenuItem
            key={item.id}
            data-slot="title-path-menu-item"
            aria-current={item === current ? "location" : undefined}
            onSelect={() => {
              if (item !== current) onNavigate(item.id)
            }}
          >
            {item.icon ?? <FolderIcon size={16} />}
            <span className="truncate">{item.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { TitlePathMenu, type TitlePathItem, type TitlePathMenuProps }
