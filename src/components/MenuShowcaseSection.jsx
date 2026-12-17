import React, { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(DrawSVGPlugin)

const MENU_ROWS = [
  {
    id: 'sweets',
    category: 'Pure Ghee Sweets',
    items: ['Andhra', 'Bengali', 'Khova'],
  },
  {
    id: 'snacks',
    category: 'Snacks & Savouries',
    items: ['Dry Fruits', 'Namkeens', 'Mixtures'],
  },
  {
    id: 'chaats',
    category: 'Chaats & Chinese',
    items: ['South/North Indian', 'Tandoor', 'North Indian'],
  },
]

// Exact stadium capsule SVG path matching viewBox="0 0 256 60" (zero scale distortion)
const CAPSULE_PATH =
  'M 30 1.2 L 226 1.2 A 28.8 28.8 0 0 1 254.8 30 A 28.8 28.8 0 0 1 226 58.8 L 30 58.8 A 28.8 28.8 0 0 1 1.2 30 A 28.8 28.8 0 0 1 30 1.2 Z'

/**
 * Frame 4 — Menu Showcase matching ./references/Frame 4.png:
 * - "Order now!" crimson-framed cream pill button with tactile hover & spring entrance
 * - "Decadence for Every Craving." swooping in from outside right edge
 * - 4 staggered horizontal divider lines concurrent with left category headers
 * - 9 curved menu pills whose SVG capsule borders draw 0% -> 100% into a clean net contour
 */
export default function MenuShowcaseSection({ active, onOrderClick }) {
  const orderBtnRef = useRef(null)
  const headlineRef = useRef(null)
  const dividerRefs = useRef([])
  const headerRefs = useRef([])
  const pillLabelRefs = useRef([])
  const pillBorderRefs = useRef([])
  const tlRef = useRef(null)
  const hasEnteredRef = useRef(false)

  useLayoutEffect(() => {
    const orderBtn = orderBtnRef.current
    const headline = headlineRef.current
    const dividers = dividerRefs.current.filter(Boolean)
    const headers = headerRefs.current.filter(Boolean)
    const labels = pillLabelRefs.current.filter(Boolean)
    const borders = pillBorderRefs.current.filter(Boolean)

    if (
      !orderBtn ||
      !headline ||
      !dividers.length ||
      !headers.length ||
      !labels.length ||
      !borders.length
    ) {
      return
    }

    const headlineStartX = Math.round(window.innerWidth * 1.05)

    if (!active) {
      hasEnteredRef.current = false
      tlRef.current?.kill()
      gsap.set(orderBtn, { scale: 0.78, y: 20, opacity: 0 })
      gsap.set(headline, { x: headlineStartX, opacity: 0 })
      gsap.set(dividers, { scaleX: 0, opacity: 0, transformOrigin: 'left center' })
      gsap.set(headers, { x: -26, opacity: 0 })
      gsap.set(labels, { y: 12, opacity: 0 })
      gsap.set(borders, { drawSVG: '0%', opacity: 0 })
      return
    }

    if (hasEnteredRef.current) return
    hasEnteredRef.current = true

    tlRef.current?.kill()
    const tl = gsap.timeline()

    // 1. Swoop "Decadence for Every Craving." in from outside right edge
    tl.fromTo(
      headline,
      { x: headlineStartX, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.92, ease: 'power4.out' },
      0.04
    )

    // 2. Tactile spring entrance for "Order now!" pill button
    tl.fromTo(
      orderBtn,
      { scale: 0.78, y: 20, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.68, ease: 'back.out(1.75)' },
      0.14
    )

    // 3. Staggered horizontal lines + left category headers + pills + delayed net contour border draw
    MENU_ROWS.forEach((row, rowIdx) => {
      const tRow = 0.28 + rowIdx * 0.28
      const divider = dividerRefs.current[rowIdx]
      const header = headerRefs.current[rowIdx]
      const rowLabels = [0, 1, 2].map((i) => pillLabelRefs.current[rowIdx * 3 + i]).filter(Boolean)
      const rowBorders = [0, 1, 2].map((i) => pillBorderRefs.current[rowIdx * 3 + i]).filter(Boolean)

      if (divider) {
        tl.to(
          divider,
          { scaleX: 1, opacity: 1, duration: 0.56, ease: 'power3.out' },
          tRow
        )
      }

      if (header) {
        tl.to(
          header,
          { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
          tRow + 0.04
        )
      }

      if (rowLabels.length) {
        tl.to(
          rowLabels,
          { y: 0, opacity: 1, duration: 0.44, stagger: 0.055, ease: 'power2.out' },
          tRow + 0.06
        )
      }

      // Draw curved capsule border contours from 0% -> 100% after a short delay
      if (rowBorders.length) {
        tl.set(rowBorders, { opacity: 1 }, tRow + 0.16).to(
          rowBorders,
          {
            drawSVG: '100%',
            duration: 0.58,
            stagger: 0.065,
            ease: 'power2.inOut',
          },
          tRow + 0.16
        )
      }
    })

    // Final closing bottom horizontal divider line
    const bottomDivider = dividerRefs.current[MENU_ROWS.length]
    if (bottomDivider) {
      tl.to(
        bottomDivider,
        { scaleX: 1, opacity: 1, duration: 0.56, ease: 'power3.out' },
        0.28 + MENU_ROWS.length * 0.28
      )
    }

    tlRef.current = tl
  }, [active])

  useEffect(() => {
    return () => {
      tlRef.current?.kill()
      hasEnteredRef.current = false
    }
  }, [])

  return (
    <section
      aria-label="Menu Showcase — Decadence for Every Craving"
      className="relative w-full h-full bg-white overflow-hidden flex flex-col pt-[96px] sm:pt-[114px] lg:pt-[128px] pb-5 sm:pb-7 px-5 sm:px-10 lg:px-14"
    >
      <div className="w-full max-w-[1440px] mx-auto my-auto flex flex-col">
        {/* Top Row: "Order now!" Pill Button (left) + "Decadence for Every Craving." (right) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 pb-4 sm:pb-6 lg:pb-8">
          <div className="flex-shrink-0 pl-0 sm:pl-2 lg:pl-6">
            <button
              ref={orderBtnRef}
              type="button"
              onClick={() => onOrderClick?.('order')}
              className="group relative inline-flex items-center justify-center p-[7px] sm:p-[9px] rounded-full bg-gradient-to-b from-[#C70000] to-[#9E0000] shadow-[0_8px_20px_rgba(180,0,0,0.22)] hover:scale-[1.05] hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(186,0,0,0.32)] active:scale-[0.97] transition-all duration-300 ease-out cursor-pointer will-change-transform"
            >
              <span className="inline-flex items-center justify-center rounded-full bg-[#FAF5E6] group-hover:bg-[#FFF9EB] px-6 sm:px-8 lg:px-9 py-1.5 sm:py-2 transition-colors">
                <span className="font-script font-bold whitespace-nowrap text-[1.6rem] sm:text-[2.1rem] lg:text-[2.4rem] leading-none text-[#0E0B08] tracking-tight">
                  Order now!
                </span>
              </span>
            </button>
          </div>

          <h2
            ref={headlineRef}
            className="font-display font-normal text-[#0C0906] text-[clamp(1.6rem,3.9vw,3.75rem)] leading-[1.04] tracking-[-0.03em] sm:text-right will-change-transform"
          >
            Decadence for Every Craving.
          </h2>
        </div>

        {/* Menu Table: 4 Horizontal Hairline Dividers + 3 Category Rows + 9 Curved Net Contour Pills */}
        <div className="relative w-full">
          {MENU_ROWS.map((row, rowIdx) => (
            <React.Fragment key={row.id}>
              {/* Horizontal Divider Line */}
              <div
                ref={(el) => {
                  dividerRefs.current[rowIdx] = el
                }}
                className="w-full h-[1px] bg-[#2D2722]/75 will-change-transform"
              />

              {/* Category Header + 3 Curved Menu Pills */}
              <div className="grid grid-cols-1 md:grid-cols-[minmax(190px,24%)_1fr] items-center gap-3 md:gap-6 py-3 sm:py-4 lg:py-6">
                <h3
                  ref={(el) => {
                    headerRefs.current[rowIdx] = el
                  }}
                  className="font-slab font-medium text-[#120F0C] text-[1.05rem] sm:text-[1.3rem] lg:text-[1.48rem] tracking-[-0.015em] will-change-transform"
                >
                  {row.category}
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 lg:gap-6">
                  {row.items.map((label, colIdx) => {
                    const flatIdx = rowIdx * 3 + colIdx
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => onOrderClick?.('order')}
                        className="group relative w-full aspect-[256/60] flex items-center justify-center rounded-full hover:bg-[#FAF5E6]/85 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer"
                      >
                        {/* Animated 0% -> 100% DrawSVG Net Contour Capsule Border */}
                        <svg
                          viewBox="0 0 256 60"
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                        >
                          <path
                            ref={(el) => {
                              pillBorderRefs.current[flatIdx] = el
                            }}
                            d={CAPSULE_PATH}
                            fill="none"
                            stroke="#181512"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                          />
                        </svg>

                        <span
                          ref={(el) => {
                            pillLabelRefs.current[flatIdx] = el
                          }}
                          className="relative z-10 px-2 font-body font-medium whitespace-nowrap text-[#110E0B] group-hover:text-[#980000] text-[11px] sm:text-[14px] lg:text-[17px] tracking-[-0.01em] text-center leading-tight transition-colors will-change-transform"
                        >
                          {label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </React.Fragment>
          ))}

          {/* Bottom Closing Horizontal Divider Line */}
          <div
            ref={(el) => {
              dividerRefs.current[MENU_ROWS.length] = el
            }}
            className="w-full h-[1px] bg-[#2D2722]/75 will-change-transform"
          />
        </div>
      </div>
    </section>
  )
}
