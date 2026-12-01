#!/usr/bin/env node
// Builds the s7ui bitmap fonts from their text sources.
//
//   node scripts/build-fonts.mjs            -> public/fonts/*.woff2 + *.ttf and
//                                              fonts/s7-fonts.css (self-contained
//                                              @font-face rules, woff2 inlined)
//   node scripts/build-fonts.mjs --check    -> parse and validate only
//
// Sources live in fonts/src/*.txt (format documented at the top of each file
// and in fonts/README.md). Every lit pixel becomes part of a TrueType outline:
// the pixel region is traced into rectilinear contours (outer contours
// clockwise, holes counter-clockwise), so neighbouring pixels share edges and
// never leave hairline seams. One font pixel = 100 font units and
// unitsPerEm = 1200, so at font-size 12px one pixel is exactly 1 CSS px.
//
// No dependencies: the sfnt tables are written by hand below and WOFF2 uses
// the Brotli encoder that ships with Node (node:zlib). Output is
// byte-for-byte reproducible.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { brotliCompressSync, constants as zc } from "node:zlib"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const FONTS = [
  { src: "fonts/src/s7-chrome.txt", out: "public/fonts/s7-chrome" },
  { src: "fonts/src/s7-text.txt", out: "public/fonts/s7-text" },
]
// Registry items cannot carry binary files, so the installable CSS inlines
// the woff2 data (a few KB each) instead of pointing at /fonts/*.woff2.
const INLINE_CSS = "fonts/s7-fonts.css"
const UNIT = 100 // font units per pixel
const CHECK_ONLY = process.argv.includes("--check")
// Fixed timestamp keeps builds reproducible (2026-01-01T00:00:00Z).
const TIMESTAMP = Date.UTC(2026, 0, 1) / 1000

// ---------------------------------------------------------------------------
// Source parsing

function fail(file, line, msg) {
  throw new Error(`${file}:${line}: ${msg}`)
}

function parseCodepointToken(tok) {
  return /^U\+[0-9A-Fa-f]{4,6}$/.test(tok) ? parseInt(tok.slice(2), 16) : null
}

function parseSource(file) {
  const text = readFileSync(join(root, file), "utf8")
  const lines = text.split(/\r?\n/)
  const meta = {}
  const glyphs = []
  const kerns = []
  let cur = null

  const finish = () => {
    if (!cur) return
    const g = cur
    cur = null
    if (g.compose) {
      if (g.rows.length) fail(file, g.line, "a compose= glyph cannot also have pixel rows")
      glyphs.push(g)
      return
    }
    // Without a baseline marker the bottom row sits on the baseline; y=N
    // raises (or with a negative N lowers) the whole bitmap.
    const markerIdx = g.rows.findIndex((r) => /^-+$/.test(r.text))
    const above = markerIdx < 0 ? g.rows : g.rows.slice(0, markerIdx)
    const below = markerIdx < 0 ? [] : g.rows.slice(markerIdx + 1)
    const yShift = Number(g.props.y ?? 0)
    if (!Number.isInteger(yShift)) fail(file, g.line, "y= must be an integer")
    if (below.some((r) => /^-+$/.test(r.text))) fail(file, g.line, "more than one baseline marker")
    const all = [...above, ...below]
    const width = all.reduce((w, r) => Math.max(w, r.text.length), 0)
    for (const r of all) {
      if (!/^[#.]*$/.test(r.text)) fail(file, r.line, `pixel rows may only contain '#' and '.': "${r.text}"`)
      if (r.text.length !== width) fail(file, r.line, `row width ${r.text.length} differs from ${width}`)
    }
    // pixels as [x, y] with y = row bottom in pixels above the baseline
    const pixels = []
    above.forEach((r, i) => {
      const y = above.length - 1 - i + yShift
      for (let x = 0; x < r.text.length; x++) if (r.text[x] === "#") pixels.push([x, y])
    })
    below.forEach((r, i) => {
      const y = -1 - i + yShift
      for (let x = 0; x < r.text.length; x++) if (r.text[x] === "#") pixels.push([x, y])
    })
    g.width = width
    g.pixels = pixels
    delete g.rows
    glyphs.push(g)
  }

  lines.forEach((raw, i) => {
    const ln = i + 1
    const line = raw.replace(/\s+$/, "")
    if (line.startsWith("//")) return
    if (line === "") {
      finish()
      return
    }
    const first = line.split(/\s+/)[0]
    const cp = parseCodepointToken(first)
    if (cp !== null || /^@[A-Za-z0-9_.-]+$/.test(first)) {
      finish()
      // header: U+0041 A key=value ...   or   @name key=value ...
      const tokens = line.split(/\s+/)
      const g = { line: ln, rows: [], props: {} }
      if (cp !== null) {
        g.codepoint = cp
        g.name = cp === 0 ? ".notdef" : `uni${cp.toString(16).toUpperCase().padStart(4, "0")}`
      } else {
        g.name = first
      }
      for (const t of tokens.slice(1)) {
        const m = /^([a-z]+)=(.+)$/.exec(t)
        if (m) g.props[m[1]] = m[2]
      }
      if (g.props.compose) g.compose = g.props.compose
      cur = g
      return
    }
    if (/^kern\s/.test(line)) {
      finish()
      const [, left, right, value] = line.split(/\s+/)
      const v = Number(value)
      if (!left || !right || !Number.isInteger(v))
        fail(file, ln, "kern syntax: kern <left chars> <right chars> <pixels>")
      kerns.push({ left: [...left], right: [...right], value: v, line: ln })
      return
    }
    const kv = /^([a-z-]+):\s*(.*)$/.exec(line)
    if (kv && !cur) {
      meta[kv[1]] = kv[2]
      return
    }
    if (cur && (/^[#.]+$/.test(line) || /^-+$/.test(line))) {
      cur.rows.push({ text: line, line: ln })
      return
    }
    fail(file, ln, `unexpected line: "${line}"`)
  })
  finish()
  return { meta, glyphs, kerns }
}

function resolveGlyphs(file, parsed) {
  const byName = new Map()
  const byChar = new Map()
  for (const g of parsed.glyphs) {
    if (byName.has(g.name)) fail(file, g.line, `duplicate glyph ${g.name}`)
    byName.set(g.name, g)
    if (g.codepoint !== undefined) byChar.set(String.fromCodePoint(g.codepoint), g)
  }
  const lookup = (tok, line) => {
    const g = tok.startsWith("@")
      ? byName.get(tok)
      : parseCodepointToken(tok) !== null
        ? byName.get(`uni${tok.slice(2).toUpperCase()}`)
        : byChar.get(tok)
    if (!g) fail(file, line, `unknown component "${tok}"`)
    return g
  }
  const tracking = Number(parsed.meta.tracking ?? 1)
  const expand = (g, seen = new Set()) => {
    if (g.pixels) return
    if (seen.has(g.name)) fail(file, g.line, "compose cycle")
    seen.add(g.name)
    // compose=base+@mark[+@mark2]: marks are centred over the base's bitmap
    // and can be nudged with dx= / dy= (applies to the first mark).
    const parts = g.compose.split("+")
    const base = lookup(parts[0], g.line)
    expand(base, seen)
    const px = new Set(base.pixels.map(([x, y]) => `${x},${y}`))
    const baseX = Number(base.props.x ?? 0)
    let width = base.width
    parts.slice(1).forEach((p, idx) => {
      const mark = lookup(p, g.line)
      expand(mark, seen)
      let ox = Math.floor((base.width - mark.width) / 2) + Number(mark.props.x ?? 0)
      let oy = 0
      if (idx === 0) {
        ox += Number(g.props.dx ?? 0)
        oy += Number(g.props.dy ?? 0)
      }
      for (const [x, y] of mark.pixels) px.add(`${x + ox},${y + oy}`)
      width = Math.max(width, ox + mark.width)
    })
    g.pixels = [...px].map((s) => s.split(",").map(Number))
    g.width = width
    if (g.props.x === undefined && base.props.x !== undefined) g.props.x = String(baseX)
    if (g.props.advance === undefined && base.props.advance !== undefined) g.props.advance = base.props.advance
  }
  for (const g of parsed.glyphs) expand(g)
  for (const g of parsed.glyphs) {
    g.xOffset = Number(g.props.x ?? 0)
    g.advance = g.props.advance !== undefined ? Number(g.props.advance) : g.width + tracking + g.xOffset
    if (!Number.isInteger(g.advance) || g.advance < 0) fail(file, g.line, "bad advance")
  }
  const kernPairs = new Map()
  for (const k of parsed.kerns) {
    for (const l of k.left)
      for (const r of k.right) {
        const lg = byChar.get(l)
        const rg = byChar.get(r)
        if (!lg || !rg) fail(file, k.line, `kern pair "${l}${r}" uses a character the font lacks`)
        kernPairs.set(`${lg.name} ${rg.name}`, { left: lg, right: rg, value: k.value })
      }
  }
  return { byName, byChar, kernPairs: [...kernPairs.values()] }
}

// ---------------------------------------------------------------------------
// Pixel region -> TrueType contours

function traceContours(pixels) {
  const filled = new Set(pixels.map(([x, y]) => `${x},${y}`))
  const has = (x, y) => filled.has(`${x},${y}`)
  // Directed edges, clockwise around each filled cell (y up): filled region on
  // the right-hand side of travel. Only boundary edges are kept.
  const out = new Map() // "x,y" -> [{to:[x,y], dir:[dx,dy]}]
  const add = (x0, y0, x1, y1) => {
    const k = `${x0},${y0}`
    if (!out.has(k)) out.set(k, [])
    out.get(k).push({ from: [x0, y0], to: [x1, y1], dir: [x1 - x0, y1 - y0], used: false })
  }
  for (const [x, y] of pixels) {
    if (!has(x - 1, y)) add(x, y, x, y + 1) // left side, upward
    if (!has(x, y + 1)) add(x, y + 1, x + 1, y + 1) // top, rightward
    if (!has(x + 1, y)) add(x + 1, y + 1, x + 1, y) // right side, downward
    if (!has(x, y - 1)) add(x + 1, y, x, y) // bottom, leftward
  }
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1]
  // Deterministic start order
  const allEdges = [...out.values()]
    .flat()
    .sort((a, b) => a.from[1] - b.from[1] || a.from[0] - b.from[0] || a.dir[0] - b.dir[0] || a.dir[1] - b.dir[1])
  const contours = []
  for (const start of allEdges) {
    if (start.used) continue
    const pts = []
    let e = start
    while (!e.used) {
      e.used = true
      pts.push(e.from)
      const cands = (out.get(`${e.to[0]},${e.to[1]}`) || []).filter((c) => !c.used || c === start)
      if (!cands.length) break
      // Prefer the right turn (keeps diagonally touching pixels as separate
      // contours), then straight, then left.
      const score = (c) => {
        const cr = cross(e.dir, c.dir)
        return cr < 0 ? 0 : cr === 0 && dot(e.dir, c.dir) > 0 ? 1 : 2
      }
      cands.sort((a, b) => score(a) - score(b))
      e = cands[0]
    }
    // Drop collinear points
    const simplified = pts.filter((p, i) => {
      const a = pts[(i - 1 + pts.length) % pts.length]
      const b = pts[(i + 1) % pts.length]
      return cross([p[0] - a[0], p[1] - a[1]], [b[0] - p[0], b[1] - p[1]]) !== 0
    })
    contours.push(simplified)
  }
  return contours
}

// ---------------------------------------------------------------------------
// Binary helpers

class Writer {
  constructor() {
    this.bytes = []
  }
  u8(v) {
    this.bytes.push(v & 0xff)
    return this
  }
  i8(v) {
    return this.u8(v < 0 ? v + 0x100 : v)
  }
  u16(v) {
    return this.u8(v >> 8).u8(v)
  }
  i16(v) {
    return this.u16(v < 0 ? v + 0x10000 : v)
  }
  u32(v) {
    return this.u16(Math.floor(v / 0x10000) & 0xffff).u16(v & 0xffff)
  }
  i32(v) {
    return this.u32(v < 0 ? v + 0x100000000 : v)
  }
  fixed(v) {
    return this.i32(Math.round(v * 65536))
  }
  longDateTime(unixSeconds) {
    const macEpoch = unixSeconds + 2082844800 // seconds since 1904-01-01
    return this.u32(Math.floor(macEpoch / 0x100000000)).u32(macEpoch % 0x100000000)
  }
  tag(s) {
    for (const c of s.padEnd(4, " ")) this.u8(c.charCodeAt(0))
    return this
  }
  raw(arr) {
    for (const b of arr) this.u8(b)
    return this
  }
  pad(n = 4) {
    while (this.bytes.length % n) this.u8(0)
    return this
  }
  get length() {
    return this.bytes.length
  }
  toBuffer() {
    return Buffer.from(this.bytes)
  }
}

function checksum(buf) {
  let sum = 0
  const padded = Buffer.concat([buf, Buffer.alloc((4 - (buf.length % 4)) % 4)])
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0
  return sum
}

function searchParams(n, unit) {
  let pow = 1
  let log = 0
  while (pow * 2 <= n) {
    pow *= 2
    log++
  }
  return { searchRange: pow * unit, entrySelector: log, rangeShift: n * unit - pow * unit }
}

// ---------------------------------------------------------------------------
// Font assembly

function buildFont(file) {
  const parsed = parseSource(file)
  const { kernPairs } = resolveGlyphs(file, parsed)
  const meta = parsed.meta
  const need = (k) => {
    if (meta[k] === undefined) throw new Error(`${file}: missing "${k}:" header`)
    return meta[k]
  }
  const family = need("family")
  const weight = Number(need("weight"))
  const style = weight >= 700 ? "Bold" : "Regular"
  const version = need("version")
  const ascent = Number(need("ascent")) * UNIT
  const descent = Number(need("descent")) * UNIT
  const capHeight = Number(need("cap-height")) * UNIT
  const xHeight = Number(need("x-height")) * UNIT
  const upm = Number(need("em")) * UNIT // em size in pixels (12) -> unitsPerEm 1200
  const copyright = need("copyright")
  const designer = meta.designer ?? ""
  const psName = `${family.replace(/[^A-Za-z0-9]/g, "")}-${style}`

  // Glyph order: .notdef, then encoded glyphs by code point, then components.
  const notdef = parsed.glyphs.find((g) => g.name === ".notdef")
  if (!notdef) throw new Error(`${file}: define U+0000 as the .notdef box`)
  const encoded = parsed.glyphs
    .filter((g) => g.codepoint !== undefined && g.codepoint !== 0)
    .sort((a, b) => a.codepoint - b.codepoint)
  const unencoded = parsed.glyphs.filter((g) => g.codepoint === undefined)
  const order = [notdef, ...encoded, ...unencoded]
  order.forEach((g, i) => (g.gid = i))

  // Outlines
  let maxPoints = 0
  let maxContours = 0
  const bbox = { xMin: Infinity, yMin: Infinity, xMax: -Infinity, yMax: -Infinity }
  for (const g of order) {
    const contours = traceContours(g.pixels).map((c) => c.map(([x, y]) => [(x + g.xOffset) * UNIT, y * UNIT]))
    g.contours = contours
    const pts = contours.flat()
    maxPoints = Math.max(maxPoints, pts.length)
    maxContours = Math.max(maxContours, contours.length)
    if (pts.length) {
      g.bbox = {
        xMin: Math.min(...pts.map((p) => p[0])),
        yMin: Math.min(...pts.map((p) => p[1])),
        xMax: Math.max(...pts.map((p) => p[0])),
        yMax: Math.max(...pts.map((p) => p[1])),
      }
      bbox.xMin = Math.min(bbox.xMin, g.bbox.xMin)
      bbox.yMin = Math.min(bbox.yMin, g.bbox.yMin)
      bbox.xMax = Math.max(bbox.xMax, g.bbox.xMax)
      bbox.yMax = Math.max(bbox.yMax, g.bbox.yMax)
    } else {
      g.bbox = { xMin: 0, yMin: 0, xMax: 0, yMax: 0 }
    }
    g.advanceUnits = g.advance * UNIT
    if (g.bbox.yMax > ascent || g.bbox.yMin < -descent) {
      console.warn(
        `warning: ${file}: ${g.name} extends outside the ${ascent / UNIT}/${descent / UNIT}px line box and may be clipped`,
      )
    }
  }

  // glyf + loca
  const glyf = new Writer()
  const locaOffsets = []
  for (const g of order) {
    locaOffsets.push(glyf.length)
    if (!g.contours.length) continue
    const w = new Writer()
    w.i16(g.contours.length).i16(g.bbox.xMin).i16(g.bbox.yMin).i16(g.bbox.xMax).i16(g.bbox.yMax)
    let end = -1
    for (const c of g.contours) {
      end += c.length
      w.u16(end)
    }
    w.u16(0) // no instructions
    const flags = []
    const xs = new Writer()
    const ys = new Writer()
    let px = 0
    let py = 0
    for (const [x, y] of g.contours.flat()) {
      let f = 0x01 // on curve
      const dx = x - px
      const dy = y - py
      if (dx === 0) f |= 0x10
      else if (Math.abs(dx) < 256) {
        f |= 0x02
        if (dx > 0) f |= 0x10
        xs.u8(Math.abs(dx))
      } else xs.i16(dx)
      if (dy === 0) f |= 0x20
      else if (Math.abs(dy) < 256) {
        f |= 0x04
        if (dy > 0) f |= 0x20
        ys.u8(Math.abs(dy))
      } else ys.i16(dy)
      flags.push(f)
      px = x
      py = y
    }
    w.raw(flags).raw(xs.bytes).raw(ys.bytes).pad(4)
    glyf.raw(w.bytes)
  }
  locaOffsets.push(glyf.length)
  const loca = new Writer()
  for (const o of locaOffsets) loca.u32(o)

  // hmtx
  const hmtx = new Writer()
  for (const g of order) hmtx.u16(g.advanceUnits).i16(g.bbox.xMin)
  const advanceMax = Math.max(...order.map((g) => g.advanceUnits))
  const inked = order.filter((g) => g.contours.length)
  const minLsb = Math.min(...inked.map((g) => g.bbox.xMin))
  const minRsb = Math.min(...inked.map((g) => g.advanceUnits - g.bbox.xMax))
  const xMaxExtent = Math.max(...inked.map((g) => g.bbox.xMax))

  // head
  const head = new Writer()
  head.fixed(1).fixed(Number(version)).u32(0 /* checkSumAdjustment, patched later */).u32(0x5f0f3cf5)
  head.u16(0b1011) // baseline at y=0, lsb at x=0 (lsb == xMin), integer ppem
  head.u16(upm).longDateTime(TIMESTAMP).longDateTime(TIMESTAMP)
  head.i16(bbox.xMin).i16(bbox.yMin).i16(bbox.xMax).i16(bbox.yMax)
  head.u16(style === "Bold" ? 1 : 0) // macStyle
  head.u16(12) // lowestRecPPEM: drawn for 12px
  head.i16(2).i16(1 /* long loca */).i16(0)

  // hhea
  const hhea = new Writer()
  hhea.fixed(1).i16(ascent).i16(-descent).i16(0)
  hhea.u16(advanceMax).i16(minLsb).i16(minRsb).i16(xMaxExtent)
  hhea.i16(1).i16(0).i16(0) // caret slope rise/run/offset
  hhea.i16(0).i16(0).i16(0).i16(0).i16(0) // reserved, metricDataFormat
  hhea.u16(order.length)

  // maxp (TrueType v1.0)
  const maxp = new Writer()
  maxp.fixed(1).u16(order.length).u16(maxPoints).u16(maxContours).u16(0).u16(0)
  maxp.u16(2).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0)

  // OS/2 v4
  const codepoints = encoded.map((g) => g.codepoint)
  const unicodeRanges = [
    [0, 0x0020, 0x007e],
    [1, 0x00a0, 0x00ff],
    [31, 0x2000, 0x206f],
    [33, 0x20a0, 0x20cf],
    [34, 0x2100, 0x214f],
    [37, 0x2190, 0x21ff],
    [39, 0x2300, 0x23ff],
    [45, 0x25a0, 0x25ff],
    [47, 0x2700, 0x27bf],
  ]
  const ur = [0, 0, 0, 0]
  for (const [bit, lo, hi] of unicodeRanges) {
    if (codepoints.some((c) => c >= lo && c <= hi)) ur[bit >> 5] = (ur[bit >> 5] | (1 << (bit & 31))) >>> 0
  }
  const spaceAdvances = encoded.filter((g) => g.advanceUnits > 0).map((g) => g.advanceUnits)
  const xAvg = Math.round(spaceAdvances.reduce((a, b) => a + b, 0) / spaceAdvances.length)
  const os2 = new Writer()
  os2.u16(4).i16(xAvg).u16(weight).u16(5).u16(0 /* fsType: installable */)
  // sub/superscript sizes and offsets, strikeout
  os2.i16(700).i16(700).i16(0).i16(100).i16(700).i16(700).i16(0).i16(500)
  os2.i16(UNIT).i16(Math.round(xHeight / 2 / UNIT) * UNIT)
  os2.i16(0) // sFamilyClass
  os2.raw([2, 0, style === "Bold" ? 8 : 5, 3, 0, 0, 0, 0, 0, 0]) // PANOSE: latin text, weight, condensed-ish proportions
  ur.forEach((r) => os2.u32(r))
  os2.tag("S7UI")
  os2.u16(0x80 | (style === "Bold" ? 0x20 : 0x40)) // USE_TYPO_METRICS + BOLD/REGULAR
  os2.u16(Math.min(...codepoints)).u16(Math.min(0xffff, Math.max(...codepoints)))
  os2.i16(ascent).i16(-descent).i16(0) // typo metrics
  os2.u16(Math.max(ascent, bbox.yMax)).u16(Math.max(descent, -bbox.yMin)) // win metrics
  os2.u32(1).u32(0) // code page: Latin 1
  os2.i16(xHeight).i16(capHeight).u16(0).u16(32).u16(2)

  // name
  const license =
    "This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://openfontlicense.org"
  const names = [
    [0, copyright],
    [1, family],
    [2, style],
    [3, `${version};S7UI;${psName}`],
    [4, `${family} ${style}`],
    [5, `Version ${version}`],
    [6, psName],
    [9, designer],
    [13, license],
    [14, "https://openfontlicense.org"],
  ].filter(([, v]) => v)
  const name = new Writer()
  const strings = new Writer()
  name
    .u16(0)
    .u16(names.length)
    .u16(6 + names.length * 12)
  for (const [id, str] of names) {
    const enc = Buffer.from(str, "utf16le").swap16()
    name.u16(3).u16(1).u16(0x409).u16(id).u16(enc.length).u16(strings.length)
    strings.raw(enc)
  }
  name.raw(strings.bytes)

  // cmap: format 4, contiguous code runs with contiguous glyph ids
  const segs = []
  for (const g of encoded) {
    if (g.codepoint > 0xffff) throw new Error("only BMP code points are supported")
    const last = segs[segs.length - 1]
    if (last && g.codepoint === last.end + 1 && g.gid === last.gid + (g.codepoint - last.start)) last.end = g.codepoint
    else segs.push({ start: g.codepoint, end: g.codepoint, gid: g.gid })
  }
  segs.push({ start: 0xffff, end: 0xffff, gid: 0, delta: 1 })
  const segX2 = segs.length * 2
  const { searchRange, entrySelector, rangeShift } = searchParams(segs.length, 2)
  const sub = new Writer()
  sub
    .u16(4)
    .u16(16 + segs.length * 8)
    .u16(0)
    .u16(segX2)
    .u16(searchRange)
    .u16(entrySelector)
    .u16(rangeShift)
  segs.forEach((s) => sub.u16(s.end))
  sub.u16(0)
  segs.forEach((s) => sub.u16(s.start))
  segs.forEach((s) => sub.u16(s.delta ?? (((s.gid - s.start) % 0x10000) + 0x10000) % 0x10000))
  segs.forEach(() => sub.u16(0))
  const cmap = new Writer()
  cmap.u16(0).u16(2)
  cmap.u16(0).u16(3).u32(20) // Unicode BMP
  cmap.u16(3).u16(1).u32(20) // Windows Unicode BMP
  cmap.raw(sub.bytes)

  // post v3 (no glyph names)
  const post = new Writer()
  post
    .fixed(3)
    .fixed(0)
    .i16(-UNIT * 2)
    .i16(UNIT)
    .u32(0)
    .u32(0)
    .u32(0)
    .u32(0)
    .u32(0)

  // gasp: smooth at every size (outlines are pixel-aligned, so nothing blurs)
  const gasp = new Writer()
  gasp.u16(1).u16(1).u16(0xffff).u16(0x000a)

  // kern (format 0) — honoured by browsers when font-kerning is not "none"
  const tables = { cmap, glyf, head, hhea, hmtx, loca, maxp, name, "OS/2": os2, post, gasp }
  if (kernPairs.length) {
    const pairs = kernPairs
      .map((p) => [p.left.gid, p.right.gid, p.value * UNIT])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const kp = searchParams(pairs.length, 6)
    const kern = new Writer()
    kern.u16(0).u16(1)
    kern
      .u16(0)
      .u16(14 + pairs.length * 6)
      .u16(0x0001)
    kern.u16(pairs.length).u16(kp.searchRange).u16(kp.entrySelector).u16(kp.rangeShift)
    for (const [l, r, v] of pairs) kern.u16(l).u16(r).i16(v)
    tables.kern = kern
  }

  // sfnt container
  const tags = Object.keys(tables).sort()
  const bufs = Object.fromEntries(tags.map((t) => [t, tables[t].toBuffer()]))
  const sp = searchParams(tags.length, 16)
  const header = new Writer()
  header.u32(0x00010000).u16(tags.length).u16(sp.searchRange).u16(sp.entrySelector).u16(sp.rangeShift)
  let offset = 12 + tags.length * 16
  const body = []
  for (const t of tags) {
    const b = bufs[t]
    header.tag(t).u32(checksum(b)).u32(offset).u32(b.length)
    const padded = Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)])
    body.push(padded)
    offset += padded.length
  }
  const ttf = Buffer.concat([header.toBuffer(), ...body])
  const headOffset = ttf.readUInt32BE(12 + tags.indexOf("head") * 16 + 8)
  ttf.writeUInt32BE((0xb1b0afba - checksum(ttf)) >>> 0, headOffset + 8)
  // keep the table's own checksum consistent with the patched value
  bufs.head = ttf.subarray(headOffset, headOffset + bufs.head.length)

  return { ttf, tables: bufs, tags, family, style, glyphCount: order.length, codepoints, kernCount: kernPairs.length }
}

// ---------------------------------------------------------------------------
// WOFF2 (null-transformed glyf/loca, single Brotli stream)

const KNOWN_TAGS = [
  "cmap",
  "head",
  "hhea",
  "hmtx",
  "maxp",
  "name",
  "OS/2",
  "post",
  "cvt ",
  "fpgm",
  "glyf",
  "loca",
  "prep",
  "CFF ",
  "VORG",
  "EBDT",
  "EBLC",
  "gasp",
  "hdmx",
  "kern",
  "LTSH",
  "PCLT",
  "VDMX",
  "vhea",
  "vmtx",
  "BASE",
  "GDEF",
  "GPOS",
  "GSUB",
]

function base128(n) {
  const out = []
  do {
    out.unshift(n & 0x7f)
    n = Math.floor(n / 128)
  } while (n > 0)
  return out.map((b, i) => (i < out.length - 1 ? b | 0x80 : b))
}

function toWoff2(font) {
  // glyf must be followed by loca in the directory.
  const order = font.tags.filter((t) => t !== "loca")
  order.splice(order.indexOf("glyf") + 1, 0, "loca")
  const dir = new Writer()
  for (const t of order) {
    const idx = KNOWN_TAGS.indexOf(t)
    const xform = t === "glyf" || t === "loca" ? 3 : 0 // 3 = null transform for glyf/loca
    dir.u8((xform << 6) | (idx >= 0 ? idx : 63))
    if (idx < 0) dir.tag(t)
    dir.raw(base128(font.tables[t].length))
  }
  const stream = Buffer.concat(order.map((t) => font.tables[t]))
  const compressed = brotliCompressSync(stream, {
    params: {
      [zc.BROTLI_PARAM_QUALITY]: 11,
      [zc.BROTLI_PARAM_MODE]: zc.BROTLI_MODE_FONT,
      [zc.BROTLI_PARAM_SIZE_HINT]: stream.length,
    },
  })
  const headerLen = 48
  const unpadded = headerLen + dir.length + compressed.length
  const total = unpadded + ((4 - (unpadded % 4)) % 4)
  const h = new Writer()
  h.tag("wOF2").u32(0x00010000).u32(total).u16(order.length).u16(0)
  h.u32(font.ttf.length).u32(compressed.length)
  h.u16(1).u16(0).u32(0).u32(0).u32(0).u32(0).u32(0)
  return Buffer.concat([h.toBuffer(), dir.toBuffer(), compressed, Buffer.alloc(total - unpadded)])
}

// ---------------------------------------------------------------------------

const faces = []
for (const f of FONTS) {
  const font = buildFont(f.src)
  const missing = []
  for (let c = 0x20; c <= 0x7e; c++) if (!font.codepoints.includes(c)) missing.push(String.fromCharCode(c))
  if (missing.length) console.warn(`warning: ${f.src}: missing printable ASCII: ${missing.join(" ")}`)
  if (CHECK_ONLY) {
    console.log(`${f.src}: ${font.glyphCount} glyphs, ${font.kernCount} kern pairs — ok`)
    continue
  }
  const woff2 = toWoff2(font)
  mkdirSync(dirname(join(root, f.out)), { recursive: true })
  writeFileSync(join(root, `${f.out}.ttf`), font.ttf)
  writeFileSync(join(root, `${f.out}.woff2`), woff2)
  faces.push(
    `@font-face {\n  font-family: "${font.family}";\n  src: url(data:font/woff2;base64,${woff2.toString("base64")}) format("woff2");\n` +
      `  font-weight: ${font.style === "Bold" ? 700 : 400};\n  font-style: normal;\n  font-display: swap;\n}\n`,
  )
  console.log(
    `${f.out}.woff2  ${woff2.length} B  (${font.family} ${font.style}: ${font.glyphCount} glyphs, ${font.kernCount} kern pairs; ttf ${font.ttf.length} B)`,
  )
}

if (!CHECK_ONLY) {
  const header =
    "/* s7 Chrome + s7 Text bitmap fonts for s7ui. Generated by scripts/build-fonts.mjs from fonts/src; do not edit.\n" +
    " * Copyright 2026 Niek Nijland. Licensed under the SIL Open Font License 1.1 (https://openfontlicense.org).\n" +
    " * Drawn on a 12px grid: use font-size 12/24/36/48px and -webkit-font-smoothing: antialiased for crisp pixels. */\n"
  writeFileSync(join(root, INLINE_CSS), header + faces.join("\n"))
  console.log(`${INLINE_CSS}  ${Buffer.byteLength(header + faces.join("\n"))} B`)
}
