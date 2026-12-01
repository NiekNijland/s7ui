"use client"

import * as React from "react"
import { flushSync } from "react-dom"

import { Bitmap } from "@/components/ui/bitmap"
import { Button } from "@/components/ui/button"
import {
  CardStackContext,
  useCardStack,
  useCardStackContext,
  type CardInfo,
  type CardNavigateDetail,
  type CardStackContextValue,
  type CardStackLabels,
  type CardTarget,
} from "@/hooks/use-card-stack"
import {
  CARD_STACK_CSS,
  EFFECT_ATTRIBUTE,
  TRANSITION_NAME,
  playedEffect,
  type CardEffect,
} from "@/lib/card-transitions"
import { isEditableTarget, isInsideOrBehindModal } from "@/lib/keyboard"
import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/hooks/use-media-query"

/*
 * A stack of cards, in the spirit of the card-and-background stacks of
 * the late '80s: one card shows at a time inside a shared background, and
 * moving between cards plays a visual effect. Good for case studies and
 * portfolios.
 *
 *   <CardStack effect="dissolve" syncHash>
 *     <CardBackground title="Case studies" />
 *     <StackCard id="intro" title="Introduction">…</StackCard>
 *     <StackCard id="process" title="Process">…</StackCard>
 *     <CardNavPalette />
 *   </CardStack>
 *
 * - <StackCard>s must be direct children of <CardStack> (fragments and arrays
 *   are fine): the stack reads their ids and titles to know the order, so
 *   the first render (and the server render) is already correct.
 * - Every card stays in the DOM (hidden when not current), so the content
 *   is indexable and works without JavaScript for the first card.
 * - Effects use the View Transitions API: the old and new card are
 *   snapshotted and the new one is revealed with stepped clip-paths or a
 *   Bayer-dither mask. Without support, under prefers-reduced-motion or
 *   when the tab is hidden, the card swaps instantly.
 * - Keys (focus inside the stack, or the whole page with
 *   keyboard="document"): ←/→, Home/End, ⌘←/⌘→ (Ctrl on other systems).
 * - Each card is role="group" with aria-roledescription="card" and an
 *   aria-label like "3 of 12: Title". Arrow keys move focus to the new
 *   card's heading; buttons that stay on screen (the palette) keep focus.
 *   A polite live region announces every change.
 */

type ViewTransitionLike = { finished: Promise<void>; ready?: Promise<void>; updateCallbackDone?: Promise<void> }
type DocumentWithViewTransition = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionLike
}

function cardKeyTarget(event: KeyboardEvent | React.KeyboardEvent): CardTarget | null {
  if (event.defaultPrevented || event.altKey || event.shiftKey || event.repeat) return null
  // Fields and widgets that use arrow keys themselves keep them.
  if (isEditableTarget(event.target, { widgets: true })) return null
  const command = event.metaKey || event.ctrlKey
  switch (event.key) {
    case "ArrowRight":
      return command ? "last" : "next"
    case "ArrowLeft":
      return command ? "first" : "prev"
    case "Home":
      return command ? null : "first"
    case "End":
      return command ? null : "last"
    default:
      return null
  }
}

/** Reads <StackCard> ids and titles from the stack's children, in order. */
function collectCards(children: React.ReactNode): CardInfo[] {
  const cards: CardInfo[] = []
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<{ id?: string; title?: string; children?: React.ReactNode }>(child)) return
    if (child.type === React.Fragment) cards.push(...collectCards(child.props.children))
    else if (child.type === StackCard && child.props.id)
      cards.push({ id: child.props.id, title: child.props.title ?? "" })
  })
  return cards
}

function cssEscape(value: string) {
  return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(value) : value.replace(/["\\]/g, "\\$&")
}

const DEFAULT_LABELS: CardStackLabels = {
  cardLabel: (index, total, title) => `${index + 1} of ${total}: ${title}`,
  counter: (index, total) => `${index + 1} / ${total}`,
  announcement: (index, total, title) => `Card ${index + 1} of ${total}: ${title}`,
  roleDescription: "card",
  palette: "Card navigation",
  first: "First card",
  prev: "Previous card",
  next: "Next card",
  last: "Last card",
}

type CardStackProps = Omit<React.ComponentProps<"section">, "onKeyDown"> & {
  /** Card to show first; with syncHash a matching #hash wins after mount. */
  initialCard?: string
  /** Keep the current card in location.hash (#card-id deep links). */
  syncHash?: boolean
  /** Visual effect between cards. Going backward mirrors it. */
  effect?: CardEffect
  /** "next" on the last card wraps to the first. */
  loop?: boolean
  /** Where ←/→/Home/End work: inside the stack, the whole page, or nowhere. */
  keyboard?: "stack" | "document" | "off"
  onNavigate?: (detail: CardNavigateDetail) => void
  /** Accessible name of the stack. */
  label?: string
  /** Replace any of the English strings. */
  labels?: Partial<CardStackLabels>
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>
}

function CardStack({
  initialCard,
  syncHash = false,
  effect = "dissolve",
  loop = true,
  keyboard = "stack",
  onNavigate,
  label = "Card stack",
  labels: labelsProp,
  className,
  children,
  onKeyDown,
  ...props
}: CardStackProps) {
  const reactId = React.useId()
  const stackId = `s7-stack-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`
  const cards = collectCards(children)
  const cardsKey = cards.map((card) => `${card.id}\u0000${card.title}`).join("\u0001")
  // Stable array while the ids and titles stay the same.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableCards = React.useMemo(() => cards, [cardsKey])
  const state = useCardStack({ cards: stableCards, initialCard, syncHash, loop, onNavigate })
  const frameRef = React.useRef<HTMLElement>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const pendingFocus = React.useRef<string | null>(null)
  const transitionSeq = React.useRef(0)

  // Stable while the individual strings and functions stay the same, so an
  // inline `labels={{…}}` object doesn't re-render every card.
  const {
    cardLabel,
    counter: counterLabel,
    announcement: announcementLabel,
    roleDescription,
    palette,
    first,
    prev,
    next,
    last,
  } = labelsProp ?? {}
  const labels = React.useMemo<CardStackLabels>(
    () => ({
      cardLabel: cardLabel ?? DEFAULT_LABELS.cardLabel,
      counter: counterLabel ?? DEFAULT_LABELS.counter,
      announcement: announcementLabel ?? DEFAULT_LABELS.announcement,
      roleDescription: roleDescription ?? DEFAULT_LABELS.roleDescription,
      palette: palette ?? DEFAULT_LABELS.palette,
      first: first ?? DEFAULT_LABELS.first,
      prev: prev ?? DEFAULT_LABELS.prev,
      next: next ?? DEFAULT_LABELS.next,
      last: last ?? DEFAULT_LABELS.last,
    }),
    [cardLabel, counterLabel, announcementLabel, roleDescription, palette, first, prev, next, last],
  )
  const headingId = React.useCallback(
    (cardId: string) => `${stackId}-${cardId.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
    [stackId],
  )

  const cardElement = React.useCallback(
    (cardId: string | null) =>
      cardId ? frameRef.current?.querySelector<HTMLElement>(`[data-card-id="${cssEscape(cardId)}"]`) : null,
    [],
  )

  // Call before the swap: announce, and decide whether focus follows.
  const prepare = React.useCallback(
    (to: string, moveFocus: boolean) => {
      const index = stableCards.findIndex((card) => card.id === to)
      setAnnouncement(labels.announcement(index, stableCards.length, stableCards[index]?.title ?? ""))
      const active = document.activeElement
      // Focus inside the card that is about to hide goes to the new heading.
      const lost = !active || active === document.body
      const inCard = !!active && !!frameRef.current?.contains(active) && !!active.closest("[data-card-id]")
      if (moveFocus || lost || inCard) pendingFocus.current = to
    },
    [labels, stableCards],
  )

  // Focus after the new card is visible (also covers the instant path).
  React.useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target || target !== state.current) return
    pendingFocus.current = null
    document.getElementById(headingId(target))?.focus({ preventScroll: true })
  })

  const navigate = React.useCallback<CardStackContextValue["navigate"]>(
    (target, options) => {
      const from = state.current
      const to = state.resolve(target)
      if (!to || to === from) return
      const ids = stableCards.map((card) => card.id)
      const backward =
        target === "prev" || target === "first" || (target !== "next" && ids.indexOf(to) < ids.indexOf(from ?? ""))
      const played = playedEffect(
        (options?.effect as CardEffect | undefined) ?? effect,
        backward ? "backward" : "forward",
      )
      const doc = document as DocumentWithViewTransition
      const oldCard = cardElement(from)

      if (!played || !doc.startViewTransition || prefersReducedMotion() || document.hidden || !oldCard) {
        prepare(to, !!options?.focus)
        state.go(to)
        return
      }

      const seq = ++transitionSeq.current
      const root = document.documentElement
      root.setAttribute(EFFECT_ATTRIBUTE, played)
      oldCard.style.setProperty("view-transition-name", TRANSITION_NAME)
      let newCard: HTMLElement | null | undefined = null
      const transition = doc.startViewTransition(() => {
        oldCard.style.removeProperty("view-transition-name")
        flushSync(() => {
          prepare(to, !!options?.focus)
          state.go(to)
        })
        newCard = cardElement(to)
        newCard?.style.setProperty("view-transition-name", TRANSITION_NAME)
      })
      // A newer navigation skips this one; that rejects `ready`, harmlessly.
      transition.ready?.catch(() => undefined)
      transition.updateCallbackDone?.catch(() => undefined)
      transition.finished
        .catch(() => undefined)
        .finally(() => {
          oldCard.style.removeProperty("view-transition-name")
          if (seq !== transitionSeq.current) return
          newCard?.style.removeProperty("view-transition-name")
          root.removeAttribute(EFFECT_ATTRIBUTE)
        })
    },
    [state, stableCards, effect, cardElement, prepare],
  )

  // Page-wide keys.
  React.useEffect(() => {
    if (keyboard !== "document") return
    const onKey = (event: KeyboardEvent) => {
      const target = cardKeyTarget(event)
      if (!target) return
      // Keys in a dialog, popover or menu above the page stay there.
      if (isInsideOrBehindModal(event.target)) return
      event.preventDefault()
      navigate(target, { focus: true })
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [keyboard, navigate])

  const context = React.useMemo<CardStackContextValue>(
    () => ({ ...state, navigate, stackId, headingId, labels }),
    [state, navigate, stackId, headingId, labels],
  )

  return (
    <CardStackContext.Provider value={context}>
      <style href="s7ui-card-stack" precedence="default">
        {CARD_STACK_CSS}
      </style>
      <section
        ref={frameRef}
        data-slot="card-stack"
        data-current={state.current ?? undefined}
        aria-label={label}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (keyboard !== "stack") return
          // React events bubble through portals: ignore keys from popovers,
          // dialogs and menus opened from a card.
          if (!event.currentTarget.contains(event.target as Node)) return
          if ((event.target as Element).closest?.('[role="dialog"], [role="alertdialog"]')) return
          const target = cardKeyTarget(event)
          if (!target) return
          event.preventDefault()
          navigate(target, { focus: true })
        }}
        className={cn(
          "relative grid min-h-[342px] w-full max-w-[512px] grid-cols-1 grid-rows-[auto_1fr_auto] s7-frame text-ink",
          className,
        )}
        {...props}
      >
        {children}
        <p aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </p>
      </section>
    </CardStackContext.Provider>
  )
}

type CardBackgroundProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Stack title on the left of the strip. */
  title?: React.ReactNode
  /** Show the "3 / 12" counter, or render your own. */
  counter?: boolean | ((index: number, total: number) => React.ReactNode)
}

/** Shared chrome drawn on every card: a title strip with the card counter. */
function CardBackground({ title, counter = true, className, children, ...props }: CardBackgroundProps) {
  const { index, total, labels } = useCardStackContext()
  const count =
    counter === false ? null : typeof counter === "function" ? counter(index, total) : labels.counter(index, total)

  return (
    <div
      data-slot="card-background"
      className={cn(
        "col-start-1 row-start-1 flex h-[19px] items-center gap-3 border-b border-ink s7-titlebar px-2 font-chrome type-chrome select-none",
        className,
      )}
      {...props}
    >
      {title && <span className="min-w-0 truncate">{title}</span>}
      <span aria-hidden="true" className="h-[11px] min-w-4 flex-1 s7-titlebar-stripes" />
      {children}
      {count !== null && (
        // The cards carry the spoken position; this is the visual one.
        <span aria-hidden="true" className="shrink-0 font-text type-ui tabular-nums">
          {count}
        </span>
      )}
    </div>
  )
}

type CardProps = Omit<React.ComponentProps<"div">, "id" | "title"> & {
  /** Unique within the stack; used for #hash deep links and CardButton targets. */
  id: string
  /** Heading of the card and part of its accessible name. */
  title: string
  /** Keep the heading for screen readers (and focus) but don't show it. */
  hideTitle?: boolean
  headingLevel?: 2 | 3 | 4
  headingClassName?: string
}

function StackCard({
  id,
  title,
  hideTitle = false,
  headingLevel = 2,
  headingClassName,
  className,
  children,
  ...props
}: CardProps) {
  const { cards, current, labels, headingId } = useCardStackContext()
  const index = cards.findIndex((card) => card.id === id)
  const Heading = `h${headingLevel}` as "h2"
  const isCurrent = current === id

  return (
    <div
      role="group"
      aria-roledescription={labels.roleDescription}
      aria-label={labels.cardLabel(index, cards.length, title)}
      data-slot="stack-card"
      data-card-id={id}
      data-current={isCurrent}
      hidden={!isCurrent}
      className={cn("col-start-1 row-start-2 min-w-0 flex-col gap-3 bg-paper p-4 data-[current=true]:flex", className)}
      {...props}
    >
      <Heading
        id={headingId(id)}
        tabIndex={-1}
        className={cn(
          "m-0 font-chrome type-chrome-2x focus-visible:outline-hidden",
          hideTitle && "sr-only",
          headingClassName,
        )}
      >
        {title}
      </Heading>
      {children}
    </div>
  )
}

type CardButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  /** Where to go: "next", "prev", "first", "last" or a card id. */
  go: CardTarget
  /** Override the stack's effect for this button. */
  effect?: CardEffect
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}

/** A push button that goes to another card. */
function CardButton({ go, effect, onClick, children, ...props }: CardButtonProps) {
  const { navigate } = useCardStackContext()
  return (
    <Button
      data-slot="card-button"
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) navigate(go, { effect })
      }}
      {...props}
    >
      {children}
    </Button>
  )
}

const ARROW_RIGHT = [
  "......#......",
  "......##.....",
  "......#.#....",
  "#######..#...",
  "#.........#..",
  "#..........#.",
  "#.........#..",
  "#######..#...",
  "......#.#....",
  "......##.....",
  "......#......",
]
const ARROW_LAST = ARROW_RIGHT.map((row) => `${row}.##`)
const mirror = (rows: readonly string[]) => rows.map((row) => [...row].reverse().join(""))
const ARROW_LEFT = mirror(ARROW_RIGHT)
const ARROW_FIRST = mirror(ARROW_LAST)

type CardNavPaletteProps = React.ComponentProps<"div"> & {
  /** Which buttons to show, in order. */
  buttons?: readonly ("first" | "prev" | "next" | "last")[]
}

/** A small palette of arrow buttons (a toolbar) at the bottom of the stack. */
function CardNavPalette({ buttons = ["first", "prev", "next", "last"], className, ...props }: CardNavPaletteProps) {
  const { navigate, labels, index, total } = useCardStackContext()
  const glyphs = { first: ARROW_FIRST, prev: ARROW_LEFT, next: ARROW_RIGHT, last: ARROW_LAST }
  return (
    <div
      role="toolbar"
      aria-label={labels.palette}
      data-slot="card-nav-palette"
      className={cn(
        "col-start-1 row-start-3 m-2 flex flex-col justify-self-end border border-ink bg-paper shadow-s7 select-none",
        className,
      )}
      {...props}
    >
      {/* Palette title bar: follows the colour appearance like a window's. */}
      <div aria-hidden="true" className="h-[9px] border-b border-ink s7-titlebar p-px">
        <div className="h-full s7-titlebar-stripes" />
      </div>
      <div className="flex">
        {buttons.map((button, position) => (
          <button
            key={button}
            type="button"
            aria-label={labels[button]}
            title={labels[button]}
            disabled={total < 2 || (button === "first" && index === 0) || (button === "last" && index === total - 1)}
            onClick={() => navigate(button)}
            className={cn(
              "relative grid h-7 w-9 cursor-default place-items-center bg-paper p-0 text-ink",
              "active:bg-ink active:text-paper",
              "focus-visible:outline-offset-[-4px] disabled:text-gray-mid",
              position > 0 && "border-l border-ink",
            )}
          >
            <Bitmap rows={glyphs[button]} />
          </button>
        ))}
      </div>
    </div>
  )
}

export {
  StackCard,
  CardBackground,
  CardButton,
  CardNavPalette,
  CardStack,
  useCardStackContext,
  type CardBackgroundProps,
  type CardButtonProps,
  type CardEffect,
  type CardNavPaletteProps,
  type CardProps,
  type CardStackProps,
}
