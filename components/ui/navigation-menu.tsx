"use client"

import { cva } from "class-variance-authority"
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui"
import * as React from "react"

import { Bitmap } from "@/components/ui/bitmap"
import { MenuCheckGlyph } from "@/components/ui/pixel-glyphs"
import { cn } from "@/lib/utils"

/*
 * Site navigation drawn as a menu bar: a white bar with a 1px bottom
 * line, titles in the chrome face that invert while their panel is open,
 * and panels framed like menus (1px frame, 1px shadow) that drop straight
 * under their title. Links inside invert while focused or pressed; the
 * current page (`active` on NavigationMenuLink) carries a check mark.
 * No hover states, no fades: panels appear at once.
 *
 * Radix gives the disclosure navigation pattern: Tab and the arrow keys
 * move between titles, Enter/Space/Down open a panel, Esc closes it.
 * Router links: <NavigationMenuLink asChild><Link …/></NavigationMenuLink>.
 */

function NavigationMenu({
  className,
  children,
  viewport = true,
  onValueChange,
  style,
  ref,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Root> & {
  viewport?: boolean
}) {
  const rootRef = React.useRef<React.ComponentRef<typeof NavigationMenuPrimitive.Root>>(null)
  const setRef = React.useCallback(
    (node: React.ComponentRef<typeof NavigationMenuPrimitive.Root> | null) => {
      rootRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  const [value, setValue] = React.useState(props.value ?? props.defaultValue ?? "")
  const [left, setLeft] = React.useState(0)
  const openValue = props.value ?? value

  // The shared viewport drops under the open title, as a menu would; it
  // follows the title when the bar reflows (resize, fonts) while open.
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!viewport || !root || !openValue) return
    const measure = () => {
      const trigger = root.querySelector<HTMLElement>("[data-slot=navigation-menu-trigger][data-state=open]")
      if (!trigger) return
      setLeft(Math.round(trigger.getBoundingClientRect().left - root.getBoundingClientRect().left))
    }
    measure()
    window.addEventListener("resize", measure)
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
    observer?.observe(root)
    return () => {
      window.removeEventListener("resize", measure)
      observer?.disconnect()
    }
  }, [openValue, viewport])

  return (
    <NavigationMenuPrimitive.Root
      ref={setRef}
      data-slot="navigation-menu"
      data-viewport={viewport}
      onValueChange={(next) => {
        setValue(next)
        onValueChange?.(next)
      }}
      className={cn("group/navigation-menu relative flex max-w-max flex-1 items-stretch text-ink", className)}
      style={{ "--s7-navigation-menu-left": `${left}px`, ...style } as React.CSSProperties}
      {...props}
    >
      {children}
      {viewport && <NavigationMenuViewport />}
    </NavigationMenuPrimitive.Root>
  )
}

function NavigationMenuList({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn(
        "group m-0 flex h-(--s7-menubar-height) flex-1 list-none items-stretch gap-0 border-b border-ink bg-paper p-0 px-2 font-chrome type-chrome",
        className,
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={cn("relative flex", className)}
      {...props}
    />
  )
}

/** A menu title: also use it on a NavigationMenuLink that sits directly in the bar. */
const navigationMenuTriggerStyle = cva(
  [
    "group/navigation-menu-trigger inline-flex h-full w-max shrink-0 cursor-default items-center justify-center gap-1.5 px-2.5 whitespace-nowrap select-none",
    "bg-paper font-chrome type-chrome text-ink no-underline pointer-coarse:px-3",
    "active:bg-highlight active:text-highlight-foreground data-[state=open]:bg-highlight data-[state=open]:text-highlight-foreground",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink focus-visible:outline-solid data-[state=open]:focus-visible:outline-paper",
    "disabled:pointer-events-none disabled:text-gray-mid",
  ].join(" "),
)

/** A 7×4 triangle under the title's baseline, pointing down. */
const DOWN_TRIANGLE = ["#######", ".#####.", "..###..", "...#..."]

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}
      <Bitmap rows={DOWN_TRIANGLE} aria-hidden="true" />
    </NavigationMenuPrimitive.Trigger>
  )
}

function NavigationMenuContent({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "absolute top-0 left-0 w-max font-chrome type-chrome text-ink",
        // Without the shared viewport, each panel is its own menu frame.
        "group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:z-50 group-data-[viewport=false]/navigation-menu:s7-frame",
        className,
      )}
      {...props}
    />
  )
}

function NavigationMenuViewport({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
  return (
    <div className="absolute top-full left-(--s7-navigation-menu-left) isolate z-50 flex">
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(
          "relative box-content h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) overflow-hidden s7-frame",
          className,
        )}
        {...props}
      />
    </div>
  )
}

function NavigationMenuLink({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "group/navigation-menu-link relative flex min-h-(--s7-menu-item-height) cursor-default flex-col justify-center gap-0.5 pr-4 pl-5 text-ink no-underline select-none focus-visible:outline-hidden has-[[data-slot=navigation-menu-link-description]]:py-0.5",
        "focus-visible:bg-highlight focus-visible:text-highlight-foreground active:bg-highlight active:text-highlight-foreground",
        "focus-visible:[&_*]:text-highlight-foreground active:[&_*]:text-highlight-foreground",
        "forced-colors:focus-visible:bg-[Highlight] forced-colors:focus-visible:text-[HighlightText] forced-colors:focus-visible:forced-color-adjust-none",
        "[&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {/* Wrapped so a router link passed with asChild still gets the mark. */}
      {props.asChild ? (
        children
      ) : (
        <>
          {props.active && (
            <span className="pointer-events-none absolute top-1/2 left-1.5 flex -translate-y-1/2" aria-hidden="true">
              <MenuCheckGlyph />
            </span>
          )}
          {children}
        </>
      )}
    </NavigationMenuPrimitive.Link>
  )
}

/** A 7×4 white triangle with a black edge, pointing up at the open title. */
const UP_TRIANGLE = ["...#...", "..#o#..", ".#ooo#.", "#ooooo#"]

function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Indicator>) {
  return (
    <NavigationMenuPrimitive.Indicator
      data-slot="navigation-menu-indicator"
      className={cn("top-full z-1 flex h-1.5 items-end justify-center overflow-hidden", className)}
      {...props}
    >
      <Bitmap rows={UP_TRIANGLE} className="relative top-px" />
    </NavigationMenuPrimitive.Indicator>
  )
}

/** Secondary text under a link's title, in the text face. */
function NavigationMenuLinkDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="navigation-menu-link-description"
      className={cn(
        "block max-w-64 font-text type-ui whitespace-normal text-gray-dark",
        "group-focus-visible/navigation-menu-link:text-highlight-foreground group-active/navigation-menu-link:text-highlight-foreground",
        className,
      )}
      {...props}
    />
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkDescription,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuViewport,
}
