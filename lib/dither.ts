/*
 * 1-bit dithering kernels. Pure functions over RGBA pixel buffers: no DOM,
 * no canvas, so they run the same on the main thread, in a Web Worker and
 * on a server.
 *
 *   const bits = ditherPixels(imageData.data, width, height, { algorithm: "atkinson" })
 *   // bits[y * width + x] === 1 → ink, 0 → paper
 *
 * Brightness is the Rec. 601 luma, 0.299 R + 0.587 G + 0.114 B, after
 * compositing on white (transparent pixels become paper), then contrast
 * (around mid-gray) and gamma.
 *
 * `createDitherer` is written as ONE self-contained function (no imports,
 * no outer constants, plain ES2017 syntax) so that its source text can be
 * shipped into a Worker built from a Blob: `String(createDitherer)`. Keep
 * it that way when editing it.
 */

type DitherAlgorithm = "atkinson" | "floyd-steinberg" | "bayer4" | "bayer8" | "threshold"

type DitherOptions = {
  /** Default "atkinson". */
  algorithm?: DitherAlgorithm
  /** Ink/paper cut-off on the 0–255 luma scale. Default 128. Ordered dithers shift their matrix by it. */
  threshold?: number
  /** Contrast multiplier around mid-gray. 1 leaves the image alone. */
  contrast?: number
  /** Gamma; above 1 lightens the midtones, below 1 darkens them. */
  gamma?: number
  /** Error diffusion runs left-to-right, then right-to-left on the next row. Default true. */
  serpentine?: boolean
}

type Ditherer = {
  /** 1 = ink, 0 = paper, one byte per pixel, row-major. Filled as rows are processed. */
  bits: Uint8Array
  width: number
  height: number
  /** Rows processed so far. */
  row: number
  /** Process up to `rows` more rows; returns true when the image is done. */
  run: (rows?: number) => boolean
}

const DITHER_ALGORITHMS: readonly DitherAlgorithm[] = ["atkinson", "floyd-steinberg", "bayer4", "bayer8", "threshold"]

/** Rec. 601 luma of one sRGB pixel, 0–255. */
function luma(r: number, g: number, b: number) {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

/**
 * Recursive Bayer index matrix of size n×n (n a power of two), values
 * 0 … n²−1, row-major.
 */
function bayerMatrix(n: number): number[] {
  let size = 1
  let matrix = [0]
  while (size < n) {
    const next = new Array<number>(size * 2 * size * 2)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = matrix[y * size + x] * 4
        next[y * size * 2 + x] = v
        next[y * size * 2 + x + size] = v + 2
        next[(y + size) * size * 2 + x] = v + 3
        next[(y + size) * size * 2 + x + size] = v + 1
      }
    }
    matrix = next
    size *= 2
  }
  return matrix
}

/**
 * Prepare a dither over an RGBA buffer (4 bytes per pixel). Work happens
 * in `run(rows)`, so callers can spread a large image over idle slices.
 *
 * Self-contained on purpose: see the note at the top of this file.
 */
function createDitherer(rgba: ArrayLike<number>, width: number, height: number, options?: DitherOptions): Ditherer {
  const opts = options || {}
  const algorithm = opts.algorithm || "atkinson"
  const threshold = typeof opts.threshold === "number" ? opts.threshold : 128
  const contrast = typeof opts.contrast === "number" ? opts.contrast : 1
  const gamma = typeof opts.gamma === "number" && opts.gamma > 0 ? opts.gamma : 1
  const serpentine = opts.serpentine !== false
  const count = width * height

  // Luma, composited on white, with contrast and gamma applied.
  const lum = new Float32Array(count)
  const inverseGamma = 1 / gamma
  for (let i = 0, p = 0; i < count; i++, p += 4) {
    const a = rgba[p + 3] / 255
    let l = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) * a + 255 * (1 - a)
    if (contrast !== 1) l = (l - 128) * contrast + 128
    if (l < 0) l = 0
    else if (l > 255) l = 255
    if (gamma !== 1) l = 255 * Math.pow(l / 255, inverseGamma)
    lum[i] = l
  }

  const bits = new Uint8Array(count)

  // Ordered dither: threshold map from a recursive Bayer matrix.
  let order = 0
  let matrix: number[] = []
  if (algorithm === "bayer4" || algorithm === "bayer8") {
    order = algorithm === "bayer4" ? 4 : 8
    let size = 1
    matrix = [0]
    while (size < order) {
      const next: number[] = []
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const v = matrix[y * size + x] * 4
          next[y * size * 2 + x] = v
          next[y * size * 2 + x + size] = v + 2
          next[(y + size) * size * 2 + x] = v + 3
          next[(y + size) * size * 2 + x + size] = v + 1
        }
      }
      matrix = next
      size *= 2
    }
    const cells = order * order
    for (let i = 0; i < cells; i++) matrix[i] = ((matrix[i] + 0.5) / cells) * 255 + (threshold - 128)
  }

  // Error diffusion weights as [dx, dy, weight] triples.
  let spread: number[] = []
  if (algorithm === "atkinson") {
    const w = 1 / 8
    spread = [1, 0, w, 2, 0, w, -1, 1, w, 0, 1, w, 1, 1, w, 0, 2, w]
  } else if (algorithm === "floyd-steinberg") {
    spread = [1, 0, 7 / 16, -1, 1, 3 / 16, 0, 1, 5 / 16, 1, 1, 1 / 16]
  }

  const state: Ditherer = {
    bits: bits,
    width: width,
    height: height,
    row: 0,
    run: function (rows?: number) {
      const end = Math.min(height, state.row + (rows && rows > 0 ? rows : height))
      for (let y = state.row; y < end; y++) {
        const reverse = serpentine && spread.length > 0 && y % 2 === 1
        for (let step = 0; step < width; step++) {
          const x = reverse ? width - 1 - step : step
          const i = y * width + x
          const l = lum[i]
          if (order) {
            bits[i] = l < matrix[(y % order) * order + (x % order)] ? 1 : 0
            continue
          }
          const ink = l < threshold
          bits[i] = ink ? 1 : 0
          if (!spread.length) continue
          const error = l - (ink ? 0 : 255)
          for (let k = 0; k < spread.length; k += 3) {
            const nx = x + (reverse ? -spread[k] : spread[k])
            const ny = y + spread[k + 1]
            if (nx < 0 || nx >= width || ny >= height) continue
            lum[ny * width + nx] += error * spread[k + 2]
          }
        }
      }
      state.row = end
      return end >= height
    },
  }
  return state
}

/** Dither a whole RGBA buffer in one go. Returns 1 (ink) / 0 (paper) per pixel. */
function ditherPixels(rgba: ArrayLike<number>, width: number, height: number, options?: DitherOptions) {
  const ditherer = createDitherer(rgba, width, height, options)
  ditherer.run()
  return ditherer.bits
}

/**
 * Paint dithered bits into an RGBA buffer with the given ink and paper
 * colours ([r, g, b, a], 0–255).
 */
function bitsToRgba(
  bits: Uint8Array,
  ink: readonly [number, number, number, number] = [0, 0, 0, 255],
  paper: readonly [number, number, number, number] = [255, 255, 255, 255],
  out: Uint8ClampedArray = new Uint8ClampedArray(bits.length * 4),
) {
  for (let i = 0, p = 0; i < bits.length; i++, p += 4) {
    const color = bits[i] ? ink : paper
    out[p] = color[0]
    out[p + 1] = color[1]
    out[p + 2] = color[2]
    out[p + 3] = color[3]
  }
  return out
}

export {
  DITHER_ALGORITHMS,
  bayerMatrix,
  bitsToRgba,
  createDitherer,
  ditherPixels,
  luma,
  type DitherAlgorithm,
  type DitherOptions,
  type Ditherer,
}
