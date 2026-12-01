import { notFound } from "next/navigation"

import { demos } from "@/components/demos"
import { ComponentWindow } from "@/components/site/component-window"
import { SiteDesktop } from "@/components/site/site-desktop"
import { aboutData, categoryTitle, demoItems, findItem, itemSize, items } from "@/lib/site/registry-data"

export function generateStaticParams() {
  return items.map((item) => ({ name: item.name }))
}

export async function generateMetadata({ params }: PageProps<"/docs/[name]">) {
  const { name } = await params
  const item = findItem(name)
  return item
    ? {
        title: `${item.title} · Apple System 7-style component · s7ui`,
        description: item.description,
        alternates: { canonical: `/docs/${item.name}` },
      }
    : { title: "s7ui" }
}

export default async function ItemPage({ params }: PageProps<"/docs/[name]">) {
  const { name } = await params
  const item = findItem(name)
  if (!item) notFound()

  const Demo = demos[name] ?? null
  const extras = demoItems(name)

  return (
    <SiteDesktop about={aboutData()} initialActiveId="component" closeHref="/">
      <div className="w-full max-w-5xl p-4 sm:p-6">
        <ComponentWindow title={item.title}>
          <div className="flex flex-col gap-6 p-5 sm:p-8">
            <header className="flex flex-col gap-2">
              <p className="font-text type-ui text-gray-dark">
                {categoryTitle(item.categories?.[0] ?? "other")} · {item.type.replace("registry:", "")} ·{" "}
                {Math.max(1, Math.round(itemSize(item) / 1024))}K
              </p>
              <h1 className="font-chrome type-chrome-3x">{item.title}</h1>
              <p className="max-w-[66ch] font-sans text-base leading-relaxed">{item.description}</p>
              {item.docs && (
                <p className="max-w-[66ch] font-sans text-sm leading-relaxed text-gray-dark">{item.docs}</p>
              )}
            </header>

            <section aria-labelledby="install" className="flex flex-col gap-2">
              <h2 id="install" className="font-chrome type-chrome">
                Install
              </h2>
              <pre className="overflow-x-auto border border-ink p-3 font-mono text-sm shadow-s7">
                <code>pnpm dlx shadcn@latest add @s7ui/{item.name}</code>
              </pre>
            </section>

            {Demo && (
              <section aria-labelledby="example" className="flex flex-col gap-2">
                <h2 id="example" className="font-chrome type-chrome">
                  Example
                </h2>
                {extras.length > 0 && (
                  <p className="font-text type-ui text-gray-dark">
                    This example also uses{" "}
                    <code className="font-mono text-xs">{extras.map((extra) => `@s7ui/${extra}`).join(" ")}</code>.
                  </p>
                )}
                <div className="border border-ink p-4 sm:p-6">
                  <Demo />
                </div>
              </section>
            )}

            <section aria-labelledby="info" className="flex flex-col gap-2">
              <h2 id="info" className="font-chrome type-chrome">
                Info
              </h2>
              <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1 font-text type-ui">
                <dt className="text-right font-chrome">Files:</dt>
                <dd className="font-mono text-xs">{item.files?.map((file) => file.path).join(", ") || "—"}</dd>
                <dt className="text-right font-chrome">Uses:</dt>
                <dd>{item.registryDependencies?.join(", ") || "—"}</dd>
                <dt className="text-right font-chrome">Packages:</dt>
                <dd>{item.dependencies?.join(", ") || "—"}</dd>
              </dl>
            </section>
          </div>
        </ComponentWindow>
      </div>
    </SiteDesktop>
  )
}
