"use client"

import * as React from "react"

import {
  beep as playBeep,
  DEFAULT_SOUND_SETTINGS,
  getAudioContext,
  onBeep,
  readSoundSettings,
  subscribeSoundSettings,
  writeSoundSettings,
  type BeepDetail,
  type SoundSettings,
  type SoundVoiceName,
} from "@/lib/sound"

/*
 * React side of lib/sound.
 *
 *   const beep = useBeep()
 *   <Button onClick={() => beep()}>Delete</Button>
 *
 * beep(voice?) plays the saved alert voice when sound is enabled (it is
 * off until the user turns it on) and always dispatches the window event
 * "s7ui:beep"; useBeepFlash() turns that event into a short flash so an
 * alert is never sound-only.
 */

/** The saved sound settings and a setter that persists them. Defaults (sound off) on the server. */
function useSoundSettings() {
  const settings = React.useSyncExternalStore(subscribeSoundSettings, readSoundSettings, () => DEFAULT_SOUND_SETTINGS)
  const update = React.useCallback((patch: Partial<SoundSettings>) => writeSoundSettings(patch), [])
  return [settings, update] as const
}

/**
 * Returns a stable `beep(voice?)`. While sound is enabled it also creates
 * the AudioContext on the next pointer or key press, so a later beep that
 * is not itself inside a gesture (say, after a failed save) can play.
 */
function useBeep() {
  const [settings] = useSoundSettings()

  React.useEffect(() => {
    if (!settings.enabled) return
    // pointerdown is not a user activation on touch screens, so listen for
    // the gestures that are (pointerup, click, keydown) and keep listening
    // until a running context exists.
    const events = ["pointerup", "click", "keydown"] as const
    const remove = () => events.forEach((type) => window.removeEventListener(type, prime, { capture: true }))
    function prime() {
      const ctx = getAudioContext()
      if (!ctx) return
      if (ctx.state === "suspended") void ctx.resume().catch(() => {})
      remove()
    }
    events.forEach((type) => window.addEventListener(type, prime, { capture: true }))
    return remove
  }, [settings.enabled])

  return React.useCallback((voice?: SoundVoiceName): BeepDetail => playBeep(voice), [])
}

/**
 * True for `duration` ms after every beep (from any component). Use it to
 * invert a menu bar or frame, e.g. `data-flash={flashing}`. A single
 * short flash, so it is safe under prefers-reduced-motion.
 */
function useBeepFlash(duration = 160) {
  const [flashing, setFlashing] = React.useState(false)

  React.useEffect(() => {
    let timer: number | undefined
    const off = onBeep(() => {
      window.clearTimeout(timer)
      setFlashing(true)
      timer = window.setTimeout(() => setFlashing(false), duration)
    })
    return () => {
      off()
      window.clearTimeout(timer)
    }
  }, [duration])

  return flashing
}

export { useBeep, useBeepFlash, useSoundSettings }
