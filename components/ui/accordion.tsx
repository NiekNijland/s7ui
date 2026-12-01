"use client"

import { Accordion as AccordionPrimitive } from "radix-ui"
import * as React from "react"

import { DisclosureTriangle } from "@/components/ui/disclosure"
import { prefersReducedMotion } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

/*
 * Accordion on Radix Accordion, with shadcn/ui's API and slots. Each
 * trigger carries the hollow disclosure triangle of a Finder list view:
 * ▸ closed, ▾ open, with the in-between frame for a moment after a click
 * (skipped under prefers-reduced-motion). The triangle fills while pressed.
 *
 *   <Accordion type="single" collapsible>
 *     <AccordionItem value="memory">
 *       <AccordionTrigger>Memory</AccordionTrigger>
 *       <AccordionContent>…</AccordionContent>
 *     </AccordionItem>
 *   </Accordion>
 *
 * Content appears at once (`reveal="instant"`, the default) or unrolls in
 * four hard steps (`reveal="stepped"`); never animated under reduced motion.
 */

const TURN_MS = 90

const STEPPED_CSS =
  "@keyframes s7-accordion-down{from{height:0}to{height:var(--radix-accordion-content-height)}}" +
  "@keyframes s7-accordion-up{from{height:var(--radix-accordion-content-height)}to{height:0}}"

type AccordionProps = React.ComponentProps<typeof AccordionPrimitive.Root> & {
  /** How content appears: at once, or in four hard steps. */
  reveal?: "instant" | "stepped"
}

function Accordion({ className, reveal = "instant", children, ...props }: AccordionProps) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-reveal={reveal}
      className={cn("group/accordion flex w-full flex-col", className)}
      {...props}
    >
      {reveal === "stepped" && (
        <style href="s7ui-accordion-stepped" precedence="default">
          {STEPPED_CSS}
        </style>
      )}
      {children}
    </AccordionPrimitive.Root>
  )
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b border-ink last:border-b-0", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  onClick,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  const [turning, setTurning] = React.useState(false)
  const timer = React.useRef<number | null>(null)

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented || prefersReducedMotion()) return
          if (timer.current !== null) window.clearTimeout(timer.current)
          setTurning(true)
          timer.current = window.setTimeout(() => {
            timer.current = null
            setTurning(false)
          }, TURN_MS)
        }}
        className={cn(
          "group/accordion-trigger relative flex min-h-(--s7-row-height) flex-1 cursor-default items-start gap-1 border-0 bg-transparent py-1 pr-1 text-left font-chrome type-chrome text-ink select-none",
          "before:absolute before:inset-x-0 before:top-1/2 before:min-h-(--s7-target-size) before:-translate-y-1/2 before:content-['']",
          "active:[--s7-disclosure-fill:currentColor]",
          "focus-visible:outline-offset-0",
          "disabled:pointer-events-none disabled:text-gray-mid",
          className,
        )}
        {...props}
      >
        <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
          {turning ? (
            <DisclosureTriangle open turning />
          ) : (
            <>
              <DisclosureTriangle open={false} className="group-data-[state=open]/accordion-trigger:hidden" />
              <DisclosureTriangle open className="hidden group-data-[state=open]/accordion-trigger:block" />
            </>
          )}
        </span>
        {children}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className={cn(
        "overflow-hidden font-text type-ui text-ink",
        "group-data-[reveal=stepped]/accordion:data-[state=open]:animate-[s7-accordion-down_160ms_steps(4,end)]",
        "group-data-[reveal=stepped]/accordion:data-[state=closed]:animate-[s7-accordion-up_160ms_steps(4,end)]",
        "motion-reduce:animate-none!",
      )}
      {...props}
    >
      <div className={cn("pb-3 pl-5", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent, type AccordionProps }
