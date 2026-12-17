import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'

const STATS = [
  {
    target: 100000,
    suffix: '+',
    label: 'Happy Customers!',
    format: (n) => Math.round(n).toLocaleString('en-IN'),
  },
  {
    target: 1000,
    suffix: '+',
    label: 'Daily Orders',
    format: (n) => Math.round(n).toString(),
  },
  {
    target: 50,
    suffix: '+',
    label: 'Handcrafted Sweets',
    format: (n) => Math.round(n).toString(),
  },
]

/**
 * Right-side frosted glass statistics panel matching Frame 1.png & the 5-second stats video:
 * - Animated count-up from 0 -> target with power3.out easing (matching the video's smooth deceleration)
 * - Staggered vertical rise & fade reveal inside a frosted glass backdrop frame
 */
export default function StatsCard({ active }) {
  const cardRef = useRef(null)
  const rowRefs = useRef([])
  const numRefs = useRef([])

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    if (!active) {
      gsap.set(card, { opacity: 0, x: 40 })
      gsap.set(rowRefs.current.filter(Boolean), { opacity: 0, y: 18 })
      numRefs.current.forEach((el, idx) => {
        if (el) el.textContent = `0${STATS[idx].suffix}`
      })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline()

      tl.to(card, {
        opacity: 1,
        x: 0,
        duration: 0.72,
        ease: 'power3.out',
      })

      STATS.forEach((stat, idx) => {
        const row = rowRefs.current[idx]
        const numEl = numRefs.current[idx]
        const counter = { val: 0 }
        const delay = 0.08 + idx * 0.14

        tl.to(
          row,
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
          },
          delay
        )

        tl.to(
          counter,
          {
            val: stat.target,
            duration: 1.65,
            ease: 'power3.out',
            onUpdate: () => {
              if (numEl) {
                numEl.textContent = `${stat.format(counter.val)}${stat.suffix}`
              }
            },
          },
          delay
        )
      })
    }, cardRef)

    return () => ctx.revert()
  }, [active])

  return (
    <aside
      ref={cardRef}
      aria-label="Dayaram's Sweets Milestones"
      className="glass-stats-panel rounded-2xl sm:rounded-[18px] px-3 py-3 sm:px-4 sm:py-4 lg:px-5 lg:py-5 w-[138px] sm:w-[168px] lg:w-[196px] text-center select-none will-change-transform"
    >
      <div className="flex flex-col gap-2.5 sm:gap-3.5 lg:gap-4">
        {STATS.map((stat, idx) => (
          <div
            key={stat.label}
            ref={(el) => {
              rowRefs.current[idx] = el
            }}
            className="flex flex-col items-center leading-none"
          >
            <span
              ref={(el) => {
                numRefs.current[idx] = el
              }}
              className="font-runtime font-normal text-[21px] sm:text-[26px] lg:text-[31px] tracking-tight text-[#821532] tabular-nums drop-shadow-[0_1px_1px_rgba(255,255,255,0.45)]"
            >
              {stat.format(stat.target)}
              {stat.suffix}
            </span>
            <span className="mt-1 font-runtime font-normal text-[11px] sm:text-[12.5px] lg:text-[13.5px] text-[#821532] tracking-tight">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </aside>
  )
}

