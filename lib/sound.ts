/*
 * An opt-in alert-sound synth. Every voice is synthesised with WebAudio
 * (oscillators, noise and filters), so there are no samples to license:
 * the sounds are original and only "in the spirit of" an early-'90s
 * alert beep.
 *
 * - Off by default. Settings ({ enabled, volume 0–7, voice }) persist in
 *   localStorage under "s7ui:sound".
 * - The AudioContext is created lazily, and only after the page has seen a
 *   user gesture (browsers refuse to start audio before one anyway).
 * - Every beep also dispatches a window CustomEvent "s7ui:beep", so a
 *   page can flash something and an alert is never sound-only. Volume 0
 *   means "flash only", as it did on the real thing.
 */

type SoundVoiceName = "chirp" | "clonk" | "ping" | "wood" | "zap" | "drip"

type SoundSettings = {
  /** Play sounds at all. Defaults to false: sound is opt-in. */
  enabled: boolean
  /** 0 (flash only) to 7 (loudest). */
  volume: number
  /** The alert voice that beep() plays. */
  voice: SoundVoiceName
}

type SoundVoice = {
  /** Display name (English); the Sound panel can override it. */
  title: string
  /** Schedules the sound on `ctx`, into `out`, starting at `at`. Returns its length in seconds. */
  play: (ctx: AudioContext, out: AudioNode, at: number) => number
}

type BeepDetail = {
  /** The voice that was asked for. */
  voice: SoundVoiceName
  /** Whether a sound was actually played (false when off, muted or blocked). */
  audible: boolean
}

const SOUND_STORAGE_KEY = "s7ui:sound"
const SOUND_CHANGE_EVENT = "s7ui:sound-change"
const BEEP_EVENT = "s7ui:beep"
const MAX_VOLUME = 7

const DEFAULT_SOUND_SETTINGS: SoundSettings = { enabled: false, volume: 4, voice: "chirp" }

/* ---------------------------------------------------------------- voices */

/** Attack/decay envelope on a fresh gain node. */
function envelope(ctx: AudioContext, out: AudioNode, at: number, peak: number, attack: number, decay: number) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay)
  gain.connect(out)
  return gain
}

function oscillator(ctx: AudioContext, type: OscillatorType, frequency: number, at: number) {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, at)
  return osc
}

let noiseBuffer: AudioBuffer | null = null

/** A short buffer of white noise, made once per page. */
function noise(ctx: AudioContext) {
  if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
    const length = Math.floor(ctx.sampleRate * 0.25)
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    // A fixed linear congruential sequence: the same "wood" every time.
    let seed = 0x5eed
    for (let i = 0; i < length; i += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      data[i] = (seed / 0x3fffffff - 1) * 0.9
    }
  }
  const source = ctx.createBufferSource()
  source.buffer = noiseBuffer
  return source
}

const SOUND_VOICES: Record<SoundVoiceName, SoundVoice> = {
  /* Two quick square-wave blips, the second a fourth higher. */
  chirp: {
    title: "Chirp",
    play(ctx, out, at) {
      const blips: [number, number][] = [
        [0, 1320],
        [0.07, 1760],
      ]
      for (const [offset, frequency] of blips) {
        const start = at + offset
        const gain = envelope(ctx, out, start, 0.22, 0.004, 0.05)
        const osc = oscillator(ctx, "square", frequency, start)
        osc.connect(gain)
        osc.start(start)
        osc.stop(start + 0.06)
      }
      return 0.14
    },
  },
  /* A low sine whose pitch drops, with a soft triangle overtone. */
  clonk: {
    title: "Clonk",
    play(ctx, out, at) {
      const gain = envelope(ctx, out, at, 0.9, 0.005, 0.22)
      const body = oscillator(ctx, "sine", 240, at)
      body.frequency.exponentialRampToValueAtTime(96, at + 0.2)
      const knock = oscillator(ctx, "triangle", 720, at)
      knock.frequency.exponentialRampToValueAtTime(300, at + 0.05)
      const knockGain = envelope(ctx, out, at, 0.18, 0.002, 0.05)
      body.connect(gain)
      knock.connect(knockGain)
      body.start(at)
      knock.start(at)
      body.stop(at + 0.24)
      knock.stop(at + 0.06)
      return 0.24
    },
  },
  /* A two-operator FM bell: the modulation fades faster than the tone. */
  ping: {
    title: "Ping",
    play(ctx, out, at) {
      const carrier = oscillator(ctx, "sine", 1046.5, at)
      const modulator = oscillator(ctx, "sine", 1046.5 * 1.41, at)
      const depth = ctx.createGain()
      depth.gain.setValueAtTime(900, at)
      depth.gain.exponentialRampToValueAtTime(1, at + 0.5)
      modulator.connect(depth)
      depth.connect(carrier.frequency)
      const gain = envelope(ctx, out, at, 0.35, 0.003, 0.85)
      carrier.connect(gain)
      carrier.start(at)
      modulator.start(at)
      carrier.stop(at + 0.9)
      modulator.stop(at + 0.9)
      return 0.9
    },
  },
  /* Two noise bursts through band-pass filters, like a woodblock. */
  wood: {
    title: "Wood",
    play(ctx, out, at) {
      const hits: [number, number][] = [
        [0, 1150],
        [0.09, 820],
      ]
      for (const [offset, frequency] of hits) {
        const start = at + offset
        const source = noise(ctx)
        const band = ctx.createBiquadFilter()
        band.type = "bandpass"
        band.frequency.setValueAtTime(frequency, start)
        band.Q.setValueAtTime(14, start)
        const gain = envelope(ctx, out, start, 3.2, 0.002, 0.07)
        source.connect(band)
        band.connect(gain)
        source.start(start)
        source.stop(start + 0.08)
      }
      return 0.18
    },
  },
  /* A sawtooth sweeping down through a closing low-pass filter. */
  zap: {
    title: "Zap",
    play(ctx, out, at) {
      const osc = oscillator(ctx, "sawtooth", 2400, at)
      osc.frequency.exponentialRampToValueAtTime(70, at + 0.26)
      const low = ctx.createBiquadFilter()
      low.type = "lowpass"
      low.frequency.setValueAtTime(5000, at)
      low.frequency.exponentialRampToValueAtTime(400, at + 0.26)
      const gain = envelope(ctx, out, at, 0.2, 0.004, 0.26)
      osc.connect(low)
      low.connect(gain)
      osc.start(at)
      osc.stop(at + 0.28)
      return 0.28
    },
  },
  /* A sine that rises quickly, like a drop landing in water. */
  drip: {
    title: "Drip",
    play(ctx, out, at) {
      const osc = oscillator(ctx, "sine", 520, at)
      osc.frequency.exponentialRampToValueAtTime(1500, at + 0.07)
      const gain = envelope(ctx, out, at, 0.5, 0.003, 0.12)
      osc.connect(gain)
      osc.start(at)
      osc.stop(at + 0.14)
      return 0.14
    },
  },
}

const SOUND_VOICE_NAMES = Object.keys(SOUND_VOICES) as SoundVoiceName[]

function isSoundVoice(value: unknown): value is SoundVoiceName {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(SOUND_VOICES, value)
}

/* -------------------------------------------------------------- settings */

function clampVolume(volume: number) {
  return Number.isFinite(volume) ? Math.max(0, Math.min(MAX_VOLUME, Math.round(volume))) : DEFAULT_SOUND_SETTINGS.volume
}

function normalizeSettings(value: unknown): SoundSettings {
  const raw = (value && typeof value === "object" ? value : {}) as Partial<Record<keyof SoundSettings, unknown>>
  return {
    enabled: raw.enabled === true,
    volume: typeof raw.volume === "number" ? clampVolume(raw.volume) : DEFAULT_SOUND_SETTINGS.volume,
    voice: isSoundVoice(raw.voice) ? raw.voice : DEFAULT_SOUND_SETTINGS.voice,
  }
}

let cachedRaw: string | null | undefined
let cachedSettings: SoundSettings = DEFAULT_SOUND_SETTINGS

/**
 * The saved settings, or the defaults (sound off). Returns the same object
 * until the stored value changes, so it is safe for useSyncExternalStore.
 */
function readSoundSettings(): SoundSettings {
  if (typeof window === "undefined") return DEFAULT_SOUND_SETTINGS
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(SOUND_STORAGE_KEY)
  } catch {
    raw = null
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try {
      cachedSettings = raw ? normalizeSettings(JSON.parse(raw)) : DEFAULT_SOUND_SETTINGS
    } catch {
      cachedSettings = DEFAULT_SOUND_SETTINGS
    }
  }
  return cachedSettings
}

/** Saves (part of) the settings and tells every subscriber. */
function writeSoundSettings(patch: Partial<SoundSettings>) {
  if (typeof window === "undefined") return
  const next = normalizeSettings({ ...readSoundSettings(), ...patch })
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage unavailable: keep the value for this page only.
    cachedRaw = JSON.stringify(next)
    cachedSettings = next
  }
  window.dispatchEvent(new Event(SOUND_CHANGE_EVENT))
}

/** Calls `onChange` when the settings change (this tab or another). */
function subscribeSoundSettings(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener(SOUND_CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(SOUND_CHANGE_EVENT, onChange)
  }
}

/* ----------------------------------------------------------------- audio */

let context: AudioContext | null = null

type AudioContextConstructor = typeof AudioContext

function hasUserGesture() {
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
  // Browsers without the API: assume a gesture (play() is called from one in practice).
  return activation ? activation.hasBeenActive : true
}

/**
 * The shared AudioContext, created on first use after a user gesture.
 * `null` on the server, without WebAudio, or before any gesture.
 */
function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (context) return context
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext ??
    null
  if (!Ctor || !hasUserGesture()) return null
  try {
    context = new Ctor()
  } catch {
    return null
  }
  return context
}

/** Volume step (0–7) to gain: a squared curve, so the steps sound even. */
function volumeToGain(volume: number) {
  const step = clampVolume(volume) / MAX_VOLUME
  return step * step * 0.6
}

/**
 * Plays one voice now, whatever the saved settings say (the Sound panel
 * uses it for previews). Returns false when nothing could be played.
 */
function playVoice(voice: SoundVoiceName, volume: number): boolean {
  const gain = volumeToGain(volume)
  if (gain <= 0) return false
  const ctx = getAudioContext()
  if (!ctx) return false
  if (ctx.state === "suspended") void ctx.resume().catch(() => {})
  const master = ctx.createGain()
  master.gain.setValueAtTime(gain, ctx.currentTime)
  master.connect(ctx.destination)
  const length = (SOUND_VOICES[voice] ?? SOUND_VOICES.chirp).play(ctx, master, ctx.currentTime + 0.01)
  window.setTimeout(() => master.disconnect(), (length + 0.2) * 1000)
  return true
}

/**
 * The alert: plays `voice` (or the saved voice) when sound is enabled and
 * the volume is above 0, and always dispatches "s7ui:beep" for a visual
 * flash. `override` replaces saved settings for this one beep (the Sound
 * panel previews with its own, possibly unsaved, values).
 */
function beep(voice?: SoundVoiceName, override?: Partial<SoundSettings>): BeepDetail {
  if (typeof window === "undefined") return { voice: voice ?? DEFAULT_SOUND_SETTINGS.voice, audible: false }
  const settings = override ? normalizeSettings({ ...readSoundSettings(), ...override }) : readSoundSettings()
  const name = voice && isSoundVoice(voice) ? voice : settings.voice
  const audible = settings.enabled ? playVoice(name, settings.volume) : false
  const detail: BeepDetail = { voice: name, audible }
  window.dispatchEvent(new CustomEvent<BeepDetail>(BEEP_EVENT, { detail }))
  return detail
}

/** Calls `listener` on every beep. Returns the unsubscribe function. */
function onBeep(listener: (detail: BeepDetail) => void) {
  const handler = (event: Event) => listener((event as CustomEvent<BeepDetail>).detail)
  window.addEventListener(BEEP_EVENT, handler)
  return () => window.removeEventListener(BEEP_EVENT, handler)
}

export {
  SOUND_VOICES,
  SOUND_VOICE_NAMES,
  SOUND_STORAGE_KEY,
  BEEP_EVENT,
  MAX_VOLUME,
  DEFAULT_SOUND_SETTINGS,
  isSoundVoice,
  readSoundSettings,
  writeSoundSettings,
  subscribeSoundSettings,
  getAudioContext,
  playVoice,
  beep,
  onBeep,
  type SoundVoiceName,
  type SoundVoice,
  type SoundSettings,
  type BeepDetail,
}
