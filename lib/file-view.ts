import type * as React from "react"

/*
 * Shared helpers for the Finder views (icon view, list view): the link
 * component contract for router links and Finder-style type-ahead.
 */

/** Props a Finder view passes to its link component. */
type FileViewLinkProps = {
  href: string
  className?: string
  children?: React.ReactNode
  tabIndex?: number
  title?: string
  "aria-current"?: React.AriaAttributes["aria-current"]
  "aria-expanded"?: React.AriaAttributes["aria-expanded"]
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  onDoubleClick?: React.MouseEventHandler<HTMLAnchorElement>
  onFocus?: React.FocusEventHandler<HTMLAnchorElement>
  onKeyDown?: React.KeyboardEventHandler<HTMLAnchorElement>
}

/** Anything that renders an anchor from these props: "a", Next `Link`, Inertia `Link`. */
type FileViewLinkComponent = React.ElementType<FileViewLinkProps>

/** Typing pauses longer than this start a new type-ahead search. */
const TYPEAHEAD_RESET_MS = 600

/** Case-insensitive, number-aware name comparison ("File 2" before "File 10"). */
const fileViewCollator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true })

/** Finder type-ahead: the first name starting with the text, else the first that sorts after it. */
function matchTypeahead<T extends { id: string; name: string }>(items: readonly T[], text: string) {
  const query = text.toLocaleLowerCase()
  const prefix = items.find((item) => item.name.toLocaleLowerCase().startsWith(query))
  if (prefix) return prefix
  const sorted = [...items].sort((a, b) => fileViewCollator.compare(a.name, b.name))
  return sorted.find((item) => fileViewCollator.compare(item.name, text) > 0) ?? sorted.at(-1)
}

type TypeaheadBuffer = { text: string; time: number }

type TypeaheadKey = Pick<KeyboardEvent, "key" | "timeStamp" | "metaKey" | "ctrlKey" | "altKey">

/**
 * Feeds a key press into a type-ahead buffer (keep it in a ref). Returns
 * the text typed so far, or `null` when the key is not part of a name;
 * then leave the event alone. A space only counts inside a name.
 */
function typeaheadInput(buffer: TypeaheadBuffer, event: TypeaheadKey) {
  if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return null
  if (event.timeStamp - buffer.time > TYPEAHEAD_RESET_MS) buffer.text = ""
  if (event.key === " " && buffer.text === "") return null
  buffer.text += event.key
  buffer.time = event.timeStamp
  return buffer.text
}

export {
  fileViewCollator,
  matchTypeahead,
  typeaheadInput,
  TYPEAHEAD_RESET_MS,
  type FileViewLinkComponent,
  type FileViewLinkProps,
  type TypeaheadBuffer,
}
