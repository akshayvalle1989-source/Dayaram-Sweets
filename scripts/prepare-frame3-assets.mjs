import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const OUT_DIR = path.resolve('public/assets')
fs.mkdirSync(OUT_DIR, { recursive: true })

// 1. Copy exact Sweet & Surrender typography PNGs
const SWEET_SRC =
  'C:/Users/babji/.gemini/antigravity/brain/713fbff0-13f8-4ad8-87db-0637267877e4/.user_uploaded/media_1797422488111_514a53e8.png'
const SURRENDER_SRC =
  'C:/Users/babji/.gemini/antigravity/brain/713fbff0-13f8-4ad8-87db-0637267877e4/.user_uploaded/media_1797422539012_7d0b7e48.png'

fs.copyFileSync(SWEET_SRC, path.join(OUT_DIR, 'sweet-word.png'))
fs.copyFileSync(SURRENDER_SRC, path.join(OUT_DIR, 'surrender-word.png'))
console.log('Copied sweet-word.png and surrender-word.png')

// 2. Crop & normalize both 2D bowls onto identical 660x720 centered canvases
function normalizeBowl(srcPath, outPath, targetW = 660, targetH = 720) {
  const src = PNG.sync.read(fs.readFileSync(srcPath))
  let minX = src.width, maxX = 0, minY = src.height, maxY = 0
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const a = src.data[(y * src.width + x) * 4 + 3]
      if (a > 36) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  const cw = maxX - minX + 1
  const ch = maxY - minY + 1

  // Fit uniformly inside targetW x targetH with 16px safety padding
  const pad = 16
  const scale = Math.min((targetW - pad * 2) / cw, (targetH - pad * 2) / ch)
  const drawW = Math.round(cw * scale)
  const drawH = Math.round(ch * scale)
  const offX = Math.round((targetW - drawW) / 2)
  const offY = Math.round((targetH - drawH) / 2)

  const out = new PNG({ width: targetW, height: targetH })
  for (let y = 0; y < drawH; y++) {
    const sy = Math.min(src.height - 1, minY + Math.floor(y / scale))
    for (let x = 0; x < drawW; x++) {
      const sx = Math.min(src.width - 1, minX + Math.floor(x / scale))
      const si = (sy * src.width + sx) * 4
      const di = ((offY + y) * targetW + (offX + x)) * 4
      const a = src.data[si + 3]
      // Strip ultra-faint (< 28) stray corner watermark/noise pixels cleanly
      if (a < 28) {
        out.data[di] = out.data[di + 1] = out.data[di + 2] = out.data[di + 3] = 0
      } else {
        out.data[di] = src.data[si]
        out.data[di + 1] = src.data[si + 1]
        out.data[di + 2] = src.data[si + 2]
        out.data[di + 3] = a
      }
    }
  }
  fs.writeFileSync(outPath, PNG.sync.write(out))
  console.log(`Normalized ${path.basename(outPath)} (${cw}x${ch} -> ${targetW}x${targetH})`)
}

normalizeBowl(
  'C:/Users/babji/.gemini/antigravity/brain/713fbff0-13f8-4ad8-87db-0637267877e4/.user_uploaded/media_1797422575560_fa3aa59d.png',
  path.join(OUT_DIR, 'gulab-jamun-bowl.png')
)
normalizeBowl(
  'C:/Users/babji/.gemini/antigravity/brain/713fbff0-13f8-4ad8-87db-0637267877e4/.user_uploaded/media_1797422630193_d0321aad.png',
  path.join(OUT_DIR, 'besan-ladoo-bowl.png')
)

// 3. Extract clean rosemilk perimeter frame from ./references/Frame 3.png
const F3 = PNG.sync.read(fs.readFileSync(path.resolve('references/Frame 3.png')))
const SW = F3.width // 4160
const SH = F3.height // 2114
const cropSW = 3928
const W = Math.floor(cropSW / 2) // 1964
const H = Math.floor(SH / 2) // 1057
const data = new Uint8Array(W * H * 4)

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const sx = x * 2
    const sy = y * 2
    let r = 0, g = 0, b = 0
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const i = ((sy + dy) * SW + (sx + dx)) * 4
        r += F3.data[i]
        g += F3.data[i + 1]
        b += F3.data[i + 2]
      }
    }
    const o = (y * W + x) * 4
    data[o] = Math.round(r / 4)
    data[o + 1] = Math.round(g / 4)
    data[o + 2] = Math.round(b / 4)
    data[o + 3] = 255
  }
}

// Replace top-right Dayaram's crest area in Frame 3 using clean upper-left / top-center rose milk perimeter (flipped horizontally)
function featheredCopy(dstX0, dstY0, dstX1, dstY1, srcX0, srcY0, srcW, srcH, flipX = false, flipY = false, feather = 18) {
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

// Clean the top-right crest + "Since" + "Brand which Shares Happiness" from the clean left-side rose milk border
featheredCopy(0.68, 0.02, 0.96, 0.275, 0.14, 0.015, 0.28, 0.25, true, false, 20)

// Clean the entire center interior (bowl + shadow + 3 callout texts + pink lines + brown squares + "Brand which Shares Happiness" remnant)
let cr = 0, cg = 0, cb = 0, cnt = 0
for (let y = Math.floor(0.28 * H); y < Math.floor(0.36 * H); y++) {
  for (let x = Math.floor(0.16 * W); x < Math.floor(0.28 * W); x++) {
    const i = (y * W + x) * 4
    cr += data[i]; cg += data[i + 1]; cb += data[i + 2]; cnt++
  }
}
const baseR = Math.round(cr / cnt)
const baseG = Math.round(cg / cnt)
const baseB = Math.round(cb / cnt)

const mask = new Uint8Array(W * H)
for (let y = 0; y < H; y++) {
  const ny = y / H
  for (let x = 0; x < W; x++) {
    const nx = x / W
    const i = y * W + x
    const p = i * 4
    const r = data[p], g = data[p + 1], b = data[p + 2]
    const isNearWhite = r >= 232 && g >= 230 && b >= 224 && Math.abs(r - g) < 12
    const inInnerBowlOrText =
      (nx >= 0.31 && nx <= 0.66 && ny >= 0.21 && ny <= 0.76) || // bowl + shadow
      (nx >= 0.125 && nx <= 0.38 && ny >= 0.36 && ny <= 0.72) || // left callout + pink line
      (nx >= 0.56 && nx <= 0.83 && ny >= 0.28 && ny <= 0.84) || // right callouts + pink lines
      (nx >= 0.70 && nx <= 0.90 && ny >= 0.24 && ny <= 0.305)   // "Brand which Shares Happiness" tail
    if (inInnerBowlOrText && !isNearWhite) {
      mask[i] = 1
    }
  }
}

// Dilate mask slightly to catch anti-aliased edges
let dilated = new Uint8Array(mask)
for (let step = 0; step < 5; step++) {
  const next = new Uint8Array(dilated)
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      if (!dilated[i] && (dilated[i - 1] || dilated[i + 1] || dilated[i - W] || dilated[i + W])) {
        next[i] = 1
      }
    }
  }
  dilated = next
}

for (let i = 0; i < W * H; i++) {
  if (!dilated[i]) continue
  const p = i * 4
  data[p] = baseR
  data[p + 1] = baseG
  data[p + 2] = baseB
}

// Smooth feather along boundary of filled pixels
for (let pass = 0; pass < 8; pass++) {
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      if (!dilated[i]) continue
      const p = i * 4
      const pL = (i - 1) * 4, pR = (i + 1) * 4, pT = (i - W) * 4, pB = (i + W) * 4
      data[p] = Math.round((data[pL] + data[pR] + data[pT] + data[pB]) / 4)
      data[p + 1] = Math.round((data[pL + 1] + data[pR + 1] + data[pT + 1] + data[pB + 1]) / 4)
      data[p + 2] = Math.round((data[pL + 2] + data[pR + 2] + data[pT + 2] + data[pB + 2]) / 4)
    }
  }
}

const outBg = new PNG({ width: W, height: H })
outBg.data = Buffer.from(data)
fs.writeFileSync(path.join(OUT_DIR, 'rosemilk-frame-bg.png'), PNG.sync.write(outBg))
console.log(`Generated rosemilk-frame-bg.png (${W}x${H})`)
