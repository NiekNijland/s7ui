"use client"

import * as React from "react"

/*
 * State for a stack of cards: which card is showing, how to get to the
 * next one, and (optionally) a #card-id deep link in the address bar.
 *
 * Pure navigation logic: no DOM effects beyond the hash. <CardStack>
 * wraps `go` with the visual effect and focus handling; use this hook on
 * its own for a custom deck, or `useCardStackContext()` inside a stack.
 */

type CardTarget = "next" | "prev" | "first" | "last" | (string & {})

type CardInfo = { id: string; title: string }

type CardNavigateDetail = {
  from: string | null
  to: string
  index: number
  total: number
  direction: "forward" | "backward"
}

type UseCardStackOptions = {
  /** The cards in order. */
  cards: readonly CardInfo[]
  /** Card to show first. Defaults to the first card (or the hash, with syncHash). */
  initialCard?: string
  /** Mirror the current card in location.hash and follow #card-id links. */
  syncHash?: boolean
  /** "next" on the last card goes to the first, like a classic stack. */
  loop?: boolean
  onNavigate?: (detail: CardNavigateDetail) => void
}

type CardStackState = {
  cards: readonly CardInfo[]
  current: string | null
  index: number
  total: number
  /** Resolve a target to a card id, or null when it goes nowhere. */
  resolve: (target: CardTarget) => string | null
  /** Show a card immediately (no effect). Returns the id shown or null. */
  go: (target: CardTarget) => string | null
}

function resolveCardTarget(
  ids: readonly string[],
  current: string | null,
  target: CardTarget,
  loop = true,
): string | null {
  if (ids.length === 0) return null
  const index = current ? Math.max(0, ids.indexOf(current)) : 0
  switch (target) {
    case "first":
      return ids[0]
    case "last":
      return ids[ids.length - 1]
    case "next":
      if (index + 1 < ids.length) return ids[index + 1]
      return loop ? ids[0] : null
    case "prev":
      if (index > 0) return ids[index - 1]
      return loop ? ids[ids.length - 1] : null
    default:
      return ids.includes(target) ? target : null
  }
}

function readHash() {
  if (typeof window === "undefined") return ""
  try {
    return decodeURIComponent(window.location.hash.slice(1))
  } catch {
    return window.location.hash.slice(1)
  }
}

function useCardStack({
  cards,
  initialCard,
  syncHash = false,
  loop = true,
  onNavigate,
}: UseCardStackOptions): CardStackState {
  // Keyed on the ids themselves: an inline `cards` array is a new object every render.
  const idsKey = cards.map((card) => card.id).join("\u0000")
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ids = React.useMemo(() => cards.map((card) => card.id), [idsKey])
  const [selected, setSelected] = React.useState<string | null>(initialCard ?? null)
  // Fall back to the first card when the selection is missing or removed.
  const current = selected && ids.includes(selected) ? selected : (ids[0] ?? null)
  const currentRef = React.useRef(current)
  React.useLayoutEffect(() => {
    currentRef.current = current
  }, [current])

  const onNavigateRef = React.useRef(onNavigate)
  React.useEffect(() => {
    onNavigateRef.current = onNavigate
  })

  const resolve = React.useCallback(
    (target: CardTarget) => resolveCardTarget(ids, currentRef.current, target, loop),
    [ids, loop],
  )

  const go = React.useCallback(
    (target: CardTarget) => {
      const from = currentRef.current
      const to = resolveCardTarget(ids, from, target, loop)
      if (!to || to === from) return null
      const fromIndex = from ? ids.indexOf(from) : -1
      const index = ids.indexOf(to)
      currentRef.current = to
      setSelected(to)
      const direction =
        target === "prev" || target === "first" || (target !== "next" && index < fromIndex) ? "backward" : "forward"
      onNavigateRef.current?.({ from, to, index, total: ids.length, direction })
      return to
    },
    [ids, loop],
  )

  // Deep links: read the hash after mount and follow later #card-id changes.
  React.useEffect(() => {
    if (!syncHash) return
    const follow = () => {
      const hash = readHash()
      if (hash && hash !== currentRef.current && ids.includes(hash)) {
        currentRef.current = hash
        setSelected(hash)
      }
    }
    follow()
    window.addEventListener("hashchange", follow)
    return () => window.removeEventListener("hashchange", follow)
  }, [syncHash, ids])

  // Write the hash without adding history entries (Back leaves the stack).
  React.useEffect(() => {
    if (!syncHash || !current) return
    const hash = readHash()
    // Leave unrelated in-page anchors (#pricing) alone.
    if (hash === current || (hash && !ids.includes(hash))) return
    try {
      const url = new URL(window.location.href)
      url.hash = encodeURIComponent(current)
      window.history.replaceState(window.history.state, "", url)
    } catch {
      // Sandboxed frames can refuse history access; the stack still works.
    }
  }, [syncHash, current, ids])

  const index = current ? ids.indexOf(current) : -1
  return { cards, current, index, total: ids.length, resolve, go }
}

type CardStackContextValue = CardStackState & {
  /** Navigate with the stack's visual effect. */
  navigate: (target: CardTarget, options?: { effect?: string; focus?: boolean }) => void
  stackId: string
  headingId: (cardId: string) => string
  labels: CardStackLabels
}

type CardStackLabels = {
  /** Spoken and shown as "3 of 12: Title" on each card. */
  cardLabel: (index: number, total: number, title: string) => string
  /** Visible counter in the background, "3 / 12". */
  counter: (index: number, total: number) => string
  /** Polite announcement after navigating. */
  announcement: (index: number, total: number, title: string) => string
  roleDescription: string
  palette: string
  first: string
  prev: string
  next: string
  last: string
}

const CardStackContext = React.createContext<CardStackContextValue | null>(null)

function useCardStackContext() {
  const context = React.useContext(CardStackContext)
  if (!context) throw new Error("useCardStackContext must be used inside <CardStack>.")
  return context
}

export {
  CardStackContext,
  resolveCardTarget,
  useCardStack,
  useCardStackContext,
  type CardInfo,
  type CardNavigateDetail,
  type CardStackContextValue,
  type CardStackLabels,
  type CardStackState,
  type CardTarget,
  type UseCardStackOptions,
}
