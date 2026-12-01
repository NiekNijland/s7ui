import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Card: a white panel with a 1px black frame and a 1px hard shadow, like
 * a document window without its scroll bars. shadcn/ui's API and slots.
 *
 *   <Card>
 *     <CardHeader>
 *       <CardTitle>Startup Disk</CardTitle>
 *       <CardDescription>Choose the disk to start up from.</CardDescription>
 *       <CardAction>…</CardAction>
 *     </CardHeader>
 *     <CardContent>…</CardContent>
 *     <CardFooter>…</CardFooter>
 *   </Card>
 *
 * `variant="window"` turns the CardTitle into a striped title bar across
 * the top of the card (the title stays an ordinary heading-like element).
 * `size="sm"` tightens the spacing. Add `border-b` to CardHeader or
 * `border-t` to CardFooter for a dividing line; the padding follows.
 */

type CardProps = React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  /** "window" draws the title as a striped title bar. */
  variant?: "default" | "window"
}

function Card({ className, size = "default", variant = "default", ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) s7-frame py-(--card-spacing) font-text type-ui text-ink",
        "[--card-spacing:16px] data-[size=sm]:[--card-spacing:12px]",
        "has-[>[data-slot=card-footer].border-t]:pb-0",
        "data-[variant=window]:pt-0",
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1 px-(--card-spacing)",
        "has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        "[.border-b]:border-ink [.border-b]:pb-(--card-spacing)",
        "group-data-[variant=window]/card:grid-rows-[auto_auto_auto] group-data-[variant=window]/card:gap-y-2",
        className,
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-chrome type-chrome",
        // Window variant: a title bar that follows the colour appearance
        // (s7-titlebar face and bevel, s7-titlebar-stripes), stripes left and
        // right of the title, 11px tall, 3px from the top, in an 18px bar
        // with a bottom line.
        "group-data-[variant=window]/card:col-span-full group-data-[variant=window]/card:row-start-1",
        "group-data-[variant=window]/card:-mx-(--card-spacing) group-data-[variant=window]/card:flex group-data-[variant=window]/card:h-[calc(var(--s7-titlebar-height)+1px)]",
        "group-data-[variant=window]/card:items-start group-data-[variant=window]/card:gap-1.5 group-data-[variant=window]/card:border-b group-data-[variant=window]/card:s7-titlebar",
        "group-data-[variant=window]/card:border-ink group-data-[variant=window]/card:px-(--s7-titlebar-inset) group-data-[variant=window]/card:pt-px",
        "group-data-[variant=window]/card:justify-center group-data-[variant=window]/card:text-center group-data-[variant=window]/card:whitespace-nowrap",
        "group-data-[variant=window]/card:before:mt-[2px] group-data-[variant=window]/card:before:h-[11px] group-data-[variant=window]/card:before:min-w-2 group-data-[variant=window]/card:before:flex-1 group-data-[variant=window]/card:before:s7-titlebar-stripes group-data-[variant=window]/card:before:content-['']",
        "group-data-[variant=window]/card:after:mt-[2px] group-data-[variant=window]/card:after:h-[11px] group-data-[variant=window]/card:after:min-w-2 group-data-[variant=window]/card:after:flex-1 group-data-[variant=window]/card:after:s7-titlebar-stripes group-data-[variant=window]/card:after:content-['']",
        className,
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("font-text type-ui text-gray-dark", className)} {...props} />
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        "group-data-[variant=window]/card:row-start-2",
        className,
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-(--card-spacing)", className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2 px-(--card-spacing)",
        "[.border-t]:border-ink [.border-t]:py-(--card-spacing)",
        className,
      )}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent, type CardProps }
