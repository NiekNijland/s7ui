"use client"

import * as React from "react"

import { pixelIconGroups, type PixelIconEntry } from "@/components/demos/pixel-icons-catalog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import * as PixelIcons from "@/components/ui/pixel-icons"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const iconsByName = PixelIcons as unknown as Record<string, React.ComponentType<PixelIcons.IconProps>>

const total = pixelIconGroups.reduce((sum, group) => sum + group.icons.length, 0)

/** Lower case, letters and digits only: "Trash2Icon", "trash-2" and "trash 2" all become "trash2". */
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "")

function matches(entry: PixelIconEntry, query: string) {
  if (!query) return true
  return [entry.name, ...entry.aliases, ...entry.lucide].some((name) =>
    normalize(name.replace(/Icon$/, "")).includes(query),
  )
}

/* Every icon by group, at 1× and 4×, with a button that copies its import name. Search by name or Lucide name. */
export default function PixelIconsDemo() {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState("")
  const id = React.useId()
  const q = normalize(query.replace(/icon$/i, ""))
  const groups = pixelIconGroups
    .map((group) => ({ ...group, icons: group.icons.filter((entry) => matches(entry, q)) }))
    .filter((group) => group.icons.length > 0)
  const shown = groups.reduce((sum, group) => sum + group.icons.length, 0)
  const lucideRows = groups.flatMap((group) =>
    group.icons.flatMap((entry) => entry.lucide.map((lucide) => ({ lucide, name: entry.name }))),
  )

  async function copy(name: string) {
    try {
      await navigator.clipboard.writeText(name)
      setStatus(`Copied ${name}`)
    } catch {
      setStatus(`Could not copy ${name}`)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-search`}>Find an icon</Label>
        <Input
          id={`${id}-search`}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name or Lucide name, e.g. trash-2"
          aria-describedby={`${id}-count`}
          className="max-w-80"
        />
        <p id={`${id}-count`} className="font-text type-ui text-gray-dark" aria-live="polite">
          {shown === total ? `${total} icons` : `${shown} of ${total} icons`}
        </p>
        <p role="status" className="min-h-4 font-text type-ui">
          {status}
        </p>
      </div>

      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`${id}-${group.id}`} className="flex flex-col gap-3">
          <h3 id={`${id}-${group.id}`} className="font-chrome type-chrome">
            {group.title} ({group.icons.length})
          </h3>
          <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {group.icons.map((entry) => {
              const Icon = iconsByName[entry.name]
              return (
                <li key={entry.name} className="flex flex-col items-center gap-2 border border-ink p-3">
                  <span className="flex h-12 items-center gap-4">
                    <Icon />
                    <Icon scale={4} />
                  </span>
                  <Button size="sm" onClick={() => copy(entry.name)} aria-label={`Copy ${entry.name}`}>
                    <Icon />
                    {entry.name}
                  </Button>
                  <p className="m-0 text-center font-text type-ui text-gray-dark">
                    {entry.size}
                    {entry.lucide.length > 0 && ` · lucide ${entry.lucide.join(", ")}`}
                    {entry.aliases.length > 0 && ` · also ${entry.aliases.join(", ")}`}
                  </p>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      {lucideRows.length > 0 && (
        <details className="flex flex-col gap-2">
          <summary className="cursor-default font-chrome type-chrome">Lucide names ({lucideRows.length})</summary>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lucide</TableHead>
                <TableHead>s7ui</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lucideRows.map((row) => (
                <TableRow key={`${row.lucide}-${row.name}`}>
                  <TableCell className="font-mono text-xs">{row.lucide}</TableCell>
                  <TableCell className="font-mono text-xs">{row.name}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </details>
      )}
    </div>
  )
}
