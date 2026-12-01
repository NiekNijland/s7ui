const palette = [
  "yellow",
  "orange",
  "red",
  "magenta",
  "purple",
  "blue",
  "cyan",
  "green",
  "dark-green",
  "brown",
  "tan",
  "gray-light",
  "gray",
  "gray-dark",
  "black",
  "white",
]
const patterns = ["gray", "light", "dark", "dots", "diagonal", "weave", "bricks"]
const sizes = [
  ["type-chrome", "font-chrome type-chrome"],
  ["type-chrome-2x", "font-chrome type-chrome-2x"],
  ["type-chrome-3x", "font-chrome type-chrome-3x"],
  ["type-chrome-4x", "font-chrome type-chrome-4x"],
  ["type-ui", "font-text type-ui"],
] as const

const CHROME = [
  ["s7-stripes", <span key="stripes" className="block h-[11px] w-40 s7-stripes" />],
  ["s7-checker", <span key="checker" className="block h-10 w-24 border border-ink s7-checker" />],
  ["s7-dotted", <span key="dotted" className="block s7-dotted w-40" />],
  ["s7-frame", <span key="frame" className="block h-10 w-24 s7-frame" />],
  [
    "s7-modal-frame",
    <span key="modal" className="block h-10 w-24 s7-modal-frame">
      <span className="block size-full border-2 border-ink" />
    </span>,
  ],
] as const

export default function ThemeDemo() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h3 className="m-0 font-chrome type-chrome">16-colour palette</h3>
        <ul className="m-0 grid list-none grid-cols-4 gap-3 p-0 sm:grid-cols-8">
          {palette.map((name) => (
            <li key={name} className="flex flex-col gap-1">
              <span className="h-10 border border-ink" style={{ background: `var(--s7-${name})` }} />
              <span className="font-text type-ui">{name}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="m-0 font-chrome type-chrome">Desktop patterns (8×8 tiles)</h3>
        <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0 sm:grid-cols-7">
          {patterns.map((name) => (
            <li key={name} className="flex flex-col gap-1">
              <span
                className="h-16 border border-ink s7-desktop"
                style={{ ["--s7-desktop-pattern" as string]: `var(--s7-pattern-${name})` }}
              />
              <span className="font-text type-ui">{name}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="m-0 font-chrome type-chrome">Type</h3>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {sizes.map(([name, className]) => (
            <li key={name} className="flex items-baseline gap-4">
              <span className="w-32 shrink-0 font-text type-ui text-gray-dark">{name}</span>
              <span className={`truncate ${className}`}>The quick brown fox</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="m-0 font-chrome type-chrome">Chrome</h3>
        <ul className="m-0 flex list-none flex-wrap items-end gap-6 p-0">
          {CHROME.map(([name, swatch]) => (
            <li key={name} className="flex flex-col gap-1">
              <span className="flex h-10 items-center">{swatch}</span>
              <span className="font-text type-ui">{name}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
