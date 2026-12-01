"use client"

import * as React from "react"

import { ScreensaverCanvas, useScreensaver } from "@/components/retro/screensaver"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SCREENSAVERS, type ScreensaverLoader, type ScreensaverName } from "@/lib/screensavers"
import { cn } from "@/lib/utils"

/*
 * A small control panel for the screensaver: a live preview in a little
 * monitor, the modules as a radio group, a delay pop-up and a Test button.
 *
 * Inside a <ScreensaverProvider> it reads and changes the provider's
 * settings; elsewhere pass value/onValueChange and delay/onDelayChange.
 * The preview only animates while on screen and is still under
 * prefers-reduced-motion.
 */

const DEFAULT_DELAYS = [
  { value: 60000, label: "1 minute" },
  { value: 180000, label: "3 minutes" },
  { value: 300000, label: "5 minutes" },
  { value: 600000, label: "10 minutes" },
  { value: 1800000, label: "30 minutes" },
  { value: 0, label: "Never" },
]

type ScreensaverPanelLabels = {
  title: string
  modules: string
  delay: string
  test: string
  preview: string
  reducedMotion: string
}

const DEFAULT_LABELS: ScreensaverPanelLabels = {
  title: "Screensaver",
  modules: "Module",
  delay: "Start after",
  test: "Test",
  preview: "Preview of the selected screensaver",
  reducedMotion: "Off while “reduce motion” is on.",
}

type ScreensaverPanelProps = Omit<React.ComponentProps<"section">, "onChange"> & {
  /** Modules to offer; defaults to the built-ins. */
  modules?: Record<string, ScreensaverLoader>
  value?: string
  onValueChange?: (value: string) => void
  delay?: number
  onDelayChange?: (delay: number) => void
  delays?: readonly { value: number; label: string }[]
  /** Called by Test when there is no provider. */
  onTest?: () => void
  labels?: Partial<ScreensaverPanelLabels>
}

function ScreensaverPanel({
  modules = SCREENSAVERS,
  value: valueProp,
  onValueChange,
  delay: delayProp,
  onDelayChange,
  delays = DEFAULT_DELAYS,
  onTest,
  labels: labelsProp,
  className,
  ...props
}: ScreensaverPanelProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const screensaver = useScreensaver()
  const names = Object.keys(modules)
  const providerModule = screensaver?.module
  const providerName =
    typeof providerModule === "string" ? providerModule : names.find((name) => modules[name] === providerModule)
  const [localValue, setLocalValue] = React.useState(valueProp ?? providerName ?? names[0])
  const value = valueProp ?? providerName ?? localValue
  const delay = delayProp ?? screensaver?.delay ?? 180000
  const reduced = screensaver?.reducedMotion ?? false
  const loader = modules[value] ?? modules[names[0]]

  const previewRef = React.useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = React.useState(false)
  React.useEffect(() => {
    const node = previewRef.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const groupId = React.useId()
  const delayId = React.useId()

  const choose = (next: string) => {
    setLocalValue(next)
    onValueChange?.(next)
    screensaver?.setModule(modules === SCREENSAVERS ? (next as ScreensaverName) : modules[next])
  }

  return (
    <section
      data-slot="screensaver-panel"
      aria-label={labels.title}
      className={cn("flex w-full max-w-[420px] flex-col s7-frame text-ink", className)}
      {...props}
    >
      <h2 className="m-0 border-b border-ink px-3 py-0.5 text-center font-chrome type-chrome">{labels.title}</h2>
      <div className="flex flex-wrap gap-4 p-3">
        {/* A little monitor around the live preview. */}
        <figure className="m-0 flex flex-col items-center">
          <div className="border border-ink bg-paper p-1.5 shadow-s7">
            <div ref={previewRef} className="border border-ink" role="img" aria-label={labels.preview}>
              <ScreensaverCanvas
                key={value}
                module={loader}
                scale={1}
                still={reduced}
                paused={!onScreen}
                seed={7}
                className="h-[96px] w-[144px]"
              />
            </div>
          </div>
          <div aria-hidden="true" className="h-1.5 w-10 border-x border-ink bg-paper" />
          <div aria-hidden="true" className="h-1 w-20 border border-ink bg-paper" />
        </figure>

        <div className="flex min-w-40 flex-1 flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <span id={groupId} className="font-text type-ui text-gray-dark">
              {labels.modules}
            </span>
            <RadioGroup aria-labelledby={groupId} value={value} onValueChange={choose} className="gap-2">
              {names.map((name) => (
                <Label key={name} className="font-text type-ui font-normal">
                  <RadioGroupItem value={name} />
                  {modules[name].title}
                </Label>
              ))}
            </RadioGroup>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={delayId} className="font-text type-ui text-gray-dark">
              {labels.delay}
            </label>
            <NativeSelect
              id={delayId}
              size="sm"
              value={String(delay)}
              onChange={(event) => {
                const next = Number(event.target.value)
                onDelayChange?.(next)
                screensaver?.setDelay(next)
              }}
            >
              {delays.map((option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          {reduced && <p className="m-0 font-text type-ui text-gray-dark">{labels.reducedMotion}</p>}
          <Button
            size="sm"
            className="self-start"
            onClick={() => {
              onTest?.()
              screensaver?.start()
            }}
          >
            {labels.test}
          </Button>
        </div>
      </div>
    </section>
  )
}

export { ScreensaverPanel, type ScreensaverPanelLabels, type ScreensaverPanelProps }
