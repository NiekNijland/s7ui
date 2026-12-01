"use client"

import * as React from "react"

import {
  CardBackground,
  CardButton,
  CardNavPalette,
  CardStack,
  StackCard,
  type CardEffect,
} from "@/components/retro/card-stack"
import { ApplicationIcon, DocumentIcon, FolderIcon, MailIcon } from "@/components/retro/icons"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

const EFFECTS: CardEffect[] = ["dissolve", "wipe-left", "wipe-right", "iris-open", "barn-door", "none"]

export default function CardStackDemo() {
  const [effect, setEffect] = React.useState<CardEffect>("dissolve")
  const [log, setLog] = React.useState("Use ← and → inside the stack, or the palette.")
  const effectId = React.useId()

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex items-center gap-2">
        <Label htmlFor={effectId}>Visual effect</Label>
        <NativeSelect
          id={effectId}
          size="sm"
          value={effect}
          onChange={(event) => setEffect(event.target.value as CardEffect)}
        >
          {EFFECTS.map((name) => (
            <NativeSelectOption key={name} value={name}>
              {name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <CardStack
        label="Case studies"
        effect={effect}
        syncHash
        onNavigate={({ to, index, total }) => setLog(`Now on “${to}” (${index + 1} of ${total}).`)}
      >
        <CardBackground title="Case studies" />

        <StackCard id="overview" title="Selected work">
          <p className="m-0 font-text type-ui">
            Four small projects, one card each. Every card has its own link: try reloading with #weather-kiosk in the
            address bar.
          </p>
          <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 font-text type-ui">
            <li className="flex items-center gap-2">
              <FolderIcon size={16} /> Library catalogue
            </li>
            <li className="flex items-center gap-2">
              <ApplicationIcon size={16} /> Weather kiosk
            </li>
            <li className="flex items-center gap-2">
              <DocumentIcon size={16} /> Recipe cards
            </li>
            <li className="flex items-center gap-2">
              <MailIcon size={16} /> Newsletter
            </li>
          </ul>
          <div className="mt-auto flex gap-3">
            <CardButton go="next" variant="default">
              Begin
            </CardButton>
            <CardButton go="contact" effect="iris-open">
              Contact
            </CardButton>
          </div>
        </StackCard>

        <StackCard id="library" title="Library catalogue">
          <p className="m-0 font-text type-ui">
            A search screen for a neighbourhood library: one field, big results, and a printable shelf slip for every
            book.
          </p>
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-text type-ui">
            <dt className="text-gray-dark">Role</dt>
            <dd className="m-0">Design and front end</dd>
            <dt className="text-gray-dark">Result</dt>
            <dd className="m-0">Searches finished 2× more often</dd>
          </dl>
        </StackCard>

        <StackCard id="weather-kiosk" title="Weather kiosk">
          <p className="m-0 font-text type-ui">
            A wall display for a harbour office. Readable from five metres, updates every ten minutes, works offline.
          </p>
          <div className="mt-auto">
            <CardButton go="first" effect="barn-door">
              Back to the start
            </CardButton>
          </div>
        </StackCard>

        <StackCard id="recipes" title="Recipe cards">
          <p className="m-0 font-text type-ui">
            Printable recipe cards from a plain text file. Each card fits a 4×6 index card and scales servings on the
            fly.
          </p>
        </StackCard>

        <StackCard id="contact" title="Say hello">
          <p className="m-0 font-text type-ui">Write to hello@example.com. Replies within a few days.</p>
          <div className="mt-auto">
            <CardButton go="first">Start over</CardButton>
          </div>
        </StackCard>

        <CardNavPalette />
      </CardStack>

      <p className="m-0 font-text type-ui text-gray-dark" aria-hidden="true">
        {log}
      </p>
    </div>
  )
}
