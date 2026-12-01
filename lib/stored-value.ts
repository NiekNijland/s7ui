/*
 * A tiny shared store over localStorage for s7ui's remembered settings
 * (appearance, sound, desktop pattern, Balloon Help…).
 *
 * - Every write tells every subscriber in this page (through a window event,
 *   so two bundled copies stay in sync) and the `storage` event covers other
 *   tabs.
 * - When storage is blocked (private mode, sandboxed iframes, quota) the
 *   value is kept in memory for the rest of the page's life.
 * - Keys follow `s7ui:<name>`.
 */

const STORED_VALUE_EVENT = "s7ui:stored-value-change"

/** Values whose write failed, so they live in memory only. */
const memory = new Map<string, string | null>()

/** The raw stored string, or null when nothing is stored (or on the server). */
function readStoredValue(key: string): string | null {
  if (typeof window === "undefined") return null
  if (memory.has(key)) return memory.get(key) ?? null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Stores a raw string (null removes it) and notifies every subscriber. */
function writeStoredValue(key: string, value: string | null) {
  if (typeof window === "undefined") return
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, value)
    memory.delete(key)
  } catch {
    // Storage unavailable: the value lasts for this page only.
    memory.set(key, value)
  }
  window.dispatchEvent(new CustomEvent(STORED_VALUE_EVENT, { detail: { key } }))
}

/** Calls `onChange` after any stored value changes, here or in another tab. */
function subscribeToStoredValues(onChange: () => void) {
  if (typeof window === "undefined") return () => {}
  window.addEventListener("storage", onChange)
  window.addEventListener(STORED_VALUE_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(STORED_VALUE_EVENT, onChange)
  }
}

type StoredValueOptions<T> = {
  key: string
  /** Turns the raw string (null when nothing is stored) into a value. */
  parse: (raw: string | null) => T
  /** Turns a value back into a string; String() by default. */
  serialize?: (value: T) => string
}

type StoredValue<T> = {
  key: string
  /** The current value; the same object until the raw string changes. */
  read: () => T
  /** The value the server (and hydration) render sees: parse(null). */
  readServer: () => T
  write: (value: T) => void
  subscribe: (onChange: () => void) => () => void
}

/**
 * A typed value in localStorage, ready for useSyncExternalStore:
 *
 *   const sound = createStoredValue({ key: "s7ui:sound", parse, serialize: JSON.stringify })
 *   const value = React.useSyncExternalStore(sound.subscribe, sound.read, sound.readServer)
 */
function createStoredValue<T>({ key, parse, serialize = String }: StoredValueOptions<T>): StoredValue<T> {
  let cachedRaw: string | null | undefined
  let cachedValue: T
  let serverValue: { value: T } | undefined
  const read = () => {
    const raw = readStoredValue(key)
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedValue = parse(raw)
    }
    return cachedValue
  }
  return {
    key,
    read,
    readServer: () => (serverValue ??= { value: parse(null) }).value,
    write: (value) => writeStoredValue(key, serialize(value)),
    subscribe: subscribeToStoredValues,
  }
}

export {
  createStoredValue,
  readStoredValue,
  subscribeToStoredValues,
  writeStoredValue,
  STORED_VALUE_EVENT,
  type StoredValue,
  type StoredValueOptions,
}
