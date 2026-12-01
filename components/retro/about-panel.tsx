import type * as React from "react"

import { cn } from "@/lib/utils"

/*
 * "About This Macintosh"-style panel content. Put it in a <Window>.
 *
 * A header with a big icon and the version, a summary ("Total Memory",
 * "Largest Unused Block"), then one row per item: small icon, name, size
 * and a horizontal bar (1px frame, gray-dark fill).
 *
 * Everything is data: pass real numbers. The bar shows `used / size` when
 * `used` is given, otherwise the item's size relative to the largest item.
 * Labels and number formatting can be replaced (e.g. for another language).
 */

type AboutPanelItem = {
  /** Key for the row; defaults to the index. */
  id?: string
  name: React.ReactNode
  /** 16×16 icon. */
  icon?: React.ReactNode
  /** Size in the panel's unit (K by default). */
  size: number
  /** Part of `size` in use; fills the bar. */
  used?: number
}

type AboutPanelLabels = {
  totalMemory: React.ReactNode
  largestUnusedBlock: React.ReactNode
  /** Column headers, read by screen readers. */
  name: string
  size: string
  usage: string
  /** Screen-reader text for a bar with `used`, e.g. "1,024K of 4,096K in use". */
  inUse: (used: string, size: string) => string
}

const DEFAULT_LABELS: AboutPanelLabels = {
  totalMemory: "Total Memory:",
  largestUnusedBlock: "Largest Unused Block:",
  name: "Name",
  size: "Size",
  usage: "Usage",
  inUse: (used, size) => `${used} of ${size} in use`,
}

type AboutPanelProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Big icon (32×32 at scale 2, or 64×64) top-left. */
  icon?: React.ReactNode
  /** Main line, e.g. a product name and version. */
  title: React.ReactNode
  /** Smaller line under the title, e.g. a build or copyright. */
  version?: React.ReactNode
  totalMemory?: number
  largestUnusedBlock?: number
  items: readonly AboutPanelItem[]
  /** Formats every number. Default: "4,096K". */
  formatSize?: (value: number) => string
  /** Locale for the default formatter. */
  locale?: string
  unit?: string
  labels?: Partial<AboutPanelLabels>
}

function AboutPanel({
  icon,
  title,
  version,
  totalMemory,
  largestUnusedBlock,
  items,
  formatSize,
  locale = "en-US",
  unit = "K",
  labels: labelsProp,
  className,
  ...props
}: AboutPanelProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const number = new Intl.NumberFormat(locale)
  const format = formatSize ?? ((value: number) => `${number.format(value)}${unit}`)
  const largest = Math.max(1, ...items.map((item) => item.size))

  return (
    <div data-slot="about-panel" className={cn("flex flex-col font-text type-ui text-ink", className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          {icon && (
            <div aria-hidden="true" className="grid shrink-0 place-items-center">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <p className="m-0 font-chrome type-chrome">{title}</p>
            {version && <p className="m-0 text-gray-dark">{version}</p>}
          </div>
        </div>
        {(totalMemory !== undefined || largestUnusedBlock !== undefined) && (
          <dl className="m-0 grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5">
            {totalMemory !== undefined && (
              <>
                <dt className="font-chrome type-chrome">{labels.totalMemory}</dt>
                <dd className="m-0 text-right tabular-nums">{format(totalMemory)}</dd>
              </>
            )}
            {largestUnusedBlock !== undefined && (
              <>
                <dt className="font-chrome type-chrome">{labels.largestUnusedBlock}</dt>
                <dd className="m-0 text-right tabular-nums">{format(largestUnusedBlock)}</dd>
              </>
            )}
          </dl>
        )}
      </div>

      <table className="w-full border-collapse border-t border-ink">
        <thead className="sr-only">
          <tr>
            <th scope="col">{labels.name}</th>
            <th scope="col">{labels.size}</th>
            <th scope="col">{labels.usage}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const ratio = item.used !== undefined ? item.used / Math.max(1, item.size) : item.size / largest
            const percent = Math.round(Math.max(0, Math.min(1, ratio)) * 100)
            return (
              <tr key={item.id ?? index}>
                <th scope="row" className="py-1 pr-3 pl-4 text-left font-normal">
                  <span className="flex min-w-0 items-center gap-2">
                    {item.icon && (
                      <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                        {item.icon}
                      </span>
                    )}
                    <span className="min-w-0 truncate">{item.name}</span>
                  </span>
                </th>
                <td className="py-1 pr-3 text-right whitespace-nowrap tabular-nums">{format(item.size)}</td>
                <td className="w-[40%] py-1 pr-4">
                  <span aria-hidden="true" className="block h-3 border border-ink bg-paper">
                    <span className="block h-full bg-(--s7-progress-fill)" style={{ width: `${percent}%` }} />
                  </span>
                  {item.used !== undefined && (
                    <span className="sr-only">{labels.inUse(format(item.used), format(item.size))}</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export { AboutPanel, type AboutPanelProps, type AboutPanelItem, type AboutPanelLabels }
