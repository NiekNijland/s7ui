"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useIsMobile } from "@/hooks/use-is-mobile"
import { isEditableTarget, isInsideOrBehindModal } from "@/lib/keyboard"
import { readStoredValue, subscribeToStoredValues, writeStoredValue } from "@/lib/stored-value"
import { cn } from "@/lib/utils"

/*
 * shadcn's sidebar system, drawn as a source list: a white panel with a
 * 1px divider, group labels in the text face, rows of 16px icons and
 * names at --s7-row-height. The selected row (`isActive`) inverts as a
 * whole, icon and all; a row also inverts while pressed. No hover states.
 *
 * - `collapsible="icon"` folds it to a rail of icons (names stay for
 *   screen readers, and show in a balloon with `tooltip`).
 * - `collapsible="offcanvas"` slides it away; `"none"` keeps it fixed.
 * - Below 768px it becomes a sheet: a window sliding in from the edge.
 * - ⌘B / Ctrl+B toggles it (not while typing in a field or while a modal
 *   layer is open).
 * - The state is written to the `sidebar_state` cookie, as in shadcn, so a
 *   server can read it into `defaultOpen` (the name stays shadcn's: a
 *   colon is not allowed in a cookie name, so it can't be `s7ui:`). In a
 *   client-only app (Vite, Inertia) pass `storageKey="s7ui:sidebar"` to
 *   remember it in localStorage instead.
 *
 * The panel is `fixed` to the viewport, as in shadcn. To place it inside
 * a box, give SidebarProvider a height and Sidebar `className="absolute h-full"`.
 */

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "14rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "calc(var(--s7-target-size) + 16px)"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }
  return context
}

function parseStoredOpen(raw: string | null) {
  return raw === "true" ? true : raw === "false" ? false : null
}

const nothingStoredOnServer = () => null

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  storageKey,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * localStorage key (e.g. "s7ui:sidebar") to remember the state in
   * client-only apps. Off by default: the cookie is always written.
   */
  storageKey?: string
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  // The stored state (storageKey only); null on the server and in hydration.
  const stored = React.useSyncExternalStore(
    subscribeToStoredValues,
    () => (storageKey ? parseStoredOpen(readStoredValue(storageKey)) : null),
    nothingStoredOnServer,
  )

  // The sidebar's state, internal unless `open` is given.
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? stored ?? _open

  // The latest state for setOpen, so setOpen (and the shortcut) stay stable.
  const openRef = React.useRef(open)
  React.useLayoutEffect(() => {
    openRef.current = open
  })

  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(openRef.current) : value
      openRef.current = openState
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }
      if (storageKey) writeStoredValue(storageKey, String(openState))
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}; SameSite=Lax`
    },
    [setOpenProp, storageKey],
  )

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((value) => !value) : setOpen((value) => !value)
  }, [isMobile, setOpen, setOpenMobile])

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== SIDEBAR_KEYBOARD_SHORTCUT || !(event.metaKey || event.ctrlKey)) return
      if (event.defaultPrevented || event.repeat || event.altKey || event.shiftKey) return
      // Leave ⌘B to editors (Bold) and to the modal layer above the page.
      if (isEditableTarget(event.target) || isInsideOrBehindModal(event.target)) return
      event.preventDefault()
      toggleSidebar()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({ state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        style={
          {
            "--sidebar-width": SIDEBAR_WIDTH,
            "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={cn("group/sidebar-wrapper flex min-h-svh w-full bg-paper text-ink", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  title = "Sidebar",
  description = "Shows the navigation.",
  closeLabel = "Close",
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
  /** Screen reader title of the sheet on small screens. */
  title?: string
  /** Screen reader description of the sheet on small screens. */
  description?: string
  /** Accessible name of the sheet's close box. */
  closeLabel?: string
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn("flex h-full w-(--sidebar-width) flex-col border-r border-ink bg-paper text-ink", className)}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          closeLabel={closeLabel}
          className="w-(--sidebar-width) bg-paper p-0 text-ink"
          style={{ "--sidebar-width": SIDEBAR_WIDTH_MOBILE } as React.CSSProperties}
          side={side}
        >
          <SheetTitle className="sr-only">{title}</SheetTitle>
          <SheetDescription className="sr-only">{description}</SheetDescription>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="group peer hidden text-ink md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* Takes the sidebar's room in the layout. */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent",
          "group-data-[collapsible=offcanvas]:w-0",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+16px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        className={cn(
          "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) md:flex",
          "data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]",
          "data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+16px+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=left]:border-ink group-data-[side=right]:border-l group-data-[side=right]:border-ink",
          className,
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col bg-paper group-data-[variant=floating]:s7-frame"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

/** A 16×16 glyph: a window with its left pane split off. */
const PANEL_GLYPH = [
  "................",
  "################",
  "#oooo#ooooooooo#",
  "#o##o#ooooooooo#",
  "#oooo#ooooooooo#",
  "#o##o#ooooooooo#",
  "#oooo#ooooooooo#",
  "#o##o#ooooooooo#",
  "#oooo#ooooooooo#",
  "#oooo#ooooooooo#",
  "#oooo#ooooooooo#",
  "#oooo#ooooooooo#",
  "#oooo#ooooooooo#",
  "################",
  "................",
  "................",
]

function SidebarTrigger({
  className,
  onClick,
  label = "Toggle Sidebar",
  ...props
}: React.ComponentProps<typeof Button> & {
  /** Accessible name. */
  label?: string
}) {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-keyshortcuts="Meta+B Control+B"
      className={cn("rounded-none [&_svg]:text-ink active:[&_svg]:invert", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <Bitmap rows={PANEL_GLYPH} />
    </Button>
  )
}

function SidebarRail({
  className,
  label = "Toggle Sidebar",
  ...props
}: React.ComponentProps<"button"> & {
  /** Accessible name. */
  label?: string
}) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label={label}
      tabIndex={-1}
      onClick={toggleSidebar}
      title={label}
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 cursor-default border-0 bg-transparent p-0 sm:flex",
        "group-data-[side=left]:-right-4 group-data-[side=right]:left-0",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-px active:after:bg-ink",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className,
      )}
      {...props}
    />
  )
}

/** The page beside the sidebar: a <main>; pass asChild (e.g. a <div>) when the page already has one. */
function SidebarInset({ className, asChild = false, ...props }: React.ComponentProps<"main"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "main"
  return (
    <Comp
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full min-w-0 flex-1 flex-col bg-paper",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:s7-frame md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className,
      )}
      {...props}
    />
  )
}

function SidebarInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("w-full group-data-[collapsible=icon]:hidden", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-2 w-auto data-[orientation=horizontal]:w-auto", className)}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-1 overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className,
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "flex h-(--s7-row-height) shrink-0 items-center gap-1.5 px-2 font-text type-ui text-gray-dark",
        "group-data-[collapsible=icon]:hidden",
        "focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ink focus-visible:outline-dotted",
        "[&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn(
        "absolute top-2 right-2 flex size-(--s7-row-height) cursor-default items-center justify-center border-0 bg-transparent p-0 text-ink",
        "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "active:bg-highlight active:text-highlight-foreground",
        "focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ink focus-visible:outline-dotted",
        "group-data-[collapsible=icon]:hidden [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full font-text type-ui", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("m-0 flex w-full min-w-0 list-none flex-col gap-0 p-0", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

/* Bitmaps keep their ink and are inverted with a filter, so an icon's
 * white fill turns black with the row instead of vanishing. */
const rowInvertClass = [
  "[&_[data-slot=bitmap]]:text-ink",
  "data-[active=true]:bg-highlight data-[active=true]:text-highlight-foreground data-[active=true]:[&_[data-slot=bitmap]]:invert",
  "active:bg-highlight active:text-highlight-foreground active:[&_[data-slot=bitmap]]:invert",
  "forced-colors:data-[active=true]:bg-[Highlight] forced-colors:data-[active=true]:text-[HighlightText] forced-colors:data-[active=true]:forced-color-adjust-none",
].join(" ")

const sidebarMenuButtonVariants = cva(
  [
    "peer/menu-button relative flex w-full min-w-0 cursor-default items-center gap-1.5 overflow-hidden border-0 bg-paper px-2 text-left font-text type-ui text-ink no-underline select-none",
    "focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ink focus-visible:outline-dotted data-[active=true]:focus-visible:outline-paper",
    rowInvertClass,
    "disabled:pointer-events-none disabled:text-gray-mid aria-disabled:pointer-events-none aria-disabled:text-gray-mid",
    "group-has-data-[sidebar=menu-action]/menu-item:pr-8",
    "group-data-[collapsible=icon]:size-(--s7-target-size)! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:sr-only",
    "[&>span:last-child]:truncate [&>svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        outline: "border border-ink",
      },
      size: {
        default: "h-(--s7-row-height)",
        sm: "h-(--s7-row-height)",
        lg: "h-[calc(var(--s7-row-height)*2)] group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot.Root : "button"
  const { isMobile, state } = useSidebar()

  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      className={cn(sidebarMenuButtonVariants({ variant, size }), className)}
      {...props}
    />
  )

  if (!tooltip) return button

  const tooltipProps = typeof tooltip === "string" ? { children: tooltip } : tooltip

  return (
    <Tooltip>
      <TooltipTrigger {...{ asChild: true }}>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile} {...tooltipProps} />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  /** Show it only while the row has focus (there are no hover states). */
  showOnHover?: boolean
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      className={cn(
        "absolute top-0 right-1 flex size-(--s7-row-height) cursor-default items-center justify-center border-0 bg-transparent p-0 text-ink",
        "before:absolute before:top-1/2 before:left-1/2 before:size-(--s7-target-size) before:-translate-1/2 before:content-['']",
        "peer-data-[active=true]/menu-button:text-highlight-foreground active:bg-highlight active:text-highlight-foreground",
        "focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ink focus-visible:outline-dotted",
        "group-data-[collapsible=icon]:hidden [&>svg]:shrink-0",
        showOnHover && "group-focus-within/menu-item:visible aria-expanded:visible md:invisible",
        className,
      )}
      {...props}
    />
  )
}

function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute top-0 right-2 flex h-(--s7-row-height) items-center font-text type-ui text-ink tabular-nums select-none",
        "group-data-[collapsible=icon]:hidden peer-data-[active=true]/menu-button:text-highlight-foreground",
        className,
      )}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  const id = React.useId()
  // A stable width between 50% and 90% per skeleton.
  const width = `${50 + (Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 40)}%`

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      aria-hidden="true"
      className={cn("flex h-(--s7-row-height) items-center gap-1.5 px-2", className)}
      {...props}
    >
      {showIcon && <div className="size-4 shrink-0 s7-checker" data-sidebar="menu-skeleton-icon" />}
      <div
        className="h-2 max-w-(--skeleton-width) flex-1 s7-checker"
        data-sidebar="menu-skeleton-text"
        style={{ "--skeleton-width": width } as React.CSSProperties}
      />
    </div>
  )
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "m-0 ml-[15px] flex min-w-0 list-none flex-col gap-0 border-l border-ink p-0 pl-1.5 group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
  size?: "sm" | "md"
  isActive?: boolean
}) {
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      className={cn(
        "flex h-(--s7-row-height) min-w-0 cursor-default items-center gap-1.5 overflow-hidden px-2 font-text type-ui text-ink no-underline select-none",
        "focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ink focus-visible:outline-dotted data-[active=true]:focus-visible:outline-paper",
        rowInvertClass,
        "aria-disabled:pointer-events-none aria-disabled:text-gray-mid",
        "group-data-[collapsible=icon]:hidden [&>span:last-child]:truncate [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
