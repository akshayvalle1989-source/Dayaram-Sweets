import React, { useMemo } from 'react'

/**
 * Generates an Archimedean spiral SVG path starting at the exact center (500, 500)
 * and spiraling outward past the corners of the 1000x1000 viewBox so a thick
 * round-capped stroke completely fills any viewport aspect ratio.
 */
function buildJalebiSpiralPath({
  cx = 500,
  cy = 500,
  turns = 4.5,
  maxRadius = 900,
  steps = 480,
}) {
  const maxTheta = turns * Math.PI * 2
  const points = []

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const theta = t * maxTheta
    const r = t * maxRadius
    const x = cx + Math.cos(theta - Math.PI / 2) * r
    const y = cy + Math.sin(theta - Math.PI / 2) * r
    points.push([x, y])
  }

  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`
  for (let i = 1; i < points.length - 1; i++) {
    const xc = ((points[i][0] + points[i + 1][0]) / 2).toFixed(2)
    const yc = ((points[i][1] + points[i + 1][1]) / 2).toFixed(2)
    d += ` Q ${points[i][0].toFixed(2)} ${points[i][1].toFixed(2)} ${xc} ${yc}`
  }
  const last = points[points.length - 1]
  d += ` L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`
  return d
}

/**
 * Center-out Jalebi Swirl & Unswirl DrawSVG transition overlay.
 * Controlled externally via refs by the ScrollTrigger timeline in App.jsx:
 * 1) Swirls outward (0% 0% -> 0% 100%) as a golden saffron jalebi to fill the page
 * 2) Unswirls cleanly (0% 100% -> 100% 100%) as the same golden jalebi coil,
 *    uncoiling from the center outward to unveil the next frame underneath.
 */
export default function JalebiSwirlTransition({
  overlayRef,
  jalebiCrustRef,
  jalebiBaseRef,
  jalebiSyrupRef,
}) {
  const spiralPath = useMemo(() => buildJalebiSpiralPath({}), [])

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[35] pointer-events-none select-none overflow-hidden"
    >
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        <defs>
          <radialGradient id="jalebiSwirlGrad" cx="50%" cy="50%" r="62%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="45%" stopColor="#EA6A0A" />
            <stop offset="85%" stopColor="#D94E04" />
            <stop offset="100%" stopColor="#B83202" />
          </radialGradient>

          <radialGradient id="jalebiSyrupGrad" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#FFE58F" />
            <stop offset="60%" stopColor="#FFC247" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
        </defs>

        {/* Subtle warm caramelized outer crisp border along the jalebi coil */}
        <path
          ref={jalebiCrustRef}
          d={spiralPath}
          fill="none"
          stroke="#9A2600"
          strokeWidth="246"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.45"
        />

        {/* Primary golden-saffron jalebi coil */}
        <path
          ref={jalebiBaseRef}
          d={spiralPath}
          fill="none"
          stroke="url(#jalebiSwirlGrad)"
          strokeWidth="236"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Inner glistening sugar-syrup highlight rib along the jalebi coil */}
        <path
          ref={jalebiSyrupRef}
          d={spiralPath}
          fill="none"
          stroke="url(#jalebiSyrupGrad)"
          strokeWidth="48"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.58"
        />
      </svg>
    </div>
  )
}
