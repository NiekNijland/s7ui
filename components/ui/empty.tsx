import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { PixelSnap } from "@/components/ui/pixel-snap"
import { cn } from "@/lib/utils"

/*
 * Empty state, with shadcn/ui's API and slots: Empty, EmptyHeader,
 * EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent.
 *
 *   <Empty>
 *     <EmptyHeader>
 *       <EmptyMedia variant="icon"><FolderIcon /></EmptyMedia>
 *       <EmptyTitle>This folder is empty</EmptyTitle>
 *       <EmptyDescription>Drag items here to add them.</EmptyDescription>
 *     </EmptyHeader>
 *     <EmptyContent><Button>New Folder</Button></EmptyContent>
 *   </Empty>
 *
 * `EmptyMedia variant="icon"` puts a 32px icon in a dotted frame, like
 * the outline the Finder draws while an icon is dragged. Add `border` to
 * Empty for a dotted outline around the whole area.
 */

function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-4 border-dotted border-ink p-6 text-center text-balance text-ink md:p-12",
        className,
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-1 text-center", className)}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-12 border border-dotted border-ink bg-paper text-ink",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function EmptyTitle({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="empty-title" className={cn("px-px font-chrome type-chrome", className)} {...props}>
      {children}
      <PixelSnap />
    </div>
  )
}

function EmptyDescription({ className, children, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "px-px font-text type-ui text-gray-dark [&>a]:text-ink [&>a]:underline [&>a]:underline-offset-2",
        className,
      )}
      {...props}
    >
      {children}
      <PixelSnap />
    </div>
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-3 font-text type-ui text-balance",
        className,
      )}
      {...props}
    />
  )
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia, emptyMediaVariants }
