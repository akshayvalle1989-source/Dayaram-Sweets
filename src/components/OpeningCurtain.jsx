import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import DayaramLogo from './DayaramLogo'

const COLUMN_COUNT = 12

/**
 * Column-wipe opening curtain built directly from ./references/OPENING CURTAIN.png
 * (optimized to /assets/opening-curtain.jpg for instant decode).
 * Waits until curtain & hero textures are ready, then wipes 12 vertical columns upward
 * sequentially in an Osmo-style column wipe, triggering synced hero animations.
 */
export default function OpeningCurtain({ onWipeStart, onComplete }) {
  const containerRef = useRef(null)
  const columnsRef = useRef([])
  const onWipeStartRef = useRef(onWipeStart)
  const onCompleteRef = useRef(onComplete)
  const [assetsReady, setAssetsReady] = useState(false)

  useEffect(() => {
    onWipeStartRef.current = onWipeStart
  }, [onWipeStart])

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    let cancelled = false
    const urls = [
      '/assets/opening-curtain.jpg',
      '/assets/hero-frame-bg.jpg',
      '/assets/tile-silk-bg.jpg',
      '/assets/tile-jalebi-silk.jpg',
      '/assets/tile-kajukatli-burgundy.jpg',
      '/assets/tile-kalakand.jpg',
      '/assets/tile-gift-hamper.jpg',
      '/assets/gulab-jamun-bowl.png',
      '/assets/besan-ladoo-bowl.png',
      '/assets/motichoor-ladoo.png',
    ]
    const safetyTimer = setTimeout(() => {
      if (!cancelled) setAssetsReady(true)
    }, 1000)

    Promise.all(
      urls.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image()
            img.onload = resolve
            img.onerror = resolve
            img.src = src
          })
      )
    ).then(() => {
      clearTimeout(safetyTimer)
      if (!cancelled) setAssetsReady(true)
    })

    return () => {
      cancelled = true
      clearTimeout(safetyTimer)
    }
  }, [])

  useEffect(() => {
    if (!assetsReady) return
    const cols = columnsRef.current.filter(Boolean)
    if (!cols.length) return

    let wipeTriggered = false
    let completed = false

    const triggerWipe = () => {
      if (wipeTriggered) return
      wipeTriggered = true
      onWipeStartRef.current?.()
    }

    const triggerComplete = () => {
      triggerWipe()
      if (completed) return
      completed = true
      onCompleteRef.current?.()
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: triggerComplete,
      })

      tl.to({}, { duration: 0.45 })
        .addLabel('wipe')
        .call(triggerWipe, null, 'wipe')
        .to(
          cols,
          {
            yPercent: -104,
            duration: 1.1,
            ease: 'power4.inOut',
            stagger: {
              each: 0.04,
              from: 'start',
            },
          },
          'wipe'
        )
    }, containerRef)

    return () => ctx.revert()
  }, [assetsReady])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 flex overflow-hidden pointer-events-none select-none"
    >
      {Array.from({ length: COLUMN_COUNT }).map((_, index) => (
        <div
          key={index}
          ref={(el) => {
            columnsRef.current[index] = el
          }}
          className="relative h-full overflow-hidden will-change-transform bg-[#043624]"
          style={{
            width: `${100 / COLUMN_COUNT}%`,
            boxShadow: 'inset -1px 0 0 rgba(255, 232, 185, 0.14)',
          }}
        >
          {/* Each slice maps cleanly to its exact horizontal strip of the 4K jalebi curtain + centered Dayaram's logo */}
          <div
            className="absolute top-0 h-full bg-no-repeat flex items-center justify-center"
            style={{
              width: `${COLUMN_COUNT * 100}%`,
              left: `${-index * 100}%`,
              backgroundImage: "url('/assets/opening-curtain.jpg')",
              backgroundSize: 'cover',
              backgroundPosition: 'center center',
            }}
          >
            <DayaramLogo
              variant="curtain"
              svgClassName="w-[74vw] sm:w-[48vw] max-w-[820px]"
              sinceClassName="text-[14px] sm:text-[20px] lg:text-[24px] -mb-[8px]"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#011c12]/45 to-transparent pointer-events-none" />
        </div>
      ))}
    </div>
  )
}
