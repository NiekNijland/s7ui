"use client"

import { AlertDialog as AlertDialogPrimitive } from "radix-ui"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { rememberOpener, returnToOpener } from "@/lib/keyboard"
import { cn } from "@/lib/utils"

/*
 * A System 7 alert: the modal frame (1px black, 1px white, 2px black, no
 * shadow), a 32×32 icon top-left, the message beside it in the chrome
 * face (alerts used the system font) and the buttons bottom-right, the
 * default one with its thick ring. It sits a third of the way down the
 * screen and does not dim what is behind it.
 *
 *   <AlertDialogContent>
 *     <AlertDialogMedia><CautionIcon /></AlertDialogMedia>
 *     <AlertDialogHeader>
 *       <AlertDialogTitle>Empty the Trash?</AlertDialogTitle>
 *       <AlertDialogDescription>It holds 3 items.</AlertDialogDescription>
 *     </AlertDialogHeader>
 *     <AlertDialogFooter>
 *       <AlertDialogCancel>Cancel</AlertDialogCancel>
 *       <AlertDialogAction>OK</AlertDialogAction>
 *     </AlertDialogFooter>
 *   </AlertDialogContent>
 */

function AlertDialog(props: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger(props: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogPortal(props: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogOverlay({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn("fixed inset-0 z-50 bg-transparent", className)}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  children,
  size = "default",
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & { size?: "default" | "sm" }) {
  const opener = React.useRef<HTMLElement | null>(null)
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        data-size={size}
        className={cn(
          "group/alert-dialog-content fixed top-[round(down,33.333dvh,1px)] left-[round(down,50%,1px)] z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] translate-x-[round(down,-50%,1px)] translate-y-[round(down,-33.333%,1px)] flex-col s7-modal-frame text-ink focus-visible:outline-hidden",
          "data-[size=default]:max-w-md data-[size=sm]:max-w-xs",
          className,
        )}
        onOpenAutoFocus={(event) => {
          rememberOpener(opener)
          onOpenAutoFocus?.(event)
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event)
          returnToOpener(opener, event)
        }}
        {...props}
      >
        <div className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)] content-start gap-y-4 overflow-y-auto border-2 border-ink p-4">
          {children}
        </div>
      </AlertDialogPrimitive.Content>
    </AlertDialogPortal>
  )
}

/** The 32×32 alert icon, top-left. */
function AlertDialogMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn("col-start-1 row-start-1 mr-4 flex size-8 items-center justify-center self-start", className)}
      {...props}
    />
  )
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("col-start-2 row-start-1 flex min-h-8 flex-col justify-center gap-2 self-start", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn("col-span-2 flex flex-wrap items-center justify-end gap-4 pt-1", className)}
      {...props}
    />
  )
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("font-chrome type-chrome", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("font-chrome type-chrome text-ink", className)}
      {...props}
    />
  )
}

/** The default button (thick ring), usually the rightmost. */
function AlertDialogAction({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return props.asChild ? (
    // The user's element is the only child, so Button's slot can merge onto it.
    <AlertDialogPrimitive.Action data-slot="alert-dialog-action" {...props}>
      <Button variant={variant} size={size} className={className} {...{ asChild: true }}>
        {props.children}
      </Button>
    </AlertDialogPrimitive.Action>
  ) : (
    <Button variant={variant} size={size} {...{ asChild: true }}>
      <AlertDialogPrimitive.Action data-slot="alert-dialog-action" className={className} {...props} />
    </Button>
  )
}

function AlertDialogCancel({
  className,
  variant = "secondary",
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return props.asChild ? (
    // The user's element is the only child, so Button's slot can merge onto it.
    <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" {...props}>
      <Button variant={variant} size={size} className={className} {...{ asChild: true }}>
        {props.children}
      </Button>
    </AlertDialogPrimitive.Cancel>
  ) : (
    <Button variant={variant} size={size} {...{ asChild: true }}>
      <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" className={className} {...props} />
    </Button>
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
