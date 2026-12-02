// Removes generated output before a build so a deploy can never ship files
// from an earlier build (renamed or removed registry items, old pages).
import { rmSync } from "node:fs"

for (const dir of ["../public/r", "../out"]) {
  rmSync(new URL(dir, import.meta.url), { recursive: true, force: true })
}
console.log("cleaned public/r and out")
