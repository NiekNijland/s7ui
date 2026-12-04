"use client"

import { Command as CommandPrimitive } from "cmdk"
import * as React from "react"

import { Bitmap, type BitmapProps } from "@/components/ui/bitmap"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Shortcut } from "@/components/ui/modifier-glyphs"
import { MenuCheckGlyph } from "@/components/ui/pixel-glyphs"
import { menuIndicatorClass, menuSeparatorClass } from "@/lib/menu-styles"
import { cn } from "@/lib/utils"

/*
 * Command menu (cmdk), drawn as a Find dialog on top of a menu: a framed
 * search field with a magnifier, then the results as menu items in the
 * chrome face. The selected item inverts (cmdk sets data-selected and
 * aria-selected; the latter maps to Highlight in forced colors), group
 * headings are gray text, separators the dotted menu line, and a string
 * passed to <CommandShortcut> ("⇧⌘P") is drawn with the modifier glyphs
 * and read out as words.
 *
 * <Command> has no frame of its own (it fills a popover or a dialog);
 * add `s7-frame` to show it on the page. <CommandItem data-checked>
 * shows the menu check mark, as a pop-up menu does for its choice.
 */

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "flex size-full flex-col overflow-hidden bg-paper font-chrome type-chrome text-ink select-none",
        className,
      )}
      {...props}
    />
  )
}

/**
 * A command palette in a dialog. As in shadcn v4, the children go straight
 * in: <CommandDialog><CommandInput /><CommandList>…</CommandList></CommandDialog>
 * (the dialog wraps them in a <Command>; pass `commandProps` to configure it,
 * e.g. `filter` or `loop`). Older code that nests its own <Command> keeps
 * working.
 */
function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  commandProps,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  /** Props for the <Command> that wraps the children. */
  commandProps?: React.ComponentProps<typeof Command>
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn("max-w-lg *:data-[slot=dialog-body]:gap-0 *:data-[slot=dialog-body]:p-0", className)}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Command label={title} {...commandProps}>
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

// An original magnifier, 11×11: a round lens and a thick handle.
const MAGNIFIER = [
  "..####.....",
  ".#....#....",
  "#......#...",
  "#......#...",
  "#......#...",
  "#......#...",
  ".#....#....",
  "..#####....",
  "......###..",
  ".......###.",
  "........##.",
]

function MagnifierGlyph(props: Omit<BitmapProps, "rows">) {
  return <Bitmap rows={MAGNIFIER} {...props} />
}

/**
 * cmdk only sets aria-activedescendant once the highlight moves by key or
 * pointer, so the item it highlights on open (or after typing) is never
 * announced. Mirror the highlighted item onto the input ourselves.
 */
function useActiveDescendant(wrapper: React.RefObject<HTMLDivElement | null>) {
  React.useEffect(() => {
    const root = wrapper.current?.closest("[cmdk-root]")
    const input = wrapper.current?.querySelector("input")
    if (!root || !input) return
    const sync = () => {
      const item = root.querySelector('[cmdk-item][aria-selected="true"]')
      if (item?.id) input.setAttribute("aria-activedescendant", item.id)
      else input.removeAttribute("aria-activedescendant")
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, { subtree: true, childList: true, attributeFilter: ["aria-selected"] })
    return () => observer.disconnect()
  }, [wrapper])
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  const wrapper = React.useRef<HTMLDivElement>(null)
  useActiveDescendant(wrapper)
  return (
    <div ref={wrapper} data-slot="command-input-wrapper" className="shrink-0 p-2">
      <div
        className={cn(
          "flex h-(--s7-control-height) items-center gap-1.5 border border-ink bg-paper pl-1.5 text-ink",
          "has-[input:focus-visible]:shadow-[inset_0_0_0_1px_var(--s7-black,#000)]",
          "has-[input:disabled]:border-gray-mid has-[input:disabled]:text-gray-mid",
        )}
      >
        <MagnifierGlyph />
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "h-full w-full min-w-0 bg-transparent pr-2 font-text type-ui text-ink caret-ink select-text focus-visible:outline-hidden",
            "placeholder:text-[#767676] disabled:pointer-events-none disabled:text-gray-mid",
            className,
          )}
          {...props}
        />
      </div>
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto border-t border-ink focus-visible:outline-hidden",
        "[scrollbar-width:thin] [scrollbar-color:var(--s7-black,#000)_var(--s7-white,#fff)]",
        className,
      )}
      {...props}
    />
  )
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("px-4 py-6 text-center font-text type-ui text-gray-dark", className)}
      {...props}
    />
  )
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden py-0.5 text-ink",
        "**:[[cmdk-group-heading]]:flex **:[[cmdk-group-heading]]:h-(--s7-menu-item-height) **:[[cmdk-group-heading]]:items-center **:[[cmdk-group-heading]]:pr-3 **:[[cmdk-group-heading]]:pl-4",
        "**:[[cmdk-group-heading]]:font-text **:[[cmdk-group-heading]]:type-ui **:[[cmdk-group-heading]]:text-gray-dark",
        className,
      )}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      // cmdk renders role="separator", which a listbox may not contain: keep the line visual only.
      aria-hidden="true"
      className={cn(menuSeparatorClass, className)}
      {...props}
    />
  )
}

function CommandItem({ className, children, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item relative flex h-(--s7-menu-item-height) w-full cursor-default items-center gap-2 pr-3 pl-4 whitespace-nowrap select-none focus-visible:outline-hidden",
        "data-[selected=true]:bg-highlight data-[selected=true]:text-highlight-foreground",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:text-gray-mid",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      <span
        data-slot="command-item-indicator"
        className={cn(menuIndicatorClass, "hidden group-data-[checked=true]/command-item:flex")}
      >
        <MenuCheckGlyph />
      </span>
      {children}
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ml-auto inline-flex items-center pl-6 font-chrome type-chrome", className)}
      {...props}
    >
      {typeof children === "string" ? <Shortcut keys={children} /> : children}
    </span>
  )
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
