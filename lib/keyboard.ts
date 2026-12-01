/*
 * Shared checks for page-wide and widget-wide keyboard shortcuts, so a
 * shortcut never steals keys from a field or a widget that uses them.
 */

/** Text entry: fields, editable content and ARIA text boxes. */
const EDITABLE_SELECTOR =
  'input:not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="reset"]):not([type="image"]):not([type="file"]):not([type="range"]):not([type="color"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="searchbox"], [role="combobox"], [role="spinbutton"]'

/** Widgets that handle arrow keys, Home/End or typing themselves. */
const KEY_WIDGET_SELECTOR =
  'input, [role="slider"], [role="radiogroup"], [role="radio"], [role="listbox"], [role="option"], [role="menu"], [role="menubar"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="tablist"], [role="tab"], [role="grid"], [role="treegrid"], [role="tree"], [role="toolbar"], [role="separator"][tabindex], [data-slot="toggle-group"]'

/** Open modal layers above the page: ARIA modals and s7ui's full-screen overlays. */
const MODAL_SELECTOR = '[aria-modal="true"], [role="alertdialog"], [data-s7-modal]'

type EditableTargetOptions = {
  /** Also count widgets that use arrow keys (sliders, radio groups, menus…). */
  widgets?: boolean
}

/** True when the key event's target takes typing (or arrow keys, with `widgets`). */
function isEditableTarget(target: EventTarget | null, { widgets = false }: EditableTargetOptions = {}) {
  if (typeof Element === "undefined" || !(target instanceof Element)) return false
  if (target instanceof HTMLElement && target.isContentEditable) return true
  if (target.closest(EDITABLE_SELECTOR)) return true
  return widgets && target.closest(KEY_WIDGET_SELECTOR) !== null
}

/**
 * True when a modal layer is open (Radix modals turn off pointer events on
 * <body>), or the target sits inside a dialog or popover.
 */
function isInsideOrBehindModal(target: EventTarget | null) {
  if (typeof document === "undefined") return false
  if (target instanceof Element && target.closest('[role="dialog"], [role="alertdialog"]')) return true
  if (document.body?.style.pointerEvents === "none") return true
  return document.querySelector(MODAL_SELECTOR) !== null
}

/** Where focus goes back to when a modal closes (see rememberOpener / returnToOpener). */
type OpenerRef = { current: HTMLElement | null }

/**
 * Call from a modal's onOpenAutoFocus: remembers what had focus before it
 * opened. Radix only returns focus to a Trigger, so a dialog opened from
 * state (a button's onClick, a shortcut, a menu item) would drop focus on
 * <body> when it closes.
 */
function rememberOpener(opener: OpenerRef) {
  if (typeof document === "undefined") return
  const active = document.activeElement
  opener.current = active instanceof HTMLElement && active !== document.body ? active : null
}

/** Call from onCloseAutoFocus: focuses the remembered element if it is still on the page. */
function returnToOpener(opener: OpenerRef, event: Event) {
  const target = opener.current
  opener.current = null
  if (event.defaultPrevented || !target?.isConnected) return
  event.preventDefault()
  target.focus({ preventScroll: true })
}

export {
  isEditableTarget,
  rememberOpener,
  returnToOpener,
  type OpenerRef,
  isInsideOrBehindModal,
  EDITABLE_SELECTOR,
  KEY_WIDGET_SELECTOR,
  MODAL_SELECTOR,
  type EditableTargetOptions,
}
