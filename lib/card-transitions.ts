import { bayerMatrix } from "@/lib/dither"

/*
 * The card-stack effects: keyframes for the View Transitions API, injected
 * once by <CardStack> with a hoisted <style href precedence>.
 */

type CardEffect = "dissolve" | "wipe-left" | "wipe-right" | "iris-open" | "barn-door" | "none"

/** What actually plays; going backward mirrors wipes and closes irises/doors. */
type PlayedEffect = Exclude<CardEffect, "none"> | "iris-close" | "barn-door-close"

const TRANSITION_NAME = "s7-card"
const EFFECT_ATTRIBUTE = "data-s7-card-effect"

// 4×4 ordered-dither (Bayer) thresholds; level n shows every cell below n.
const BAYER_4 = bayerMatrix(4)

function bayerMask(level: number) {
  let d = ""
  BAYER_4.forEach((threshold, cell) => {
    if (threshold < level) d += `M${cell % 4} ${Math.floor(cell / 4)}h1v1h-1z`
  })
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='4' height='4' shape-rendering='crispEdges'><path d='${d || "M0 0"}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, "%27")}")`
}

function buildCss() {
  const dissolve = Array.from({ length: 17 }, (_, level) => {
    const mask = bayerMask(level)
    return `${(level / 16) * 100}%{-webkit-mask-image:${mask};mask-image:${mask}}`
  }).join("")
  const scope = `:root[${EFFECT_ATTRIBUTE}]`
  const effect = (name: PlayedEffect) => `:root[${EFFECT_ATTRIBUTE}="${name}"]`
  return [
    `@keyframes s7-card-dissolve{${dissolve}}`,
    "@keyframes s7-card-wipe-left{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}",
    "@keyframes s7-card-wipe-right{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}",
    "@keyframes s7-card-iris-open{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(72% at 50% 50%)}}",
    "@keyframes s7-card-iris-close{from{clip-path:circle(72% at 50% 50%)}to{clip-path:circle(0% at 50% 50%)}}",
    "@keyframes s7-card-barn-open{from{clip-path:inset(0 50% 0 50%)}to{clip-path:inset(0 0 0 0)}}",
    "@keyframes s7-card-barn-close{from{clip-path:inset(0 0 0 0)}to{clip-path:inset(0 50% 0 50%)}}",
    // The page itself does not cross-fade while a card effect runs.
    `${scope}::view-transition-old(root),${scope}::view-transition-new(root){animation:none}`,
    `${scope}::view-transition-group(${TRANSITION_NAME}){animation-duration:var(--s7-card-duration,420ms)}`,
    `${scope}::view-transition-old(${TRANSITION_NAME}),${scope}::view-transition-new(${TRANSITION_NAME}){animation:none;mix-blend-mode:normal;height:100%}`,
    `${effect("dissolve")}::view-transition-new(${TRANSITION_NAME}){-webkit-mask-size:8px 8px;mask-size:8px 8px;animation:s7-card-dissolve 480ms steps(1,end) both}`,
    `${effect("wipe-left")}::view-transition-new(${TRANSITION_NAME}){animation:s7-card-wipe-left 400ms steps(12,end) both}`,
    `${effect("wipe-right")}::view-transition-new(${TRANSITION_NAME}){animation:s7-card-wipe-right 400ms steps(12,end) both}`,
    `${effect("iris-open")}::view-transition-new(${TRANSITION_NAME}){animation:s7-card-iris-open 440ms steps(11,end) both}`,
    `${effect("barn-door")}::view-transition-new(${TRANSITION_NAME}){animation:s7-card-barn-open 400ms steps(10,end) both}`,
    // Closing effects draw the old card on top and shut it.
    `${effect("iris-close")}::view-transition-old(${TRANSITION_NAME}),${effect("barn-door-close")}::view-transition-old(${TRANSITION_NAME}){z-index:1}`,
    `${effect("iris-close")}::view-transition-old(${TRANSITION_NAME}){animation:s7-card-iris-close 440ms steps(11,end) both}`,
    `${effect("barn-door-close")}::view-transition-old(${TRANSITION_NAME}){animation:s7-card-barn-close 400ms steps(10,end) both}`,
  ].join("\n")
}

const CARD_STACK_CSS = buildCss()

function playedEffect(effect: CardEffect, direction: "forward" | "backward"): PlayedEffect | null {
  if (effect === "none") return null
  if (direction === "forward") return effect
  switch (effect) {
    case "wipe-left":
      return "wipe-right"
    case "wipe-right":
      return "wipe-left"
    case "iris-open":
      return "iris-close"
    case "barn-door":
      return "barn-door-close"
    default:
      return effect
  }
}

export {
  CARD_STACK_CSS,
  EFFECT_ATTRIBUTE,
  TRANSITION_NAME,
  bayerMask,
  playedEffect,
  type CardEffect,
  type PlayedEffect,
}
