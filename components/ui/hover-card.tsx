"use client"

import { HoverCard as HoverCardPrimitive } from "radix-ui"
import * as React from "react"

import { BALLOON_TAIL, BalloonTail, tailShadowBySide } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/*
 * A hover card drawn as a Balloon Help balloon: white, rounded corners,
 * 1px frame, 1px shadow and a pixel tail pointing at the trigger. Bigger
 * than a tooltip balloon, so it can hold a small preview (an icon, a name,
 * a few lines of text).
 *
 * Radix opens it after a short delay on hover or keyboard focus and keeps
 * it open while the pointer is over it. As with any hover card, put
 * nothing in it that is only reachable from here.
 */

function HoverCard(props: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root data-slot="hover-card" {...props} />
}

function HoverCardTrigger(props: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
}

function HoverCardContent({
  className,
  align = "center",
  sideOffset = BALLOON_TAIL.height,
  arrowPadding = 12,
  children,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        arrowPadding={arrowPadding}
        className={cn(
          "relative z-50 w-64 rounded-[10px] border border-ink bg-paper px-3 py-2.5 font-text type-ui text-ink shadow-s7 focus-visible:outline-hidden",
          "origin-(--radix-hover-card-content-transform-origin)",
          tailShadowBySide,
          className,
        )}
        {...props}
      >
        {children}
        <HoverCardPrimitive.Arrow {...{ asChild: true }} width={BALLOON_TAIL.width} height={BALLOON_TAIL.height}>
          <BalloonTail />
        </HoverCardPrimitive.Arrow>
      </HoverCardPrimitive.Content>
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
