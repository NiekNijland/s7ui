"use client"

import * as React from "react"

import { ControlPanel, ControlPanelSection } from "@/components/retro/control-panel"
import { ScreensaverCanvas, useScreensaver } from "@/components/retro/screensaver"
import { Button } from "@/components/ui/button"
import { useReducedMotion } from "@/hooks/use-media-query"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SCREENSAVERS, type ScreensaverLoader, type ScreensaverName } from "@/lib/screensavers"
import { cn } from "@/lib/utils"

/*
 * A small control panel for the screensaver, built on <ControlPanel> like
 * the other panels: a live preview in a little 1991 monitor with a Test
 * button, the modules as a radio group and a delay pop-up. Put it in a
 * <Window> titled with the panel's name; the heading is for screen readers.
 *
 * Inside a <ScreensaverProvider> it reads and changes the provider's
 * settings; elsewhere pass value/onValueChange and delay/onDelayChange
 * (or leave them out: the panel then keeps its own choice). The preview
 * only animates while on screen and is still under prefers-reduced-motion.
 * Test is disabled while the provider is off.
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
  /** Note under reduced motion when the provider stays off. */
  reducedMotion: string
  /** Note under reduced motion when the provider shows a still pattern. */
  reducedMotionStatic: string
}

const DEFAULT_LABELS: ScreensaverPanelLabels = {
  title: "Screensaver",
  modules: "Module",
  delay: "Start after",
  test: "Test",
  preview: "Preview of the selected screensaver",
  reducedMotion: "Off while “reduce motion” is on.",
  reducedMotionStatic: "Shows a still pattern while “reduce motion” is on.",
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
  /** Heading level of the panel title. Default 2. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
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
  headingLevel = 2,
  labels: labelsProp,
  className,
  ...props
}: ScreensaverPanelProps) {
  const Heading = `h${headingLevel}` as const
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const screensaver = useScreensaver()
  const names = Object.keys(modules)
  const providerModule = screensaver?.module
  const providerName =
    typeof providerModule === "string" ? providerModule : names.find((name) => modules[name] === providerModule)
  const [localValue, setLocalValue] = React.useState(valueProp ?? providerName ?? names[0])
  const value = valueProp ?? providerName ?? localValue
  const [localDelay, setLocalDelay] = React.useState(delayProp ?? 180000)
  const delay = delayProp ?? screensaver?.delay ?? localDelay
  const systemReduced = useReducedMotion()
  const reduced = screensaver?.reducedMotion ?? systemReduced
  const testDisabled = screensaver ? screensaver.off : !onTest
  const loader = modules[value] ?? modules[names[0]]

  const previewRef = React.useRef<HTMLDivElement>(null)
  // Without IntersectionObserver (jsdom, very old browsers) just animate.
  const [onScreen, setOnScreen] = React.useState(() => typeof IntersectionObserver === "undefined")
  React.useEffect(() => {
    const node = previewRef.current
    if (!node) return
    if (typeof IntersectionObserver === "undefined") return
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
      // A group, not a region: the window around it is already the landmark with this name.
      role="group"
      aria-label={labels.title}
      className={cn("flex w-full max-w-[420px] flex-col text-ink", className)}
      {...props}
    >
      {/* Like the other control panels, the window around it shows the name. */}
      <Heading className="sr-only">{labels.title}</Heading>
      <ControlPanel
        className="w-full"
        footer={
          screensaver?.reducedMotion
            ? screensaver?.reducedMotionMode === "static"
              ? labels.reducedMotionStatic
              : labels.reducedMotion
            : undefined
        }
      >
        <ControlPanelSection label={labels.preview} contentClassName="items-center gap-3">
          {/* A 1991 colour monitor: a deep bezel with a thicker chin, a short neck and a foot. */}
          <figure className="m-0 flex flex-col items-center">
            <div className="flex flex-col items-center border border-ink bg-paper px-3 pt-3 pb-2 shadow-s7">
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
              <div aria-hidden="true" className="mt-2 flex h-2 w-full items-center justify-end gap-1">
                <span className="h-px w-6 bg-ink" />
                <span className="size-1 border border-ink" />
              </div>
            </div>
            <div aria-hidden="true" className="h-1.5 w-12 border-x border-ink bg-paper" />
            <div aria-hidden="true" className="h-2 w-28 border border-ink bg-paper shadow-s7" />
          </figure>
          <Button
            size="sm"
            disabled={testDisabled}
            onClick={() => {
              onTest?.()
              screensaver?.start()
            }}
          >
            {labels.test}
          </Button>
        </ControlPanelSection>
        <ControlPanelSection label={labels.modules}>
          <p id={groupId} className="m-0 font-chrome type-chrome">
            {labels.modules}
          </p>
          <RadioGroup aria-labelledby={groupId} value={value} onValueChange={choose} className="gap-2">
            {names.map((name) => (
              <Label key={name}>
                <RadioGroupItem value={name} />
                {modules[name].title}
              </Label>
            ))}
          </RadioGroup>
        </ControlPanelSection>
        <ControlPanelSection label={labels.delay} contentClassName="flex-row flex-wrap items-center gap-3">
          <label htmlFor={delayId} className="font-chrome type-chrome">
            {labels.delay}
          </label>
          <NativeSelect
            id={delayId}
            size="sm"
            value={String(delay)}
            onChange={(event) => {
              const next = Number(event.target.value)
              setLocalDelay(next)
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
        </ControlPanelSection>
      </ControlPanel>
    </section>
  )
}

export { ScreensaverPanel, type ScreensaverPanelLabels, type ScreensaverPanelProps }
