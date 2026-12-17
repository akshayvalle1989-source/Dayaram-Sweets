import React from 'react'

/**
 * Curved Arc Scroll Transition SVG clipPath definition (matching osmo-arc-scroll-transition).
 * `arcPathRef` is scrubbed via GSAP `attr: { d: ... }` in App.jsx using objectBoundingBox
 * coordinates (0..1) so Frame 4 rises from the bottom in a convex dome arc and flattens out
 * smoothly to fill 100% of the viewport.
 */
export const ARC_PATH_START = 'M 0 1.05 Q 0.5 1.05 1 1.05 L 1 1.05 L 0 1.05 Z'
export const ARC_PATH_PEAK = 'M 0 0.56 Q 0.5 -0.18 1 0.56 L 1 1.05 L 0 1.05 Z'
export const ARC_PATH_FULL = 'M 0 0 Q 0.5 0 1 0 L 1 1.05 L 0 1.05 Z'

export default function ArcScrollTransition({ arcPathRef }) {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      className="absolute pointer-events-none"
    >
      <defs>
        <clipPath id="frame4ArcClip" clipPathUnits="objectBoundingBox">
          <path ref={arcPathRef} d={ARC_PATH_START} />
        </clipPath>
      </defs>
    </svg>
  )
}
