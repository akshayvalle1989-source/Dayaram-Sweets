import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import DayaramLogo from './DayaramLogo'

const ABOUT_COPY =
  'Serving Vizag since 1975, whilst carrying forward a beloved culinary legacy built on purity and tradition. From handcrafted Indian sweets and crisp savouries to chaats, and sizzling Chinese favourites, our wide menu brings authentic flavours to every celebration and craving.'

// 3x3 motichoor ladoo cluster positions matching ./references/Frame 2.png
const LADOO_CLUSTERS = [
  // Top row
  { id: 'tl', className: 'left-[-1.5%] top-[1.2%] w-[24vw] max-w-[360px] min-w-[165px]' },
  { id: 'tc', className: 'left-1/2 -translate-x-1/2 top-[-1%] w-[24vw] max-w-[360px] min-w-[165px]' },
  { id: 'tr', className: 'right-[-1.5%] top-[1.5%] w-[23.5vw] max-w-[350px] min-w-[160px]' },
  // Middle row (blurred behind the frosted glass card)
  { id: 'ml', className: 'left-[-2.5%] top-[48%] -translate-y-1/2 w-[23.5vw] max-w-[350px] min-w-[160px]' },
  { id: 'mc', className: 'left-1/2 -translate-x-1/2 top-[48%] -translate-y-1/2 w-[25vw] max-w-[375px] min-w-[170px]' },
  { id: 'mr', className: 'right-[-2.5%] top-[47%] -translate-y-1/2 w-[23.5vw] max-w-[350px] min-w-[160px]' },
  // Bottom row
  { id: 'bl', className: 'left-[-1%] bottom-[-2.5%] w-[25vw] max-w-[370px] min-w-[170px]' },
  { id: 'bc', className: 'left-1/2 -translate-x-1/2 bottom-[-3%] w-[26vw] max-w-[390px] min-w-[175px]' },
  { id: 'br', className: 'right-[-1%] bottom-[-2.5%] w-[25vw] max-w-[370px] min-w-[170px]' },
]

/**
 * Frame 2 — About Us section matching ./references/Frame 2.png:
 * 1. Motichoor ladoo pyramid grid arrives first on pure white backdrop
 * 2. Curved maroon-bordered frosted glass card (with Dayaram's crest) rises from bottom
 * 3. About Us serif copy reveals via an Apple-style word-by-word typewriter animation
 */
export default function AboutSection({ active, stageRef }) {
  const sectionRef = useRef(null)
  const ladooRefs = useRef([])
  const cardRef = useRef(null)
  const wordRefs = useRef([])
  const entranceTlRef = useRef(null)
  const hasEnteredRef = useRef(false)

  const words = useMemo(() => ABOUT_COPY.split(/\s+/), [])

  useLayoutEffect(() => {
    const ladoos = ladooRefs.current.filter(Boolean)
    const card = cardRef.current
    const wordEls = wordRefs.current.filter(Boolean)
    if (!card || !ladoos.length || !wordEls.length) return

    if (!active) {
      hasEnteredRef.current = false
      entranceTlRef.current?.kill()
      gsap.set(ladoos, { opacity: 0, scale: 0.92, y: 24 })
      gsap.set(card, { opacity: 0, y: 140, scale: 0.97 })
      gsap.set(wordEls, { opacity: 0.06, y: 8, filter: 'blur(3px)' })
      return
    }

    if (hasEnteredRef.current) return
    hasEnteredRef.current = true

    entranceTlRef.current?.kill()
    const tl = gsap.timeline()

    // 1. Backdrop motichoor ladoo art arrives first
    tl.fromTo(
      ladoos,
      { opacity: 0, scale: 0.92, y: 24 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.62,
        stagger: { each: 0.035, from: 'center' },
        ease: 'power3.out',
      },
      0
    )

    // 2. Curved frosted glass card (with crest) rises smoothly from the bottom of the frame
    tl.fromTo(
      card,
      { opacity: 0, y: 140, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: 'power4.out',
      },
      0.26
    )

    // 3. Apple-style word-by-word typewriter reveal inside the glass card
    tl.fromTo(
      wordEls,
      { opacity: 0.06, y: 8, filter: 'blur(3px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.34,
        stagger: 0.04,
        ease: 'power2.out',
      },
      0.64
    )

    entranceTlRef.current = tl
  }, [active])

  useEffect(() => {
    return () => {
      entranceTlRef.current?.kill()
      hasEnteredRef.current = false
    }
  }, [])

  return (
    <section
      ref={(node) => {
        sectionRef.current = node
        if (stageRef) stageRef.current = node
      }}
      aria-label="About Dayaram's Sweets"
      className="relative w-full h-full bg-white overflow-hidden flex items-center justify-center pt-[96px] sm:pt-[112px] lg:pt-[122px] pb-4 px-4 sm:px-8"
    >
      {/* 3x3 Motichoor Ladoo Pyramid Backdrop Art */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {LADOO_CLUSTERS.map((cluster, idx) => (
          <img
            key={cluster.id}
            ref={(el) => {
              ladooRefs.current[idx] = el
            }}
            src="/assets/motichoor-ladoo.png"
            alt=""
            draggable={false}
            className={`absolute h-auto object-contain will-change-transform ${cluster.className}`}
          />
        ))}
      </div>

      {/* Curved Frosted Glass About Card matching ./references/Frame 2.png */}
      <article
        ref={cardRef}
        className="about-glass-card relative z-10 w-full max-w-[960px] lg:max-w-[1060px] px-7 sm:px-14 lg:px-20 pt-5 sm:pt-7 pb-8 sm:pb-11 flex flex-col items-center text-center will-change-transform"
      >
        {/* Dayaram's Crest at the top of the card */}
        <div className="mb-3 sm:mb-4">
          <DayaramLogo className="scale-[0.84] sm:scale-[0.94] lg:scale-100 origin-top" />
        </div>

        {/* Serif About Us Copy with Apple-style word-by-word reveal */}
        <p className="font-display font-bold text-[#0C0906] text-[clamp(1.05rem,2.2vw,1.95rem)] leading-[1.34] tracking-[-0.01em] max-w-[44ch]">
          {words.map((word, idx) => (
            <React.Fragment key={idx}>
              <span
                ref={(el) => {
                  wordRefs.current[idx] = el
                }}
                className="inline-block will-change-transform"
              >
                {word}
              </span>
              {idx < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </p>
      </article>
    </section>
  )
}

