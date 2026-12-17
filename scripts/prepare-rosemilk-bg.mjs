import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const SRC = path.resolve('references/Frame 3.png')
const OUT = path.resolve('public/assets/rosemilk-frame-bg.png')

const srcBuf = fs.readFileSync(SRC)
const srcPng = PNG.sync.read(srcBuf)
const SW = srcPng.width // 4160
const SH = srcPng.height // 2114

// Crop out right-side transparent export margin (x >= 3928) -> 3928x2114 native 4K
const W = 3928
const H = SH
const data = new Uint8Array(W * H * 4)

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const sp = (y * SW + x) * 4
    const dp = (y * W + x) * 4
    data[dp] = srcPng.data[sp]
    data[dp + 1] = srcPng.data[sp + 1]
    data[dp + 2] = srcPng.data[sp + 2]
    data[dp + 3] = 255
  }
}

// Helper: feathered copy from another region of the image (using original buffer snapshot)
function featheredPatch(dstX0, dstY0, dstX1, dstY1, srcX0, srcY0, srcW, srcH, flipX = false, flipY = false, feather = 28) {
  const x0 = Math.max(0, Math.floor(dstX0 * W))
  const y0 = Math.max(0, Math.floor(dstY0 * H))
  const x1 = Math.min(W - 1, Math.floor(dstX1 * W))
  const y1 = Math.min(H - 1, Math.floor(dstY1 * H))
  const sx0 = Math.floor(srcX0 * W)
  const sy0 = Math.floor(srcY0 * H)
  const sw = Math.max(1, Math.floor(srcW * W))
  const sh = Math.max(1, Math.floor(srcH * H))

  const snap = new Uint8Array(data)
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / Math.max(1, x1 - x0)
      const v = (y - y0) / Math.max(1, y1 - y0)
      const rx = Math.min(W - 1, Math.max(0, sx0 + Math.floor((flipX ? 1 - u : u) * (sw - 1))))
      const ry = Math.min(H - 1, Math.max(0, sy0 + Math.floor((flipY ? 1 - v : v) * (sh - 1))))
      const sp = (ry * W + rx) * 4
      const dp = (y * W + x) * 4
      const distEdge = Math.min(x - x0, x1 - x, y - y0, y1 - y)
      const alpha = Math.min(1, distEdge / feather)
      data[dp] = Math.round(snap[dp] * (1 - alpha) + snap[sp] * alpha)
      data[dp + 1] = Math.round(snap[dp + 1] * (1 - alpha) + snap[sp + 1] * alpha)
      data[dp + 2] = Math.round(snap[dp + 2] * (1 - alpha) + snap[sp + 2] * alpha)
    }
  }
}

// 1. Replace top-right Dayaram's logo + "Since" + "Brand which Shares Happiness" cleanly
// using the clean mirrored top-left rosemilk + petal rim
featheredPatch(0.665, 0.0, 0.985, 0.292, 0.0, 0.0, 0.32, 0.292, true, false, 42)

// 2. Clean out the subtle Gemini sparkle on the bottom-right rose petal (nx 0.94..0.99, ny 0.84..0.97)
featheredPatch(0.942, 0.845, 0.992, 0.968, 0.045, 0.845, 0.05, 0.123, true, false, 18)

// 3. Identify the exact clean interior off-white region vs pink rosemilk border.
// Any pixel inside the middle bounding zone (nx: 0.12..0.88, ny: 0.15..0.85) that is NOT pink rosemilk
// or lies inside the central bowl/callout zone gets cleanly replaced with the true smooth porcelain surface.
function isRosemilkOrPetal(r, g, b) {
  // Rosemilk & petals have a pronounced red/pink warmth (r - b > 14 or r - g > 12) or dark pistachio/rose detail
  const chroma = Math.max(r, g, b) - Math.min(r, g, b)
  if (r - b > 15 || r - g > 12) return true
  if (chroma > 22 && r > 180) return true
  return false
}

// First, mark all pixels inside the inner box that belong to the bowl or callouts (or interior non-border)
// We do a flood-fill from 4 clean porcelain anchor points inside the white canvas (away from bowl & text)
// treating pink rosemilk/petals as the outer wall!
const interior = new Uint8Array(W * H)
const queue = new Int32Array(W * H)
let qHead = 0
let qTail = 0

// Seed points on clean off-white porcelain inside Frame 3.png:
const seeds = [
  [Math.floor(W * 0.25), Math.floor(H * 0.30)],
  [Math.floor(W * 0.25), Math.floor(H * 0.72)],
  [Math.floor(W * 0.72), Math.floor(H * 0.72)],
  [Math.floor(W * 0.72), Math.floor(H * 0.30)],
  [Math.floor(W * 0.50), Math.floor(H * 0.20)],
  [Math.floor(W * 0.50), Math.floor(H * 0.80)],
]

for (const [sx, sy] of seeds) {
  const idx = sy * W + sx
  if (!interior[idx]) {
    interior[idx] = 1
    queue[qTail++] = idx
  }
}

// Flood-fill the entire inner canvas stopping cleanly at the rosemilk perimeter
const minX = Math.floor(W * 0.095)
const maxX = Math.floor(W * 0.905)
const minY = Math.floor(H * 0.13)
const maxY = Math.floor(H * 0.87)

while (qHead < qTail) {
  const idx = queue[qHead++]
  const x = idx % W
  const y = (idx - x) / W

  const neighbors = [
    x > minX ? idx - 1 : -1,
    x < maxX ? idx + 1 : -1,
    y > minY ? idx - W : -1,
    y < maxY ? idx + W : -1,
  ]

  for (const nIdx of neighbors) {
    if (nIdx < 0 || interior[nIdx]) continue
    const p = nIdx * 4
    const r = data[p], g = data[p + 1], b = data[p + 2]
    // Stop at the rosemilk/petal perimeter, UNLESS inside the central bowl/callout erase core
    const nx = (nIdx % W) / W
    const ny = ((nIdx - (nIdx % W)) / W) / H
    const inCore =
      (nx > 0.31 && nx < 0.69 && ny > 0.21 && ny < 0.79) || // bowl + lines
      (nx > 0.14 && nx < 0.33 && ny > 0.45 && ny < 0.72) || // left callout text
      (nx > 0.62 && nx < 0.84 && ny > 0.26 && ny < 0.46) || // top-right callout text
      (nx > 0.58 && nx < 0.84 && ny > 0.56 && ny < 0.80)    // bottom-right callout text

    if (inCore || !isRosemilkOrPetal(r, g, b)) {
      interior[nIdx] = 1
      queue[qTail++] = nIdx
    }
  }
}

// Erode interior by 4px away from the rosemilk shoreline so we preserve the natural anti-aliased edge
// between the pink cream shadow and the off-white porcelain!
let innerClean = new Uint8Array(interior)
for (let step = 0; step < 5; step++) {
  const next = new Uint8Array(innerClean)
  for (let y = minY + 1; y < maxY - 1; y++) {
    for (let x = minX + 1; x < maxX - 1; x++) {
      const idx = y * W + x
      if (!innerClean[idx]) continue
      if (!innerClean[idx - 1] || !innerClean[idx + 1] || !innerClean[idx - W] || !innerClean[idx + W]) {
        next[idx] = 0
      }
    }
  }
  innerClean = next
}

// Sample the clean natural porcelain surface gradient across untouched ring pixels (interior && !bowl/callout)
// Fit a smooth bilinear plane: c(nx, ny) = c00*(1-nx)*(1-ny) + ...
let sumR = 0, sumG = 0, sumB = 0, countClean = 0
for (let y = minY; y <= maxY; y += 4) {
  const ny = y / H
  for (let x = minX; x <= maxX; x += 4) {
    const idx = y * W + x
    if (!innerClean[idx]) continue
    const nx = x / W
    // Exclude bowl & callouts when sampling clean porcelain tone
    if (
      (nx > 0.31 && nx < 0.69 && ny > 0.21 && ny < 0.79) ||
      (nx > 0.14 && nx < 0.34 && ny > 0.44 && ny < 0.73) ||
      (nx > 0.61 && nx < 0.85 && ny > 0.25 && ny < 0.47) ||
      (nx > 0.57 && nx < 0.85 && ny > 0.55 && ny < 0.81)
    ) {
      continue
    }
    const p = idx * 4
    const r = data[p], g = data[p + 1], b = data[p + 2]
    if (r > 232 && g > 232 && b > 226 && Math.max(r, g, b) - Math.min(r, g, b) < 12) {
      sumR += r; sumG += g; sumB += b; countClean++
    }
  }
}

const baseR = Math.round(sumR / Math.max(1, countClean))
const baseG = Math.round(sumG / Math.max(1, countClean))
const baseB = Math.round(sumB / Math.max(1, countClean))
console.log('Clean porcelain tone:', baseR, baseG, baseB, 'from', countClean, 'samples')

// Compute distance from the rosemilk perimeter for smooth 22px feathering into the clean rim shadow
const distFromBorder = new Uint16Array(W * H).fill(0)
for (let y = minY; y <= maxY; y++) {
  let d = 0
  for (let x = minX; x <= maxX; x++) {
    const idx = y * W + x
    if (innerClean[idx]) { d++; distFromBorder[idx] = d } else d = 0
  }
  d = 0
  for (let x = maxX; x >= minX; x--) {
    const idx = y * W + x
    if (innerClean[idx]) { d++; distFromBorder[idx] = Math.min(distFromBorder[idx], d) } else d = 0
  }
}
for (let x = minX; x <= maxX; x++) {
  let d = 0
  for (let y = minY; y <= maxY; y++) {
    const idx = y * W + x
    if (innerClean[idx]) { d++; distFromBorder[idx] = Math.min(distFromBorder[idx], d) } else d = 0
  }
  d = 0
  for (let y = maxY; y >= minY; y--) {
    const idx = y * W + x
    if (innerClean[idx]) { d++; distFromBorder[idx] = Math.min(distFromBorder[idx], d) } else d = 0
  }
}

// Fill the interior with smooth warm porcelain (zero white boxes, zero ghost text!)
// Keep gentle studio vignette (slightly brighter center, matching Frame 3.png natural light)
for (let y = minY; y <= maxY; y++) {
  const ny = y / H
  for (let x = minX; x <= maxX; x++) {
    const idx = y * W + x
    if (!innerClean[idx]) continue
    const dEdge = distFromBorder[idx]
    const alpha = Math.min(1, dEdge / 22)

    const nx = x / W
    const dx = (nx - 0.5) * 2
    const dy = (ny - 0.5) * 2
    const radial = Math.max(0, 1 - (dx * dx + dy * dy) * 0.45)
    const targetR = Math.min(252, Math.round(baseR + radial * 4))
    const targetG = Math.min(252, Math.round(baseG + radial * 4))
    const targetB = Math.min(248, Math.round(baseB + radial * 3))

    const p = idx * 4
    data[p] = Math.round(data[p] * (1 - alpha) + targetR * alpha)
    data[p + 1] = Math.round(data[p + 1] * (1 - alpha) + targetG * alpha)
    data[p + 2] = Math.round(data[p + 2] * (1 - alpha) + targetB * alpha)
  }
}

const outPng = new PNG({ width: W, height: H })
outPng.data = Buffer.from(data)
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, PNG.sync.write(outPng))
console.log(`Generated spotless 4K ${OUT} (${W}x${H})`)
