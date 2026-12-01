import { readFileSync, statSync } from "node:fs"
import path from "node:path"

import registry from "@/registry.json"

/* Server-only helpers for the docs site (not part of the registry). */

type RegistryFile = { path: string; type: string }

type RegistryItem = {
  name: string
  type: string
  title: string
  description: string
  docs?: string
  categories?: string[]
  dependencies?: string[]
  registryDependencies?: string[]
  files?: RegistryFile[]
}

const items = registry.items as RegistryItem[]

const CATEGORY_TITLES: Record<string, string> = {
  theme: "Theme",
  font: "Fonts",
  window: "Windows",
  desktop: "Desktop",
  files: "File browser",
  menus: "Menus",
  overlay: "Dialogs and help",
  form: "Forms",
  icons: "Icons",
  "pixel-art": "Pixel art",
  layout: "Layout",
  "desk-accessory": "Desk accessories",
  "control-panel": "Control panels",
  system: "System",
  game: "Games",
  effects: "Effects",
  image: "Images",
  errors: "Errors",
  animation: "Animation",
}

function categoryOf(item: RegistryItem) {
  return item.categories?.[0] ?? "other"
}

function categoryTitle(category: string) {
  return (
    CATEGORY_TITLES[category] ??
    category.replace(/(^|-)(\w)/g, (_, dash, char) => `${dash ? " " : ""}${char.toUpperCase()}`)
  )
}

function fileSize(file: string) {
  try {
    return statSync(path.join(process.cwd(), file)).size
  } catch {
    return 0
  }
}

/** Size of an item's source files in bytes. */
function itemSize(item: RegistryItem) {
  return (item.files ?? []).reduce((sum, file) => sum + fileSize(file.path), 0)
}

/** "About s7ui": source size per category, in K. */
function aboutData() {
  const perCategory = new Map<string, number>()
  for (const item of items) {
    const category = categoryOf(item)
    perCategory.set(category, (perCategory.get(category) ?? 0) + itemSize(item))
  }
  const rows = [...perCategory.entries()]
    .map(([category, bytes]) => ({
      id: category,
      name: categoryTitle(category),
      size: Math.max(1, Math.round(bytes / 1024)),
    }))
    .sort((a, b) => b.size - a.size)
  const total = rows.reduce((sum, row) => sum + row.size, 0)
  return { items: rows.map((row) => ({ ...row, used: row.size })), total, count: items.length }
}

/** Serializable rows for the component list window. */
function componentRows() {
  const groups = new Map<string, RegistryItem[]>()
  for (const item of items) {
    const category = categoryOf(item)
    groups.set(category, [...(groups.get(category) ?? []), item])
  }
  return [...groups.entries()]
    .sort(([a], [b]) => categoryTitle(a).localeCompare(categoryTitle(b)))
    .map(([category, group]) => ({
      id: `category-${category}`,
      name: categoryTitle(category),
      items: group.map((item) => ({
        id: item.name,
        name: item.title,
        kind: item.type.replace("registry:", ""),
        size: Math.max(1, Math.round(itemSize(item) / 1024)),
        description: item.description,
      })),
    }))
}

/** Registry items a demo imports besides the item itself, so the install line can include them. */
function demoItems(name: string) {
  let source = ""
  try {
    source = readFileSync(path.join(process.cwd(), "components/demos", `${name}.tsx`), "utf8")
  } catch {
    return []
  }
  const byFile = new Map<string, string>()
  for (const item of items) for (const file of item.files ?? []) byFile.set(file.path.replace(/\.tsx?$/, ""), item.name)
  const used = new Set<string>()
  for (const match of source.matchAll(/from "@\/([^"]+)"/g)) {
    const item = byFile.get(match[1])
    if (item && item !== name) used.add(item)
  }
  return [...used].sort()
}

function findItem(name: string) {
  return items.find((item) => item.name === name)
}

export { items, aboutData, componentRows, demoItems, findItem, itemSize, categoryTitle, type RegistryItem }
