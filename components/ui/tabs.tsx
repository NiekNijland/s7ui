"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Slot, Tabs as TabsPrimitive } from "radix-ui"
import * as React from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * Folder tabs, as a 1991 control panel might have drawn them: each tab is
 * a 1px frame with rounded top corners and its label in the chrome face.
 * The active tab stands 2px taller and is joined to the framed panel
 * below (its bottom line is white, so the panel's top line opens under
 * it). An inactive tab inverts while pressed; there are no hover states.
 *
 * `orientation="vertical"` puts the tabs down the left side of the panel,
 * rounded on the left. `variant="line"` is the quiet form: labels with a
 * 2px underline under the active one and an unframed panel.
 *
 * Radix gives the WAI-ARIA tabs pattern: arrow keys move between tabs,
 * the active tab has aria-selected (mapped to Highlight in forced colors).
 */

function Tabs({ className, orientation = "horizontal", ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("group/tabs flex data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative z-10 inline-flex w-fit text-ink data-[orientation=vertical]:flex-col",
  {
    variants: {
      variant: {
        /* Folder tabs: overlap the panel's top (or left) line by 1px. */
        default: [
          "gap-[2px]",
          // Too many tabs for the panel (a narrow screen): they wrap into rows instead of overflowing.
          "data-[orientation=horizontal]:-mb-px data-[orientation=horizontal]:max-w-full data-[orientation=horizontal]:flex-wrap data-[orientation=horizontal]:items-end data-[orientation=horizontal]:px-2",
          "data-[orientation=vertical]:-mr-px data-[orientation=vertical]:items-stretch data-[orientation=vertical]:py-2 data-[orientation=vertical]:pl-[2px]",
        ],
        line: "gap-4 data-[orientation=horizontal]:items-end data-[orientation=vertical]:items-start data-[orientation=vertical]:gap-1",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

function TabsList({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, children, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex shrink-0 cursor-default items-center gap-1.5 bg-paper font-chrome type-chrome whitespace-nowrap text-ink select-none",
        "focus-visible:outline-hidden disabled:pointer-events-none disabled:text-gray-mid",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        /* A hit area of at least --s7-target-size. */
        "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-(--s7-target-size) before:min-w-(--s7-target-size) before:-translate-1/2 before:content-['']",

        /* Folder tabs. */
        "group-data-[variant=default]/tabs-list:border group-data-[variant=default]/tabs-list:border-ink group-data-[variant=default]/tabs-list:px-3",
        "group-data-[variant=default]/tabs-list:focus-visible:shadow-[inset_0_0_0_1px_var(--s7-black,#000)]",
        "group-data-[variant=default]/tabs-list:data-[state=inactive]:active:bg-ink group-data-[variant=default]/tabs-list:data-[state=inactive]:active:text-paper",
        "group-data-[variant=default]/tabs-list:data-[state=active]:z-10",
        // Horizontal: rounded top, 2px taller when active, white bottom line joins the panel.
        "data-[orientation=horizontal]:group-data-[variant=default]/tabs-list:h-(--s7-control-height) data-[orientation=horizontal]:group-data-[variant=default]/tabs-list:rounded-t-[5px]",
        "data-[orientation=horizontal]:group-data-[variant=default]/tabs-list:data-[state=active]:h-[calc(var(--s7-control-height)+2px)] data-[orientation=horizontal]:group-data-[variant=default]/tabs-list:data-[state=active]:border-b-paper",
        // Vertical: rounded left, 2px wider when active, white right line joins the panel.
        "data-[orientation=vertical]:group-data-[variant=default]/tabs-list:ml-[2px] data-[orientation=vertical]:group-data-[variant=default]/tabs-list:min-h-(--s7-control-height) data-[orientation=vertical]:group-data-[variant=default]/tabs-list:justify-start data-[orientation=vertical]:group-data-[variant=default]/tabs-list:rounded-l-[5px]",
        "data-[orientation=vertical]:group-data-[variant=default]/tabs-list:data-[state=active]:ml-0 data-[orientation=vertical]:group-data-[variant=default]/tabs-list:data-[state=active]:border-r-paper",

        /* Line tabs: an underline marks the active one. */
        "group-data-[variant=line]/tabs-list:h-(--s7-control-height) group-data-[variant=line]/tabs-list:px-0.5",
        "group-data-[variant=line]/tabs-list:active:bg-ink group-data-[variant=line]/tabs-list:active:text-paper",
        "group-data-[variant=line]/tabs-list:focus-visible:outline-1 group-data-[variant=line]/tabs-list:focus-visible:outline-offset-1 group-data-[variant=line]/tabs-list:focus-visible:outline-ink group-data-[variant=line]/tabs-list:focus-visible:outline-dotted",
        "after:absolute after:hidden after:bg-ink group-data-[variant=line]/tabs-list:data-[state=active]:after:block",
        "data-[orientation=horizontal]:after:inset-x-0 data-[orientation=horizontal]:after:bottom-0 data-[orientation=horizontal]:after:h-[2px]",
        "data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:-left-2 data-[orientation=vertical]:after:w-[2px]",
        "forced-colors:after:bg-[CanvasText]",
        className,
      )}
      {...props}
    >
      {props.asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      <PixelSnap />
    </TabsPrimitive.Trigger>
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 font-text type-ui text-ink",
        /* Panel under folder tabs: 1px frame and 1px shadow. */
        "[[data-slot=tabs-list][data-variant=default]~&]:s7-frame [[data-slot=tabs-list][data-variant=default]~&]:p-4",
        "[[data-slot=tabs-list][data-variant=line]~&]:pt-3 data-[orientation=vertical]:[[data-slot=tabs-list][data-variant=line]~&]:pt-0 data-[orientation=vertical]:[[data-slot=tabs-list][data-variant=line]~&]:pl-4",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink focus-visible:outline-solid",
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants }
