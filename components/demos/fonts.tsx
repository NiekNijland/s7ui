const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
const LOWER = "abcdefghijklmnopqrstuvwxyz"
const DIGITS = "0123456789"
const PUNCTUATION = "!?.,:;'\"()[]{}<>/\\|-_+=*&%$#@~^`…“”‘’"

const CHROME_SIZES = [
  { className: "type-chrome", label: "type-chrome · 12/16" },
  { className: "type-chrome-2x", label: "type-chrome-2x · 24/32" },
  { className: "type-chrome-3x", label: "type-chrome-3x · 36/48" },
  { className: "type-chrome-4x", label: "type-chrome-4x · 48/64" },
]

export default function FontsDemo() {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-1">
        <p className="m-0 font-text type-ui text-gray-dark">s7 Chrome: titles, menus, buttons, alert text</p>
        <p className="m-0 font-chrome type-chrome">{UPPER}</p>
        <p className="m-0 font-chrome type-chrome">{LOWER}</p>
        <p className="m-0 font-chrome type-chrome">
          {DIGITS} {PUNCTUATION}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        {CHROME_SIZES.map((size) => (
          <div key={size.className} className="flex flex-col">
            <p className="m-0 font-text type-ui text-gray-dark">{size.label}</p>
            <p className={`m-0 truncate font-chrome ${size.className}`}>Welcome 1991</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-1">
        <p className="m-0 font-text type-ui text-gray-dark">
          s7 Text: lists, headers, Get Info, small UI text (type-ui · 12/16)
        </p>
        <p className="m-0 font-text type-ui">{UPPER}</p>
        <p className="m-0 font-text type-ui">{LOWER}</p>
        <p className="m-0 font-text type-ui">
          {DIGITS} {PUNCTUATION}
        </p>
        <p className="m-0 font-text type-ui">The quick brown fox jumps over the lazy dog.</p>
      </section>
    </div>
  )
}
