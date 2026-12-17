import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const SRC = path.resolve('references/Frame 2.png')
const OUT = path.resolve('public/assets/motichoor-ladoo.png')

const srcPng = PNG.sync.read(fs.readFileSync(SRC))
const SW = srcPng.width // 4160
const SH = srcPng.height // 2114

// Top-left cluster apex is (510, 46); top-right cluster apex is (3595, 76)
const tlApexX = 510
const tlApexY = 46

const halfW = 515
const rightEdge = 390
const fullW = halfW + rightEdge // 905
const fullH = 770

const raw = new Uint8Array(fullW * fullH * 4)

function sampleSrc(sx, sy) {
  const cx = Math.max(0, Math.min(SW - 1, Math.round(sx)))
  const cy = Math.max(0, Math.min(SH - 1, Math.round(sy)))
  const i = (cy * SW + cx) * 4
  return [srcPng.data[i], srcPng.data[i + 1], srcPng.data[i + 2]]
}

// Detect if a pixel in TL is inside or on the maroon card border
// In TL, the card top-left curve starts around (x=960, y=380) and sweeps down-left to (x=420, y=785).
// Any pixel to the bottom-right of that curve (where maroon/cream card exists) should be replaced.
function isMaroonPixel(r, g, b) {
  return r > 85 && r < 145 && g < 62 && b < 62 && r - g > 48 && Math.abs(g - b) < 16
}

// First copy TL into raw
for (let y = 0; y < fullH; y++) {
  const dy = y - 12
  for (let x = 0; x < fullW; x++) {
    const dx = x - halfW
    const sx = tlApexX + dx
    const sy = tlApexY + dy
    let r = 255, g = 255, b = 255
    if (sx >= 0 && sx < 940 && sy >= 0 && sy < 800) {
      ;[r, g, b] = sampleSrc(sx, sy)
    }
    const p = (y * fullW + x) * 4
    raw[p] = r
    raw[p + 1] = g
    raw[p + 2] = b
    raw[p + 3] = 255
  }
}

const orig = new Uint8Array(raw)

// Smoothly fill card-occluded bottom-right area along the card curve (x >= cutX(y))
// using clean mirrored pixels from `orig` with a 24px feather and zero per-row jumps.
for (let y = 325; y < fullH; y++) {
  const cutX = Math.max(395, Math.round(835 - (y - 325) * 1.06))
  if (cutX >= fullW) continue
  const featherStart = Math.max(0, cutX - 28)
  for (let x = featherStart; x < fullW; x++) {
    const dx = x - halfW
    const mirrorX = Math.max(0, Math.min(halfW - 1, Math.round(halfW - dx)))
    const p = (y * fullW + x) * 4
    const blend = x >= cutX ? 1 : (x - featherStart) / (cutX - featherStart)

    let mr = 255, mg = 255, mb = 255
    if (mirrorX < cutX - 28) {
      const mp = (y * fullW + mirrorX) * 4
      mr = orig[mp]
      mg = orig[mp + 1]
      mb = orig[mp + 2]
    }
    raw[p] = Math.round(orig[p] * (1 - blend) + mr * blend)
    raw[p + 1] = Math.round(orig[p + 1] * (1 - blend) + mg * blend)
    raw[p + 2] = Math.round(orig[p + 2] * (1 - blend) + mb * blend)
  }
}

// Flood-fill outer pure-white pixels to transparent with soft edge alpha
const isBg = new Uint8Array(fullW * fullH)
const queue = []
const isWhite = (idx) => {
  const p = idx * 4
  const r = raw[p], g = raw[p + 1], b = raw[p + 2]
  return r >= 242 && g >= 242 && b >= 242 && Math.max(r, g, b) - Math.min(r, g, b) <= 12
}

for (let x = 0; x < fullW; x++) {
  if (isWhite(x)) { isBg[x] = 1; queue.push(x) }
  const bIdx = (fullH - 1) * fullW + x
  if (isWhite(bIdx) && !isBg[bIdx]) { isBg[bIdx] = 1; queue.push(bIdx) }
}
for (let y = 0; y < fullH; y++) {
  const lIdx = y * fullW
  if (isWhite(lIdx) && !isBg[lIdx]) { isBg[lIdx] = 1; queue.push(lIdx) }
  const rIdx = y * fullW + (fullW - 1)
  if (isWhite(rIdx) && !isBg[rIdx]) { isBg[rIdx] = 1; queue.push(rIdx) }
}

let head = 0
while (head < queue.length) {
  const idx = queue[head++]
  const x = idx % fullW
  const y = (idx - x) / fullW
  if (x > 0 && !isBg[idx - 1] && isWhite(idx - 1)) { isBg[idx - 1] = 1; queue.push(idx - 1) }
  if (x < fullW - 1 && !isBg[idx + 1] && isWhite(idx + 1)) { isBg[idx + 1] = 1; queue.push(idx + 1) }
  if (y > 0 && !isBg[idx - fullW] && isWhite(idx - fullW)) { isBg[idx - fullW] = 1; queue.push(idx - fullW) }
  if (y < fullH - 1 && !isBg[idx + fullW] && isWhite(idx + fullW)) { isBg[idx + fullW] = 1; queue.push(idx + fullW) }
}

for (let i = 0; i < fullW * fullH; i++) {
  const p = i * 4
  if (isBg[i]) {
    raw[p + 3] = 0
  } else {
    const lum = (raw[p] + raw[p + 1] + raw[p + 2]) / 3
    if (lum > 234) {
      const x = i % fullW
      const y = (i - x) / fullW
      const touchesBg =
        (x > 0 && isBg[i - 1]) ||
        (x < fullW - 1 && isBg[i + 1]) ||
        (y > 0 && isBg[i - fullW]) ||
        (y < fullH - 1 && isBg[i + fullW])
      if (touchesBg) {
        raw[p + 3] = Math.max(0, Math.min(255, Math.round(((255 - lum) / 21) * 255)))
      }
    }
  }
}

// Downsample 2x for crisp fast rendering
const outW = Math.floor(fullW / 2)
const outH = Math.floor(fullH / 2)
const outPng = new PNG({ width: outW, height: outH })

for (let y = 0; y < outH; y++) {
  for (let x = 0; x < outW; x++) {
    let r = 0, g = 0, b = 0, a = 0, wSum = 0
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const p = ((y * 2 + dy) * fullW + (x * 2 + dx)) * 4
        const alpha = raw[p + 3]
        a += alpha
        if (alpha > 0) {
          r += raw[p] * alpha
          g += raw[p + 1] * alpha
          b += raw[p + 2] * alpha
          wSum += alpha
        }
      }
    }
    const op = (y * outW + x) * 4
    outPng.data[op] = wSum ? Math.round(r / wSum) : 0
    outPng.data[op + 1] = wSum ? Math.round(g / wSum) : 0
    outPng.data[op + 2] = wSum ? Math.round(b / wSum) : 0
    outPng.data[op + 3] = Math.round(a / 4)
  }
}

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, PNG.sync.write(outPng))
console.log(`Generated ${OUT} (${outW}x${outH})`)
