import React, { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StatsCard from './StatsCard'
import HeroDustCanvas from './HeroDustCanvas'

gsap.registerPlugin(ScrollTrigger)

const SWEET_TILES = [
  {
    id: 'jalebi',
    code: '01',
    title: 'Kesar Jalebi',
    category: 'Pure Ghee',
    src: '/assets/tile-jalebi-silk.jpg',
    darkCard: false,
    transparentCutout: false,
    objectPos: 'center center',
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
    src: '/assets/tile-kajukatli-burgundy.jpg',
    darkCard: true,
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
  {
    id: 'kalakand',
    code: '06',
    title: 'Kalakand',
    category: 'Rich Milk Fudge',
    src: '/assets/tile-kalakand.jpg',
    darkCard: true,
    transparentCutout: false,
    objectPos: 'center center',
  },
  {
    id: 'gift-hamper',
    code: '07',
    title: 'Royal Gift Box',
    category: 'Festive Hamper',
    src: '/assets/tile-gift-hamper.jpg',
    darkCard: false,
    transparentCutout: false,
    objectPos: 'center center',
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
    hoveredTileIdx: -1,
    stageHover: 0,
    tileHoverValues: Array(TILE_COUNT).fill(0),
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
    const updateTiles = (time, deltaMs) => {
      const state = loopStateRef.current
      const dt = Math.min((deltaMs || 16.67) / 1000, 0.05)

      const speed = state.hovered ? 0.032 : 0.118
      state.phase = (state.phase + dt * speed) % 1

      state.smoothPX += (state.pointerX - state.smoothPX) * Math.min(1, dt * 6)
      state.smoothPY += (state.pointerY - state.smoothPY) * Math.min(1, dt * 6)
      state.stageHover += ((state.hovered ? 1 : 0) - state.stageHover) * Math.min(1, dt * 7)

      if (tileStageRef.current) {
        const tiltY = state.smoothPX * (3.8 + state.stageHover * 2.4)
        const tiltX = -state.smoothPY * (2.5 + state.stageHover * 1.8)
        tileStageRef.current.style.transform = `rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg)`
      }

      const stageW = tileStageRef.current?.clientWidth || window.innerWidth * 0.45
      const spreadX = Math.min(Math.max(stageW * 0.25, 76), 165)
      const depthZ = Math.min(Math.max(stageW * 0.22, 82), 155)
      const totalPhase = state.phase + state.phaseOffset

      for (let i = 0; i < TILE_COUNT; i++) {
        const el = tileRefs.current[i]
        if (!el) continue

        const targetTileHover = state.hoveredTileIdx === i ? 1 : 0
        state.tileHoverValues[i] += (targetTileHover - state.tileHoverValues[i]) * Math.min(1, dt * 9)
        const h = state.tileHoverValues[i]

        const p = wrapPhase(totalPhase - i / TILE_COUNT)
        const angle = p * Math.PI * 2
        const frontness = (Math.cos(angle) + 1) * 0.5

        const hoverSway = Math.sin(time * 2.4 + i * 1.1) * 3.0 * state.stageHover * (0.4 + 0.6 * frontness)
        const x = Math.sin(angle) * spreadX + state.smoothPX * 4.5 * h
        const y = (1 - frontness) * 9 - 10 * h + hoverSway
        const z = (Math.cos(angle) - 1) * depthZ + 64 + 28 * h
        const scale = 0.65 + 0.36 * Math.pow(frontness, 0.92) + 0.045 * h
        const rotX = -state.smoothPY * 4.2 * h
        const rotY = -Math.sin(angle) * 10.5 + state.smoothPX * 4.8 * h

        const opacity =
          smoothstep(-0.92, -0.32, Math.cos(angle)) *
          (0.28 + 0.72 * Math.pow(frontness, 0.45))
        const blurPx = (1 - smoothstep(0.46, 0.92, frontness)) * 2.0 * (1 - h)
        const zIndex = Math.round(100 + Math.cos(angle) * 60 + h * 40)

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`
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
    loopStateRef.current.hoveredTileIdx = -1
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

      {/* Ambient Floating Circle / Dust Motes Effect */}
      <HeroDustCanvas loopStateRef={loopStateRef} />

      {/* Aligned 3-Column Hero Composition Stage */}
      <div className="relative z-10 w-full h-full mx-auto max-w-[1680px] px-4 sm:px-6 md:pl-[5.5%] md:pr-[2.5%] pt-[82px] sm:pt-[96px] md:pt-[102px] pb-5 md:pb-6 flex flex-col md:flex-row items-center justify-evenly md:justify-between gap-2.5 md:gap-4">
        {/* Left: Big White "Sweet" stacked above italic "Surrender." */}
        <div
          ref={titleParallaxRef}
          className="relative z-25 flex-shrink-0 flex flex-col items-center md:items-start text-center md:text-left pointer-events-none select-none will-change-transform"
        >
          <h1 className="m-0 flex flex-col items-center">
            <span
              ref={sweetRef}
              className="block font-snowfall font-normal text-white text-[clamp(5.4rem,11.6vw,12rem)] leading-[0.8] tracking-[-0.015em] sweet-shadow will-change-transform"
            >
              Sweet
            </span>
            <span
              ref={surrenderRef}
              className="block font-rekalgera italic font-normal text-white text-[clamp(2.35rem,4.8vw,4.9rem)] leading-[0.9] tracking-[-0.01em] whitespace-nowrap mt-0.5 sm:mt-1 surrender-shadow will-change-transform"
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
                loopStateRef.current.hoveredTileIdx = -1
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
                  onMouseEnter={() => {
                    loopStateRef.current.hoveredTileIdx = idx
                  }}
                  onMouseLeave={() => {
                    if (loopStateRef.current.hoveredTileIdx === idx) {
                      loopStateRef.current.hoveredTileIdx = -1
                    }
                  }}
                  onClick={() => handleTileClick(idx)}
                  aria-label={`Focus ${tile.title}`}
                  className="group absolute w-[min(44vw,185px)] sm:w-[min(22vw,235px)] lg:w-[min(18.5vw,272px)] aspect-[0.67/1] rounded-[22px] sm:rounded-[24px] overflow-hidden shadow-[0_24px_54px_rgba(32,16,4,0.34),0_4px_12px_rgba(32,16,4,0.18)] ring-1 ring-white/60 cursor-pointer will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  style={{
                    backfaceVisibility: 'hidden',
                    backgroundColor: '#ECE9E2',
                    ...(tile.transparentCutout
                      ? {
                          backgroundImage: "url('/assets/tile-silk-bg.jpg')",
                          backgroundSize: 'cover',
                          backgroundPosition: 'center center',
                        }
                      : {}),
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
                        : 'linear-gradient(to top, rgba(242, 239, 232, 0.86) 0%, rgba(242, 239, 232, 0) 100%)',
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

        {/* Right (Desktop) / Centered beneath tiles (Mobile): Frosted Glass Statistics Panel */}
        <div className="relative z-30 flex-shrink-0 w-full md:w-auto flex justify-center md:block self-center">
          <StatsCard active={statsActive} />
        </div>
      </div>
    </section>
  )
}
