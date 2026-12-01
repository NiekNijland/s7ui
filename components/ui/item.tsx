"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import * as React from "react"

import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

/*
 * Item: a list row with media, a title and description, and actions, with
 * shadcn/ui's API and slots (Item, ItemMedia, ItemContent, ItemTitle,
 * ItemDescription, ItemActions, ItemHeader, ItemFooter, ItemGroup,
 * ItemSeparator).
 *
 *   <ItemGroup>
 *     <Item>
 *       <ItemMedia variant="icon"><DocumentIcon /></ItemMedia>
 *       <ItemContent>
 *         <ItemTitle>Read Me</ItemTitle>
 *         <ItemDescription>Text document, 4K</ItemDescription>
 *       </ItemContent>
 *       <ItemActions><Button size="sm">Open</Button></ItemActions>
 *     </Item>
 *   </ItemGroup>
 *
 * `outline` frames the row with a 1px shadow, `muted` with a gray dotted
 * line. As a link or button (`asChild`) the row inverts while pressed and
 * when selected (aria-selected, aria-current, data-selected="true");
 * there is no hover state.
 */

/** Inside an ItemGroup (role="list"), a plain Item is its list item. */
const ItemGroupContext = React.createContext(false)

function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <ItemGroupContext.Provider value={true}>
      <div
        role="list"
        data-slot="item-group"
        className={cn("group/item-group flex w-full flex-col gap-2 has-data-[size=xs]:gap-0", className)}
        {...props}
      />
    </ItemGroupContext.Provider>
  )
}

function ItemSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      variant="dotted"
      className={cn("my-0", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  [
    "group/item flex w-full flex-wrap items-center border font-text type-ui text-ink",
    "focus-visible:outline-offset-0",
    "[a&]:cursor-default [button&]:cursor-default [button&]:text-left",
    /* Pressed or selected: inverted, like a selected row. */
    "[a&]:active:bg-ink [a&]:active:text-paper [button&]:active:bg-ink [button&]:active:text-paper",
    "aria-selected:bg-ink aria-selected:text-paper data-[selected=true]:bg-ink data-[selected=true]:text-paper",
    "aria-[current]:not-aria-[current=false]:bg-ink aria-[current]:not-aria-[current=false]:text-paper",
    /* Forced colours keep the selection visible (aria-selected is mapped globally). */
    "forced-colors:data-[selected=true]:bg-[Highlight] forced-colors:data-[selected=true]:text-[HighlightText] forced-colors:data-[selected=true]:forced-color-adjust-none",
    "forced-colors:aria-[current]:not-aria-[current=false]:bg-[Highlight] forced-colors:aria-[current]:not-aria-[current=false]:text-[HighlightText] forced-colors:aria-[current]:not-aria-[current=false]:forced-color-adjust-none",
  ],
  {
    variants: {
      variant: {
        default: "border-transparent bg-transparent",
        outline: "border-ink bg-paper shadow-s7",
        muted: "border-dotted border-gray-dark bg-paper",
      },
      size: {
        default: "gap-3 px-3 py-2.5",
        sm: "gap-2 px-2 py-1.5",
        xs: "min-h-(--s7-row-height) gap-1.5 px-1 py-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

function Item({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"
  // A link or button row (asChild) keeps its own role: wrap it in <div role="listitem"> inside a group.
  const inGroup = React.useContext(ItemGroupContext)
  return (
    <Comp
      role={inGroup && !asChild ? "listitem" : undefined}
      data-slot="item"
      data-variant={variant}
      data-size={size}
      className={cn(itemVariants({ variant, size, className }))}
      {...props}
    />
  )
}

const itemMediaVariants = cva(
  [
    "flex shrink-0 items-center justify-center gap-2 [&_svg]:pointer-events-none",
    "group-has-data-[slot=item-description]/item:self-start",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        /* A 16px or 32px bitmap icon, as in a Finder list or icon view. */
        /* Inverted rows show the icon inverted too (white outline, dark fill). */
        icon: "text-ink group-aria-selected/item:invert group-aria-[current]/item:invert group-data-[selected=true]/item:invert in-[a:active]:invert in-[button:active]:invert",
        image:
          "size-10 overflow-hidden border border-ink bg-paper group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-4 [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-0.5 group-data-[size=xs]/item:flex-row group-data-[size=xs]/item:items-baseline group-data-[size=xs]/item:gap-2 [&+[data-slot=item-content]]:flex-none",
        className,
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("line-clamp-1 flex w-fit items-center gap-2 font-chrome type-chrome", className)}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 font-text type-ui text-gray-dark [&>a]:underline [&>a]:underline-offset-2",
        "group-active/item:text-inherit group-aria-selected/item:text-inherit group-aria-[current]/item:text-inherit group-data-[selected=true]/item:text-inherit",
        className,
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-actions" className={cn("flex items-center gap-2", className)} {...props} />
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
  itemVariants,
}
