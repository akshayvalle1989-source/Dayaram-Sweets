import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const SRC = path.resolve('references/Frame 1.png')
const OUT = path.resolve('public/assets/hero-frame-bg.png')

const srcBuf = fs.readFileSync(SRC)
const srcPng = PNG.sync.read(srcBuf)
const SW = srcPng.width // 4160
const SH = srcPng.height // 2080

// Crop out the white right-side export margin (x >= 0.949 of SW) and downsample 2x
const cropSW = Math.floor(SW * 0.949)
const W = Math.floor(cropSW / 2)
const H = Math.floor(SH / 2)
const data = new Uint8Array(W * H * 4)

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const sx = x * 2
    const sy = y * 2
    let r = 0, g = 0, b = 0
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const idx = ((sy + dy) * SW + (sx + dx)) * 4
        r += srcPng.data[idx]
        g += srcPng.data[idx + 1]
        b += srcPng.data[idx + 2]
      }
    }
    const outIdx = (y * W + x) * 4
    data[outIdx] = Math.round(r / 4)
    data[outIdx + 1] = Math.round(g / 4)
    data[outIdx + 2] = Math.round(b / 4)
    data[outIdx + 3] = 255
  }
}

const toOrigNx = (nx) => nx * 0.949

function inBox(nx, ny, x0, y0, x1, y1) {
  return nx >= x0 && nx <= x1 && ny >= y0 && ny <= y1
}

function isNeutralDark(r, g, b, thresh = 205) {
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  return mx < thresh && mx - mn < 46
}

function featheredCopy(dstX0, dstY0, dstX1, dstY1, srcX0, srcY0, srcW, srcH, flipX = false, flipY = false, feather = 20) {
  const x0 = Math.max(0, Math.floor(dstX0 * W))
  const y0 = Math.max(0, Math.floor(dstY0 * H))
  const x1 = Math.min(W - 1, Math.floor(dstX1 * W))
  const y1 = Math.min(H - 1, Math.floor(dstY1 * H))
  const sx0 = Math.floor(srcX0 * W)
  const sy0 = Math.floor(srcY0 * H)
  const sw = Math.max(1, Math.floor(srcW * W))
  const sh = Math.max(1, Math.floor(srcH * H))

  const copy = new Uint8Array(data)
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / Math.max(1, x1 - x0)
      const v = (y - y0) / Math.max(1, y1 - y0)
      const rx = sx0 + Math.floor((flipX ? 1 - u : u) * (sw - 1))
      const ry = sy0 + Math.floor((flipY ? 1 - v : v) * (sh - 1))
      const sp = (ry * W + rx) * 4
      const dp = (y * W + x) * 4
      const distEdge = Math.min(x - x0, x1 - x, y - y0, y1 - y)
      const alpha = Math.min(1, distEdge / feather)
      data[dp] = Math.round(copy[dp] * (1 - alpha) + copy[sp] * alpha)
      data[dp + 1] = Math.round(copy[dp + 1] * (1 - alpha) + copy[sp + 1] * alpha)
      data[dp + 2] = Math.round(copy[dp + 2] * (1 - alpha) + copy[sp + 2] * alpha)
    }
  }
}

function inpaintMask(mask, passes = 45) {
  let dilated = new Uint8Array(mask)
  for (let step = 0; step < 5; step++) {
    const next = new Uint8Array(dilated)
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x
        if (dilated[i]) continue
        if (dilated[i - 1] || dilated[i + 1] || dilated[i - W] || dilated[i + W]) {
          next[i] = 1
        }
      }
    }
    dilated = next
  }

  const leftDist = new Int32Array(W * H).fill(1e6)
  const leftColor = new Uint8Array(W * H * 3)
  const rightDist = new Int32Array(W * H).fill(1e6)
  const rightColor = new Uint8Array(W * H * 3)
  const topDist = new Int32Array(W * H).fill(1e6)
  const topColor = new Uint8Array(W * H * 3)
  const botDist = new Int32Array(W * H).fill(1e6)
  const botColor = new Uint8Array(W * H * 3)

  for (let y = 0; y < H; y++) {
    let lastValid = -1
    for (let x = 0; x < W; x++) {
      const idx = y * W + x
      if (!dilated[idx]) lastValid = x
      else if (lastValid !== -1) {
        leftDist[idx] = x - lastValid
        const sp = (y * W + lastValid) * 4
        const cp = idx * 3
        leftColor[cp] = data[sp]; leftColor[cp + 1] = data[sp + 1]; leftColor[cp + 2] = data[sp + 2]
      }
    }
    lastValid = -1
    for (let x = W - 1; x >= 0; x--) {
      const idx = y * W + x
      if (!dilated[idx]) lastValid = x
      else if (lastValid !== -1) {
        rightDist[idx] = lastValid - x
        const sp = (y * W + lastValid) * 4
        const cp = idx * 3
        rightColor[cp] = data[sp]; rightColor[cp + 1] = data[sp + 1]; rightColor[cp + 2] = data[sp + 2]
      }
    }
  }

  for (let x = 0; x < W; x++) {
    let lastValid = -1
    for (let y = 0; y < H; y++) {
      const idx = y * W + x
      if (!dilated[idx]) lastValid = y
      else if (lastValid !== -1) {
        topDist[idx] = y - lastValid
        const sp = (lastValid * W + x) * 4
        const cp = idx * 3
        topColor[cp] = data[sp]; topColor[cp + 1] = data[sp + 1]; topColor[cp + 2] = data[sp + 2]
      }
    }
    lastValid = -1
    for (let y = H - 1; y >= 0; y--) {
      const idx = y * W + x
      if (!dilated[idx]) lastValid = y
      else if (lastValid !== -1) {
        botDist[idx] = lastValid - y
        const sp = (lastValid * W + x) * 4
        const cp = idx * 3
        botColor[cp] = data[sp]; botColor[cp + 1] = data[sp + 1]; botColor[cp + 2] = data[sp + 2]
      }
    }
  }

  const maskedIndices = []
  for (let i = 0; i < W * H; i++) {
    if (!dilated[i]) continue
    maskedIndices.push(i)
    const cp = i * 3
    const wL = leftDist[i] < 1e5 ? 1 / (leftDist[i] + 1) : 0
    const wR = rightDist[i] < 1e5 ? 1 / (rightDist[i] + 1) : 0
    const wT = topDist[i] < 1e5 ? 1 / (topDist[i] + 1) : 0
    const wB = botDist[i] < 1e5 ? 1 / (botDist[i] + 1) : 0
    const wSum = wL + wR + wT + wB || 1
    const p = i * 4
    data[p] = Math.round((leftColor[cp] * wL + rightColor[cp] * wR + topColor[cp] * wT + botColor[cp] * wB) / wSum)
    data[p + 1] = Math.round((leftColor[cp + 1] * wL + rightColor[cp + 1] * wR + topColor[cp + 1] * wT + botColor[cp + 1] * wB) / wSum)
    data[p + 2] = Math.round((leftColor[cp + 2] * wL + rightColor[cp + 2] * wR + topColor[cp + 2] * wT + botColor[cp + 2] * wB) / wSum)
  }

  for (let iter = 0; iter < passes; iter++) {
    for (let k = 0; k < maskedIndices.length; k++) {
      const idx = maskedIndices[k]
      const x = idx % W
      const y = (idx - x) / W
      let sr = 0, sg = 0, sb = 0, cnt = 0
      if (x > 0) { const p = (idx - 1) * 4; sr += data[p]; sg += data[p + 1]; sb += data[p + 2]; cnt++ }
      if (x < W - 1) { const p = (idx + 1) * 4; sr += data[p]; sg += data[p + 1]; sb += data[p + 2]; cnt++ }
      if (y > 0) { const p = (idx - W) * 4; sr += data[p]; sg += data[p + 1]; sb += data[p + 2]; cnt++ }
      if (y < H - 1) { const p = (idx + W) * 4; sr += data[p]; sg += data[p + 1]; sb += data[p + 2]; cnt++ }
      const p = idx * 4
      data[p] = Math.round(sr / cnt)
      data[p + 1] = Math.round(sg / cnt)
      data[p + 2] = Math.round(sb / cnt)
    }
  }
  return maskedIndices.length
}

// Step 1: Replace top header frosted bar (ny 0.025..0.195) using clean bottom rabdi edge (ny 0.915..0.998)
featheredCopy(0.055, 0.025, 0.968, 0.192, 0.08, 0.918, 0.80, 0.08, true, true, 16)
// Clean "Since" and "Brand which Shares Happiness" above/below logo
featheredCopy(0.86, 0.01, 0.95, 0.055, 0.25, 0.005, 0.08, 0.038, true, false, 10)
featheredCopy(0.75, 0.172, 0.95, 0.218, 0.22, 0.185, 0.16, 0.04, true, false, 14)

// Step 2: Replace right stats card (nx 0.84..0.999, ny 0.25..0.63) using clean left-side rabdi edge flipped horizontally
featheredCopy(0.84, 0.25, 0.999, 0.632, 0.004, 0.47, 0.145, 0.36, true, false, 18)

// Step 3: Now mask "Sweet", "Surrender.", and central bowl cleanly
const mask = new Uint8Array(W * H)
const bowlCx = 0.498 / 0.949
const bowlCy = 0.482
const bowlRx = 0.168 / 0.949
const bowlRy = 0.308

for (let y = 0; y < H; y++) {
  const ny = y / H
  for (let x = 0; x < W; x++) {
    const nx = x / W
    const origNx = toOrigNx(nx)
    const idx = y * W + x
    const p = idx * 4
    const r = data[p], g = data[p + 1], b = data[p + 2]

    const dx = (nx - bowlCx) / bowlRx
    const dy = (ny - bowlCy) / bowlRy
    if (dx * dx + dy * dy <= 1.0) {
      mask[idx] = 1
      continue
    }

    if (inBox(origNx, ny, 0.03, 0.20, 0.39, 0.45) && isNeutralDark(r, g, b, 205)) {
      mask[idx] = 1
      continue
    }

    if (inBox(origNx, ny, 0.12, 0.635, 0.935, 0.93) && isNeutralDark(r, g, b, 205)) {
      mask[idx] = 1
      continue
    }
  }
}

const count = inpaintMask(mask, 48)

const outPng = new PNG({ width: W, height: H })
outPng.data = Buffer.from(data)
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, PNG.sync.write(outPng))
console.log(`Generated ${OUT} (${W}x${H}), inpainted ${count} px`)
