import { Window } from "@/components/retro/window"
import { ComponentsWindow } from "@/components/site/components-window"
import { SiteDesktop } from "@/components/site/site-desktop"
import { aboutData, componentRows } from "@/lib/site/registry-data"

const INSTALL = `{
  "registries": {
    "@s7ui": "https://s7ui.nijland.cc/r/{name}.json"
  }
}`

export default function Home() {
  return (
    <SiteDesktop about={aboutData()} initialActiveId="read-me">
      <div className="grid w-full max-w-6xl items-start gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Window windowId="read-me" id="read-me" title="Read Me" zoomable draggable className="scroll-mt-12">
          <div className="flex flex-col gap-5 p-5 sm:p-7">
            <h1 className="font-chrome type-chrome-4x">s7ui</h1>
            <p className="max-w-[60ch] font-sans text-lg leading-relaxed">
              1-bit classic-desktop components for shadcn/ui. Windows, menus, file browser views, desk accessories and a
              bomb that catches your React errors, in the style of Apple&apos;s System 7.
            </p>
            <ul className="flex flex-col gap-2 font-text type-ui">
              <li>Every icon, glyph, pattern and font is drawn from scratch on the pixel grid.</li>
              <li>Built on Radix: keyboard first, high contrast, reduced motion.</li>
              <li>Copy-paste source through the shadcn CLI. Works with Next.js, Vite and Inertia.</li>
            </ul>
            <section aria-labelledby="install-title" className="flex flex-col gap-2">
              <h2 id="install-title" className="font-chrome type-chrome">
                Add the registry to components.json
              </h2>
              <pre className="overflow-x-auto border border-ink p-3 font-mono text-xs shadow-s7">
                <code>{INSTALL}</code>
              </pre>
              <h2 className="font-chrome type-chrome">Then install</h2>
              <pre className="overflow-x-auto border border-ink p-3 font-mono text-xs shadow-s7">
                <code>pnpm dlx shadcn@latest add @s7ui/theme @s7ui/window</code>
              </pre>
            </section>
            <p className="font-text type-ui">
              Double-click a title bar to roll a window up. Try the menus: the s7ui menu holds a puzzle and a note pad.
            </p>
          </div>
        </Window>
        <ComponentsWindow groups={componentRows()} className="h-[min(78vh,760px)]" />
      </div>
    </SiteDesktop>
  )
}
