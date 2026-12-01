// Regenerates registry.json from the fragments in registry-items/*.json.
// registry.json is build output: edit the fragments, never registry.json.
import { readdirSync, readFileSync, writeFileSync } from "node:fs"

const REGISTRY = new URL("../registry.json", import.meta.url)
const FRAGMENTS = new URL("../registry-items/", import.meta.url)
const ORDER = [
  "theme",
  "fonts",
  "core",
  "form",
  "modern-forms",
  "menus",
  "files",
  "desktop",
  "modern-content",
  "modern-navigation",
  "modern-data",
  "wave2-files",
  "wave2-accessories",
  "wave2-panels",
  "wave2-system",
  "wave2-appearance",
  "extras-a",
  "extras-b",
]

const files = readdirSync(FRAGMENTS)
  .filter((name) => name.endsWith(".json"))
  .sort((a, b) => {
    const rank = (file) => {
      const index = ORDER.indexOf(file.replace(/\.json$/, ""))
      return index === -1 ? ORDER.length : index
    }
    return rank(a) - rank(b) || a.localeCompare(b)
  })

const items = []
const seen = new Set()
for (const file of files) {
  for (const item of JSON.parse(readFileSync(new URL(file, FRAGMENTS), "utf8"))) {
    if (seen.has(item.name)) throw new Error(`Duplicate registry item "${item.name}" in ${file}`)
    seen.add(item.name)
    items.push(item)
  }
}

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "s7ui",
  homepage: "https://s7ui.nijland.cc",
  items,
}
writeFileSync(REGISTRY, `${JSON.stringify(registry, null, 2)}\n`)
console.log(`registry.json: ${items.length} items from ${files.length} fragments`)
