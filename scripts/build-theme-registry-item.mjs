// Builds the "theme" registry item from app/globals.css and writes it to
// registry-items/theme.json, so `shadcn add @s7ui/theme` installs the same
// tokens and utilities the docs use. Idempotent: run it as often as you like.
//
// - `@theme inline` → cssVars.theme
// - `:root` / `.dark` (shadcn semantic tokens only) → css[":root"] / css[".dark"].
//   Not cssVars.light/.dark: the CLI would then also write a self-referencing
//   `--x: var(--x)` line per token into the consumer's `@theme inline`.
// - everything else (@layer base with the --s7-* tokens, @media, @utility)
//   → css, with `!important` preserved.
//
// Adapted from ui95's scripts/build-theme-registry-item.mjs (MIT, Roho7).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"

import postcss from "postcss"

const CSS_PATH = new URL("../app/globals.css", import.meta.url)
const ITEMS_DIR = new URL("../registry-items/", import.meta.url)
const THEME_PATH = new URL("theme.json", ITEMS_DIR)
const SKIPPED_AT_RULES = new Set(["import", "custom-variant"])
const SEMANTIC_SELECTORS = new Set([":root", ".dark"])

const ITEM = {
  name: "theme",
  type: "registry:theme",
  title: "s7ui theme",
  description:
    "1-bit tokens, the 16-colour palette, file label colours, 8×8 desktop patterns, density tokens, forced-colours support, the colour appearance ([data-s7-appearance=color] role tokens) and the chrome utilities (stripes, checker, dotted lines, frames, s7-titlebar, s7-titlebar-stripes, s7-scroll-track, font-chrome, font-text).",
  categories: ["theme"],
}

const DOCS =
  'Install the s7ui font items for the original bitmap faces ("s7 Chrome" and "s7 Text"), or expose your own as --font-s7-chrome / --font-s7-text; without them the theme falls back to Inter and system fonts. Set data-s7-density="comfortable" on <html> (or any subtree) for 24px targets. s7ui is always light: .dark repeats the light values.'

const value = (node) => (node.important ? `${node.value} !important` : node.value)

function readDeclarations(container) {
  return Object.fromEntries(
    container.nodes.filter((node) => node.type === "decl").map((node) => [node.prop.replace(/^--/, ""), value(node)]),
  )
}

function convertNodes(nodes) {
  const converted = {}
  for (const node of nodes) {
    if (node.type === "decl") {
      converted[node.prop] = value(node)
    } else if (node.type === "rule") {
      const selector = node.selectors.join(", ")
      converted[selector] = { ...converted[selector], ...convertNodes(node.nodes) }
    } else if (node.type === "atrule") {
      const key = `@${node.name} ${node.params}`.trim()
      converted[key] = node.nodes ? { ...converted[key], ...convertNodes(node.nodes) } : {}
    }
  }
  return converted
}

const root = postcss.parse(readFileSync(CSS_PATH, "utf8"))
const cssVars = { theme: {} }
const css = {}
let semanticTokens = 0
for (const node of root.nodes) {
  if (node.type === "comment") continue
  if (node.type === "atrule" && SKIPPED_AT_RULES.has(node.name)) continue
  if (node.type === "atrule" && node.name === "theme") {
    Object.assign(cssVars.theme, readDeclarations(node))
    continue
  }
  if (node.type === "rule" && SEMANTIC_SELECTORS.has(node.selector)) {
    const declarations = Object.fromEntries(
      node.nodes.filter((child) => child.type === "decl").map((child) => [child.prop, value(child)]),
    )
    if (node.selector === ":root") semanticTokens = Object.keys(declarations).length
    css[node.selector] = { ...css[node.selector], ...declarations }
    continue
  }
  for (const [key, block] of Object.entries(convertNodes([node]))) {
    css[key] = typeof block === "object" && typeof css[key] === "object" ? { ...css[key], ...block } : block
  }
}

// Keep any other items, and any extra fields (dependencies, files…) that
// were added to the theme item by hand; regenerate everything else.
const items = existsSync(THEME_PATH) ? JSON.parse(readFileSync(THEME_PATH, "utf8")) : []
if (!Array.isArray(items)) throw new Error("registry-items/theme.json must be an array of items")
const index = items.findIndex((item) => item.name === ITEM.name)
const extra = { ...(index === -1 ? {} : items[index]) }
for (const key of [...Object.keys(ITEM), "docs", "cssVars", "css"]) delete extra[key]
const theme = { ...ITEM, ...extra, docs: DOCS, cssVars, css }
if (index === -1) items.unshift(theme)
else items[index] = theme

mkdirSync(ITEMS_DIR, { recursive: true })
const output = `${JSON.stringify(items, null, 2)}\n`
const changed = !existsSync(THEME_PATH) || readFileSync(THEME_PATH, "utf8") !== output
if (changed) writeFileSync(THEME_PATH, output)
console.log(
  `theme: ${semanticTokens} semantic tokens, ${Object.keys(css).length} css blocks${changed ? "" : " (unchanged)"}`,
)
