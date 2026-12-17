import React, { useMemo } from 'react'

// Exact hex colors sampled from osmo-burn-scroll-transition-1440x900.mp4
export const BURN_COLORS = {
  charred: '#3A1A15',
  crimson: '#9A1F1D',
  vermilion: '#F14710',
  coral: '#FF7B56',
  amber: '#FDC04C',
  cream: '#FFE7CA',
}

const BANDS = [
  { id: 'charred', color: BURN_COLORS.charred, baseThickness: 0.020, minThickness: 0.008, phaseShift: 0.0 },
  { id: 'crimson', color: BURN_COLORS.crimson, baseThickness: 0.036, minThickness: 0.015, phaseShift: 0.45 },
  { id: 'vermilion', color: BURN_COLORS.vermilion, baseThickness: 0.036, minThickness: 0.015, phaseShift: 0.92 },
  { id: 'coral', color: BURN_COLORS.coral, baseThickness: 0.030, minThickness: 0.012, phaseShift: 1.4 },
  { id: 'amber', color: BURN_COLORS.amber, baseThickness: 0.030, minThickness: 0.012, phaseShift: 1.88 },
  { id: 'cream', color: BURN_COLORS.cream, baseThickness: 0.022, minThickness: 0.009, phaseShift: 2.35 },
]

const VIEW_W = 1440
const VIEW_H = 900
const SAMPLES = 36

/**
 * Multi-octave organic flame/burn wave displacement in normalized [0..1] Y units.
 */
function waveOffset(u, progress, layerShift, waveScale) {
  const drift = progress * 4.2 + layerShift
  const w1 = Math.sin(u * Math.PI * 2.4 + drift * 0.65) * 0.034
  const w2 = Math.sin(u * Math.PI * 5.2 - drift * 0.95 + 1.1) * 0.019
  const w3 = Math.cos(u * Math.PI * 9.4 + drift * 1.35 + 0.4) * 0.009
  const w4 = Math.sin(u * Math.PI * 14.8 - drift * 1.7 + layerShift) * 0.004
  return (w1 + w2 + w3 + w4) * waveScale
}

/**
 * Converts an array of [x, y] points into a smooth quadratic-midpoint SVG path fragment.
 */
function smoothPolyline(points, moveFirst = true) {
  if (!points.length) return ''
  let d = `${moveFirst ? 'M' : 'L'} ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`
  for (let i = 1; i < points.length - 1; i++) {
    const xc = ((points[i][0] + points[i + 1][0]) * 0.5).toFixed(2)
    const yc = ((points[i][1] + points[i + 1][1]) * 0.5).toFixed(2)
    d += ` Q ${points[i][0].toFixed(2)} ${points[i][1].toFixed(2)} ${xc} ${yc}`
  }
  const last = points[points.length - 1]
  d += ` L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`
  return d
}

/**
 * Updates the 6 burn band SVG paths and the objectBoundingBox reveal clipPath
 * for the given normalized scroll progress [0..1].
 */
export function updateBurnTransitionPaths(progress, bandPathRefs, clipPathEl) {
  const p = Math.max(0, Math.min(1, progress))
  const waveScale = 0.38 + 0.62 * Math.sin(p * Math.PI)
  // Leading charred crest sweeps from 1.16 (offscreen bottom) to -0.24 (offscreen top)
  const baseY = 1.16 - p * 1.40

  const curves = Array.from({ length: BANDS.length + 1 }, () => new Array(SAMPLES + 1))

  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES
    const y0 = baseY + waveOffset(u, p, 0, waveScale)
    curves[0][i] = y0

    let prevY = y0
    for (let b = 0; b < BANDS.length; b++) {
      const band = BANDS[b]
      const swell =
        Math.sin(u * Math.PI * 3.8 + p * 5.0 + band.phaseShift) * 0.008 * waveScale +
        Math.cos(u * Math.PI * 7.6 - p * 3.5 + band.phaseShift) * 0.004 * waveScale
      const thickness = Math.max(band.minThickness, band.baseThickness + swell)
      const nextWaveY = baseY + (prevY - baseY) + thickness + waveOffset(u, p, band.phaseShift, 0.28 * waveScale)
      const clampedY = Math.max(prevY + band.minThickness, nextWaveY)
      curves[b + 1][i] = clampedY
      prevY = clampedY
    }
  }

  // Update each colored ribbon band
  for (let b = 0; b < BANDS.length; b++) {
    const pathEl = bandPathRefs.current[b]
    if (!pathEl) continue
    const overlap = b < BANDS.length - 1 ? 0.004 : 0
    const topPts = []
    const botPts = []
    for (let i = 0; i <= SAMPLES; i++) {
      const x = (i / SAMPLES) * VIEW_W
      topPts.push([x, curves[b][i] * VIEW_H])
    }
    for (let i = SAMPLES; i >= 0; i--) {
      const x = (i / SAMPLES) * VIEW_W
      botPts.push([x, (curves[b + 1][i] + overlap) * VIEW_H])
    }
    const d = `${smoothPolyline(topPts, true)} ${smoothPolyline(botPts, false)} Z`
    pathEl.setAttribute('d', d)
  }

  // Update objectBoundingBox clipPath revealing Frame 4 below the bottom burn curve
  if (clipPathEl) {
    const clipPts = []
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES
      clipPts.push([u, Math.min(1.06, Math.max(-0.06, curves[BANDS.length][i] - 0.002))])
    }
    const d = `${smoothPolyline(clipPts, true)} L 1.00 1.06 L 0.00 1.06 Z`
    clipPathEl.setAttribute('d', d)
  }
}

/**
 * Osmo-style Burn Scroll Transition (matching osmo-burn-scroll-transition-1440x900.mp4):
 * Uses the exact snippet palette (#3A1A15, #9A1F1D, #F14710, #FF7B56, #FDC04C, #FFE7CA)
 * to sweep upward from bottom to top, burning away Frame 3 and revealing Frame 4 underneath.
 */
export default function BurnScrollTransition({ overlayRef, bandPathRefs, clipPathRef }) {
  const initialClip = useMemo(() => 'M 0 1.06 L 1 1.06 L 1 1.06 L 0 1.06 Z', [])

  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <clipPath id="burnRevealClip" clipPathUnits="objectBoundingBox">
            <path ref={clipPathRef} d={initialClip} />
          </clipPath>
        </defs>
      </svg>

      <div
        ref={overlayRef}
        aria-hidden="true"
        className="absolute inset-0 z-[26] pointer-events-none select-none overflow-hidden"
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="none"
          className="w-full h-full block"
        >
          {BANDS.map((band, idx) => (
            <path
              key={band.id}
              ref={(el) => {
                bandPathRefs.current[idx] = el
              }}
              d=""
              fill={band.color}
            />
          ))}
        </svg>
      </div>
    </>
  )
}
