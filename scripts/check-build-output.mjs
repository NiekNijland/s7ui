// Fails the build when out/r holds anything that registry.json does not list
// (or lacks something it lists), so stale files cannot be deployed.
import { readFileSync, readdirSync } from "node:fs"

const registry = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"))
const expected = new Set(["registry.json", ...registry.items.map((item) => `${item.name}.json`)])
const actual = new Set(readdirSync(new URL("../out/r/", import.meta.url)))
const stale = [...actual].filter((file) => !expected.has(file))
const missing = [...expected].filter((file) => !actual.has(file))
if (stale.length || missing.length) {
  console.error(
    `out/r does not match registry.json. Stale: ${stale.join(", ") || "none"}. Missing: ${missing.join(", ") || "none"}.`,
  )
  process.exit(1)
}
console.log(`out/r matches registry.json (${expected.size} files)`)
