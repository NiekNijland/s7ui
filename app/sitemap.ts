import type { MetadataRoute } from "next"

import { items } from "@/lib/site/registry-data"

export const dynamic = "force-static"

const BASE = "https://s7ui.nijland.cc"

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${BASE}/` }, ...items.map((item) => ({ url: `${BASE}/docs/${item.name}` }))]
}
