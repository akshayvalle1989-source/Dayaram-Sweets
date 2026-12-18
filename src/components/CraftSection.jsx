import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(DrawSVGPlugin)

const BOWL_POSITION_CLASS =
  'absolute z-20 left-1/2 top-[50%] sm:top-[52%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center'
const BOWL_SIZE_CLASS =
  'w-[min(54vw,245px)] sm:w-[min(40vw,445px)] lg:w-[min(32vw,490px)] aspect-[660/720]'

// Unified 660x720 coordinate system matching the Besan Ladoo bowl frame so every square anchor,
// crisp rose-pink pointer line, and Snowfall Fantasy text label stays 100% geometrically locked.
const DESKTOP_CALLOUTS = [
  {
    id: 'crafted',
    ax: 388,
    ay: 274,
    linePath: 'M 388 274 L 542 194 L 664 194',
    textClass: 'left-[103.5%] top-[20.5%] text-left',
    lines: ['Crafted', 'fresh daily'],
  },
  {
    id: 'ingredients',
    ax: 368,
    ay: 410,
    linePath: 'M 368 410 L 542 518 L 646 518',
    textClass: 'left-[101%] top-[65.5%] text-left',
    lines: ['Real', 'ingredients.', 'No shortcuts'],
  },
  {
    id: 'love',
    ax: 196,
    ay: 292,
    linePath: 'M 196 292 L 38 386 L -48 386',
    textClass: 'right-[110.5%] top-[46.5%] text-right',
    lines: ['Made with love', 'and trust in', 'every bite'],
  },
]

// Mobile (< 640px) unified 660x720 callouts routed into the generous upper/lower white space
// around the bowl so every anchor, DrawSVG line, and label stays crisp and unclipped.
const MOBILE_CALLOUTS = [
  {
    id: 'crafted',
    ax: 388,
    ay: 274,
    linePath: 'M 388 274 L 495 -20 L 820 -20',
    textClass: 'right-[-24%] bottom-[104.5%] text-right',
    lines: ['Crafted', 'fresh daily'],
  },
  {
    id: 'ingredients',
    ax: 368,
    ay: 410,
    linePath: 'M 368 410 L 470 628 L 820 628',
    textClass: 'right-[-24%] top-[89%] text-right',
    lines: ['Real', 'ingredients.', 'No shortcuts'],
  },
  {
    id: 'love',
    ax: 196,
    ay: 292,
    linePath: 'M 196 292 L 105 -20 L -160 -20',
    textClass: 'left-[-24%] bottom-[104.5%] text-left',
    lines: ['Made with love', 'and trust in', 'every bite'],
  },
]

/**
 * Frame 2 — Craft & Ingredients Section:
 * - Spotless 4K Rosemilk + rose petals + pistachio/almond perimeter background
 * - 2D Bowl of Besan Ladoos centered cleanly below the transparent Header
 * - 3 unified SVG-locked callout markings with Snowfall Fantasy typography
 */
export default function CraftSection({
  active,
  bgRef,
  morphBoxRef,
  jamunMorphRef,
  besanMorphRef,
}) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  )
  const anchorRefs = useRef([])
  const lineRefs = useRef([])
  const textRefs = useRef([])
  const calloutTlRef = useRef(null)
  const hasRevealedRef = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = (e) => {
      hasRevealedRef.current = false
      setIsMobile(e.matches)
    }
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const callouts = isMobile ? MOBILE_CALLOUTS : DESKTOP_CALLOUTS
  const anchorSize = isMobile ? 42 : 32
  const strokeWidth = isMobile ? 5.0 : 3.8

  useLayoutEffect(() => {
    const anchors = anchorRefs.current.filter(Boolean)
    const lines = lineRefs.current.filter(Boolean)
    const texts = textRefs.current.filter(Boolean)
    if (!anchors.length || !lines.length || !texts.length) return

    if (!active) {
      hasRevealedRef.current = false
      calloutTlRef.current?.kill()
      gsap.set(anchors, { scale: 0.3, opacity: 0, transformOrigin: 'center center' })
      gsap.set(lines, { drawSVG: '0%', opacity: 0 })
      gsap.set(texts, { opacity: 0, y: 12 })
      return
    }

    if (hasRevealedRef.current) return
    hasRevealedRef.current = true

    calloutTlRef.current?.kill()
    const tl = gsap.timeline()

    callouts.forEach((_, idx) => {
      const anchor = anchorRefs.current[idx]
      const line = lineRefs.current[idx]
      const text = textRefs.current[idx]
      if (!anchor || !line || !text) return

      const t0 = 0.06 + idx * 0.36
      tl.fromTo(
        anchor,
        { scale: 0.3, opacity: 0, transformOrigin: 'center center' },
        { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(1.8)' },
        t0
      )
        .set(line, { opacity: 1 }, t0 + 0.12)
        .fromTo(
          line,
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: 0.38, ease: 'power2.out' },
          t0 + 0.12
        )
        .fromTo(
          text,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.38,
            ease: 'power3.out',
          },
          t0 + 0.26
        )
    })

    calloutTlRef.current = tl
  }, [active, isMobile, callouts])

  useEffect(() => {
    return () => {
      calloutTlRef.current?.kill()
      hasRevealedRef.current = false
    }
  }, [])

  return (
    <section
      aria-label="Crafted Fresh Daily — Ingredients & Tradition"
      className="relative w-full h-[100svh] min-h-[620px] overflow-hidden bg-[#F4F4EE]"
    >
      {/* Spotless 4K Rosemilk + Rose Petals + Pistachio/Almond Perimeter Frame Backdrop */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-no-repeat bg-cover bg-center pointer-events-none will-change-transform"
        style={{ backgroundImage: "url('/assets/rosemilk-frame-bg.png')" }}
      />

      {/* Main Frame 2 Composition Stage */}
      <div className="relative z-10 w-full h-full mx-auto max-w-[1720px]">
        {/* Central Bowl Container positioned cleanly below the transparent Header */}
        <div className={BOWL_POSITION_CLASS} style={{ perspective: '1200px' }}>
          <div
            ref={morphBoxRef}
            className={`relative ${BOWL_SIZE_CLASS} will-change-transform`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Soft grounded studio contact shadow under bowl base */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 bottom-[7%] -translate-x-1/2 w-[70%] h-[15%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(46,24,18,0.32)_0%,rgba(46,24,18,0.10)_54%,transparent_76%)] blur-[6px]"
            />

            {/* Hidden incoming face ref kept for timeline compatibility */}
            <img
              ref={jamunMorphRef}
              src="/assets/gulab-jamun-bowl.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="absolute inset-0 z-10 w-full h-full object-contain select-none pointer-events-none opacity-0"
              style={{ backfaceVisibility: 'hidden' }}
            />

            {/* Besan Ladoo bowl face */}
            <img
              ref={besanMorphRef}
              src="/assets/besan-ladoo-bowl.png"
              alt="Bowl of handcrafted besan ladoos"
              draggable={false}
              className="relative z-20 w-full h-full object-contain select-none pointer-events-none will-change-transform drop-shadow-[-6px_16px_20px_rgba(42,22,6,0.28)]"
              style={{ backfaceVisibility: 'hidden' }}
            />

            {/* Unified SVG Callout Overlay (exact 660x720 match -> zero misalignment on mobile & desktop) */}
            <div className="pointer-events-none select-none">
              <svg
                viewBox="0 0 660 720"
                fill="none"
                className="absolute inset-0 z-30 w-full h-full overflow-visible"
              >
                {callouts.map((item, idx) => (
                  <g key={`${isMobile ? 'm' : 'd'}-${item.id}`}>
                    <path
                      ref={(el) => {
                        lineRefs.current[idx] = el
                      }}
                      d={item.linePath}
                      stroke="#E12D6C"
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      ref={(el) => {
                        anchorRefs.current[idx] = el
                      }}
                      x={item.ax - anchorSize / 2}
                      y={item.ay - anchorSize / 2}
                      width={anchorSize}
                      height={anchorSize}
                      rx="2"
                      fill="rgba(164, 124, 90, 0.72)"
                      stroke="rgba(246, 224, 198, 0.78)"
                      strokeWidth="2"
                    />
                  </g>
                ))}
              </svg>

              {/* Crisp Snowfall Fantasy Callout Copy (zero shadow/glow) */}
              {callouts.map((item, idx) => (
                <div
                  key={`${isMobile ? 'm' : 'd'}-${item.id}`}
                  ref={(el) => {
                    textRefs.current[idx] = el
                  }}
                  className={`absolute z-30 font-snowfall font-normal text-[#140E0A] text-[15.5px] min-[400px]:text-[17px] sm:text-[clamp(1.2rem,2.05vw,1.95rem)] leading-[1.12] sm:leading-[1.16] tracking-[-0.01em] whitespace-nowrap will-change-transform ${item.textClass}`}
                >
                  {item.lines.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
