// Rewrites the component table in README.md from registry.json.
import { readFileSync, writeFileSync } from "node:fs"

const README = new URL("../README.md", import.meta.url)
const registry = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"))

const GROUPS = [
  ["Theme and fonts", ["registry:theme", "registry:style", "registry:font", "registry:item"]],
  ["Primitives", ["registry:ui"]],
  ["Components", ["registry:component"]],
  ["Blocks", ["registry:block"]],
  ["Hooks and helpers", ["registry:hook", "registry:lib", "registry:file"]],
]

const sections = GROUPS.map(([title, types]) => {
  const items = registry.items.filter((item) => types.includes(item.type))
  if (items.length === 0) return ""
  const rows = items.map(
    (item) =>
      `| [\`${item.name}\`](https://s7ui.nijland.cc/docs/${item.name}) | ${item.description.replaceAll("|", "\\|").replaceAll("<", "&lt;")} |`,
  )
  return `### ${title}\n\n| Item | What it is |\n| --- | --- |\n${rows.join("\n")}\n`
}).filter(Boolean)

const readme = readFileSync(README, "utf8")
if (!/<!-- components:start -->[\s\S]*<!-- components:end -->/.test(readme)) {
  throw new Error("README.md is missing the <!-- components:start --> … <!-- components:end --> markers")
}
const next = readme.replace(
  /<!-- components:start -->[\s\S]*<!-- components:end -->/,
  `<!-- components:start -->\n<!-- prettier-ignore-start -->\n${registry.items.length} items.\n\n${sections.join("\n")}<!-- prettier-ignore-end -->\n<!-- components:end -->`,
)
writeFileSync(README, next)
console.log(`README: ${registry.items.length} items`)
