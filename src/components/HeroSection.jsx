import React, { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StatsCard from './StatsCard'

gsap.registerPlugin(ScrollTrigger)

const SWEET_TILES = [
  {
    id: 'jalebi',
    code: '01',
    title: 'Kesar Jalebi',
    category: 'Pure Ghee',
    src: '/assets/gallery-jalebi.png',
    darkCard: true,
    transparentCutout: false,
    objectPos: 'center 42%',
  },
  {
    id: 'gulab-jamun',
    code: '02',
    title: 'Gulab Jamun',
    category: 'Warm Syrup',
    src: '/assets/gulab-jamun-bowl.png',
    darkCard: false,
    transparentCutout: true,
    imgClass: 'w-[84%] h-[66%] object-contain -translate-y-3',
  },
  {
    id: 'kaju-katli',
    code: '03',
    title: 'Kaju Katli',
    category: 'Silver Varq',
    src: '/assets/gallery-kajukatli.png',
    darkCard: false,
    transparentCutout: false,
    objectPos: 'center center',
  },
  {
    id: 'besan-ladoo',
    code: '04',
    title: 'Besan Ladoo',
    category: 'Roasted Gram',
    src: '/assets/besan-ladoo-bowl.png',
    darkCard: false,
    transparentCutout: true,
    imgClass: 'w-[84%] h-[66%] object-contain -translate-y-3',
  },
  {
    id: 'motichoor',
    code: '05',
    title: 'Motichoor Ladoo',
    category: 'Saffron Boondi',
    src: '/assets/motichoor-ladoo.png',
    darkCard: false,
    transparentCutout: true,
    cropBottomTriangle: true,
  },
]

const TILE_COUNT = SWEET_TILES.length

function wrapPhase(value) {
  let v = ((value % 1) + 1) % 1
  if (v >= 0.5) v -= 1
  return v
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Hero Section (Frame 1):
 * - Rich swirled nut-butter backdrop (/assets/hero-frame-bg.jpg)
 * - Aligned 3-column composition:
 *   Left: Large white "Sweet" (upright) stacked above italic "Surrender." in Snowfall Fantasy
 *   Center: Compact rounded-corner infinite-loop 3D depth tiles of 5 popular Indian sweets
 *   Right: Smaller, lighter-opacity frosted glass StatsCard pushed toward the right edge
 * - Sequential reveal synced with curtain lift: "Sweet" arrives from left first,
 *   then ONLY after "Sweet" lands, "Surrender." rises from the bottom into place beneath "Sweet".
 */
export default function HeroSection({ revealed, statsActive }) {
  const sectionRef = useRef(null)
  const sweetRef = useRef(null)
  const surrenderRef = useRef(null)
  const tilesWrapperRef = useRef(null)
  const titleParallaxRef = useRef(null)
  const tilesParallaxRef = useRef(null)
  const tileStageRef = useRef(null)
  const tileRefs = useRef([])
  const hasRevealedRef = useRef(false)
  const entranceTlRef = useRef(null)
  const loopStateRef = useRef({
    phase: 0,
    phaseOffset: 0,
    hovered: false,
    pointerX: 0,
    pointerY: 0,
    smoothPX: 0,
    smoothPY: 0,
  })

  // Sequential curtain-lift choreography:
  // 1) "Sweet" enters from out-of-frame left to its position
  // 2) Only after "Sweet" arrives does "Surrender." enter from bottom to beneath "Sweet"
  useLayoutEffect(() => {
    const section = sectionRef.current
    const sweetEl = sweetRef.current
    const surrenderEl = surrenderRef.current
    const tilesEl = tilesWrapperRef.current
    if (!section || !sweetEl || !surrenderEl || !tilesEl) return

    const sweetStartX = -Math.round(window.innerWidth * 1.05)
    const surrenderStartY = Math.round(window.innerHeight * 0.85)

    if (!revealed) {
      if (!hasRevealedRef.current) {
        gsap.set(sweetEl, { x: sweetStartX, opacity: 0 })
        gsap.set(surrenderEl, { y: surrenderStartY, opacity: 0 })
        gsap.set(tilesEl, { scale: 0.9, y: 20, opacity: 0 })
      }
      return
    }

    if (hasRevealedRef.current) return
    hasRevealedRef.current = true

    entranceTlRef.current?.kill()
    const tl = gsap.timeline()

    tl.fromTo(
      sweetEl,
      { x: sweetStartX, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'power4.out',
        overwrite: 'auto',
      },
      0.16
    )
      .fromTo(
        tilesEl,
        { scale: 0.9, y: 20, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          overwrite: 'auto',
        },
        0.24
      )
      .addLabel('afterSweet', 1.08)
      .fromTo(
        surrenderEl,
        { y: surrenderStartY, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.92,
          ease: 'power4.out',
          overwrite: 'auto',
        },
        'afterSweet'
      )

    entranceTlRef.current = tl
  }, [revealed])

  useEffect(() => {
    return () => {
      entranceTlRef.current?.kill()
      hasRevealedRef.current = false
    }
  }, [])

  // Infinite-loop 3D Z-space / perspective drift for the sweet showcase tiles
  useEffect(() => {
    const updateTiles = (_time, deltaMs) => {
      const state = loopStateRef.current
      const dt = Math.min((deltaMs || 16.67) / 1000, 0.05)

      const speed = state.hovered ? 0.032 : 0.118
      state.phase = (state.phase + dt * speed) % 1

      state.smoothPX += (state.pointerX - state.smoothPX) * Math.min(1, dt * 6)
      state.smoothPY += (state.pointerY - state.smoothPY) * Math.min(1, dt * 6)

      if (tileStageRef.current) {
        const tiltY = state.smoothPX * 3.8
        const tiltX = -state.smoothPY * 2.5
        tileStageRef.current.style.transform = `rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg)`
      }

      const stageW = tileStageRef.current?.clientWidth || window.innerWidth * 0.45
      const spreadX = Math.min(Math.max(stageW * 0.25, 76), 165)
      const depthZ = Math.min(Math.max(stageW * 0.22, 82), 155)
      const totalPhase = state.phase + state.phaseOffset

      for (let i = 0; i < TILE_COUNT; i++) {
        const el = tileRefs.current[i]
        if (!el) continue

        const p = wrapPhase(totalPhase - i / TILE_COUNT)
        const angle = p * Math.PI * 2
        const frontness = (Math.cos(angle) + 1) * 0.5

        const x = Math.sin(angle) * spreadX
        const y = (1 - frontness) * 9
        const z = (Math.cos(angle) - 1) * depthZ + 64
        const scale = 0.65 + 0.36 * Math.pow(frontness, 0.92)
        const rotY = -Math.sin(angle) * 10.5

        const opacity =
          smoothstep(-0.92, -0.32, Math.cos(angle)) *
          (0.28 + 0.72 * Math.pow(frontness, 0.45))
        const blurPx = (1 - smoothstep(0.46, 0.92, frontness)) * 2.0
        const zIndex = Math.round(100 + Math.cos(angle) * 60)

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(zIndex)
        el.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none'
      }
    }

    updateTiles(0, 0)
    gsap.ticker.add(updateTiles)
    return () => {
      gsap.ticker.remove(updateTiles)
    }
  }, [])

  // GSAP ScrollTrigger parallax on dedicated outer wrappers
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const stage = section.closest('[data-scroll-stage]') || section

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          if (tilesParallaxRef.current) {
            gsap.set(tilesParallaxRef.current, { y: p * -16 })
          }
          if (titleParallaxRef.current) {
            gsap.set(titleParallaxRef.current, { y: p * -28 })
          }
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handlePointerMove = (e) => {
    const rect = sectionRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    loopStateRef.current.pointerX = Math.max(-1, Math.min(1, nx))
    loopStateRef.current.pointerY = Math.max(-1, Math.min(1, ny))
  }

  const handlePointerLeave = () => {
    loopStateRef.current.pointerX = 0
    loopStateRef.current.pointerY = 0
    loopStateRef.current.hovered = false
  }

  const handleTileClick = (idx) => {
    const state = loopStateRef.current
    const currentP = wrapPhase(state.phase + state.phaseOffset - idx / TILE_COUNT)
    const targetOffset = state.phaseOffset - currentP
    gsap.to(state, {
      phaseOffset: targetOffset,
      duration: 0.72,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }

  return (
    <section
      ref={sectionRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative w-full h-[100svh] min-h-[620px] overflow-hidden bg-[#B88B58]"
    >
      {/* 4K Swirled Nut-Butter Backdrop (pure, unaltered) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-no-repeat bg-cover bg-center pointer-events-none"
        style={{ backgroundImage: "url('/assets/hero-frame-bg.jpg')" }}
      />

      {/* Aligned 3-Column Hero Composition Stage */}
      <div className="relative z-10 w-full h-full mx-auto max-w-[1680px] pl-[5.5%] pr-[2.2%] sm:pr-[2.5%] pt-[84px] sm:pt-[102px] pb-6 flex flex-col md:flex-row items-center justify-evenly md:justify-between gap-3 md:gap-4">
        {/* Left: Big White "Sweet" stacked above italic "Surrender." */}
        <div
          ref={titleParallaxRef}
          className="relative z-25 flex-shrink-0 flex flex-col items-center md:items-start text-center md:text-left pointer-events-none select-none will-change-transform"
        >
          <h1 className="m-0 flex flex-col items-center md:items-start">
            <span
              ref={sweetRef}
              className="block font-snowfall font-normal text-white text-[clamp(3.15rem,6.5vw,6.6rem)] leading-[0.88] tracking-[-0.015em] sweet-shadow will-change-transform"
            >
              Sweet
            </span>
            <span
              ref={surrenderRef}
              className="block font-snowfall italic font-normal text-white text-[clamp(3.35rem,7.1vw,7.25rem)] leading-[0.92] tracking-[-0.01em] whitespace-nowrap mt-1 sm:mt-2 surrender-shadow will-change-transform"
            >
              Surrender.
            </span>
          </h1>
        </div>

        {/* Center: Tall Vertical Infinite-Loop 3D Depth Tiles ("middle" anchor taller than left/right) */}
        <div
          ref={tilesParallaxRef}
          className="relative z-20 flex-1 w-full min-w-0 flex items-center justify-center pointer-events-none will-change-transform"
          style={{ perspective: '1150px' }}
        >
          <div
            ref={tilesWrapperRef}
            className="relative w-full h-[270px] sm:h-[360px] lg:h-[425px] flex items-center justify-center will-change-transform"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              ref={tileStageRef}
              onMouseEnter={() => {
                loopStateRef.current.hovered = true
              }}
              onMouseLeave={() => {
                loopStateRef.current.hovered = false
              }}
              className="relative w-full h-full flex items-center justify-center pointer-events-auto"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {SWEET_TILES.map((tile, idx) => (
                <button
                  key={tile.id}
                  ref={(el) => {
                    tileRefs.current[idx] = el
                  }}
                  type="button"
                  onClick={() => handleTileClick(idx)}
                  aria-label={`Focus ${tile.title}`}
                  className="group absolute w-[min(44vw,185px)] sm:w-[min(22vw,235px)] lg:w-[min(18.5vw,272px)] aspect-[0.67/1] rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-[0_24px_54px_rgba(32,16,4,0.34),0_4px_12px_rgba(32,16,4,0.18)] ring-1 ring-white/60 cursor-pointer will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  style={{
                    backfaceVisibility: 'hidden',
                    background: tile.transparentCutout
                      ? 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F7EFE0 66%, #EBDCC3 100%)'
                      : '#FAF6EE',
                  }}
                >
                  {tile.transparentCutout ? (
                    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 bottom-[24%] -translate-x-1/2 w-[58%] h-[10%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(46,24,10,0.28)_0%,rgba(46,24,10,0.08)_55%,transparent_75%)] blur-[4px]"
                      />
                      {tile.cropBottomTriangle ? (
                        <div className="w-[82%] h-[58%] -translate-y-3 overflow-hidden flex items-start justify-center">
                          <img
                            src={tile.src}
                            alt={tile.title}
                            draggable={false}
                            className="w-full h-[116%] max-w-none object-contain object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        </div>
                      ) : (
                        <img
                          src={tile.src}
                          alt={tile.title}
                          draggable={false}
                          className={`${tile.imgClass} transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                        />
                      )}
                    </div>
                  ) : (
                    <img
                      src={tile.src}
                      alt={tile.title}
                      draggable={false}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      style={{ objectPosition: tile.objectPos }}
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[36%] pointer-events-none"
                    style={{
                      background: tile.darkCard
                        ? 'linear-gradient(to top, rgba(16, 10, 6, 0.72) 0%, rgba(16, 10, 6, 0) 100%)'
                        : 'linear-gradient(to top, rgba(250, 245, 236, 0.90) 0%, rgba(250, 245, 236, 0) 100%)',
                    }}
                  />

                  <div
                    className={`absolute bottom-2.5 sm:bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-left pointer-events-none ${
                      tile.darkCard ? 'text-[#FFF8EC]' : 'text-[#18130E]'
                    }`}
                  >
                    <span className="font-body font-medium text-[10.5px] sm:text-xs tracking-[-0.01em] flex items-center gap-1.5 truncate">
                      <span
                        className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                          tile.darkCard ? 'bg-[#FFC23C]' : 'bg-[#A80000]'
                        }`}
                      />
                      <span className="truncate">
                        {tile.code} / {tile.title}
                      </span>
                    </span>
                    <span
                      className={`font-ui text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.12em] flex-shrink-0 ${
                        tile.darkCard ? 'text-[#FFE2A8]/90' : 'text-[#5C4B3B]/85'
                      }`}
                    >
                      {tile.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Smaller, Lighter-Opacity Frosted Glass Statistics Panel */}
        <div className="relative z-30 flex-shrink-0 self-end md:self-center">
          <StatsCard active={statsActive} />
        </div>
      </div>
    </section>
  )
}
