import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import OpeningCurtain from './components/OpeningCurtain'
import Header from './components/Header'
import HeroSection from './components/HeroSection'
import JalebiSwirlTransition from './components/JalebiSwirlTransition'
import AboutSection from './components/AboutSection'
import CraftSection from './components/CraftSection'
import ArcScrollTransition, {
  ARC_PATH_FULL,
  ARC_PATH_PEAK,
  ARC_PATH_START,
} from './components/ArcScrollTransition'
import BurnScrollTransition, {
  updateBurnTransitionPaths,
} from './components/BurnScrollTransition'
import MenuShowcaseSection from './components/MenuShowcaseSection'

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, ScrollToPlugin)

export default function App() {
  const [curtainDone, setCurtainDone] = useState(false)
  const [revealStarted, setRevealStarted] = useState(false)
  const [statsActive, setStatsActive] = useState(false)
  const [aboutActive, setAboutActive] = useState(false)
  const [craftActive, setCraftActive] = useState(false)
  const [menuActive, setMenuActive] = useState(false)
  const [headerTransparent, setHeaderTransparent] = useState(false)
  const [activeDrawer, setActiveDrawer] = useState(null)

  const stageRef = useRef(null)
  const aboutLayerRef = useRef(null)
  const craftLayerRef = useRef(null)
  const craftBgRef = useRef(null)
  const morphBoxRef = useRef(null)
  const jamunMorphRef = useRef(null)
  const besanMorphRef = useRef(null)
  const menuLayerRef = useRef(null)
  const arcPathRef = useRef(null)
  const burnOverlayRef = useRef(null)
  const burnBandRefs = useRef([])
  const burnClipPathRef = useRef(null)

  const swirlOverlayRef = useRef(null)
  const jalebiCrustRef = useRef(null)
  const jalebiBaseRef = useRef(null)
  const jalebiSyrupRef = useRef(null)

  const handleWipeStart = useCallback(() => {
    setRevealStarted(true)
  }, [])

  // Trigger stats card reveal & counter motion right as the curtain clears the right side
  useEffect(() => {
    if (!revealStarted) return
    const timer = setTimeout(() => {
      setStatsActive(true)
    }, 520)
    return () => clearTimeout(timer)
  }, [revealStarted])

  const handleCurtainComplete = useCallback(() => {
    setCurtainDone(true)
    setRevealStarted(true)
    setStatsActive(true)
  }, [])

  // Master scroll timeline:
  // Phase 1 (0.00 -> 0.315): Frame 1 -> Center-out Jalebi DrawSVG swirl & golden unswirl -> Frame 2 (Craft)
  // Phase 2 (0.35 -> 0.63):  Frame 2 (Craft) -> Curved Arc scroll reveal -> Frame 3 (Menu Showcase)
  // Phase 3 (0.70 -> 0.96):  Frame 3 (Menu) -> Osmo Burn Scroll Transition -> Frame 4 (About Us Description, Last)
  useLayoutEffect(() => {
    const stage = stageRef.current
    const aboutLayer = aboutLayerRef.current
    const craftLayer = craftLayerRef.current
    const craftBg = craftBgRef.current
    const morphBox = morphBoxRef.current
    const jamunMorph = jamunMorphRef.current
    const besanMorph = besanMorphRef.current
    const menuLayer = menuLayerRef.current
    const arcPath = arcPathRef.current
    const burnOverlay = burnOverlayRef.current
    const burnClipPath = burnClipPathRef.current
    const swirlOverlay = swirlOverlayRef.current
    const jalebiCrust = jalebiCrustRef.current
    const jalebiBase = jalebiBaseRef.current
    const jalebiSyrup = jalebiSyrupRef.current

    if (
      !stage ||
      !aboutLayer ||
      !craftLayer ||
      !craftBg ||
      !morphBox ||
      !jamunMorph ||
      !besanMorph ||
      !menuLayer ||
      !arcPath ||
      !burnOverlay ||
      !burnClipPath ||
      !swirlOverlay ||
      !jalebiCrust ||
      !jalebiBase ||
      !jalebiSyrup
    ) {
      return
    }

    const ctx = gsap.context(() => {
      gsap.set([jalebiCrust, jalebiBase, jalebiSyrup], { drawSVG: '0% 0%' })
      gsap.set(swirlOverlay, { autoAlpha: 1 })
      gsap.set(craftLayer, { autoAlpha: 0, pointerEvents: 'none' })
      gsap.set(craftBg, { scale: 1.08, opacity: 0.4 })
      gsap.set(morphBox, { y: 42, scale: 0.85, rotateX: 12, rotateY: -18 })
      gsap.set(jamunMorph, { opacity: 0, rotateY: 90 })
      gsap.set(besanMorph, { opacity: 1, rotateY: 0 })
      gsap.set(menuLayer, { autoAlpha: 0, pointerEvents: 'none' })
      gsap.set(aboutLayer, { autoAlpha: 0, pointerEvents: 'none' })
      gsap.set(burnOverlay, { autoAlpha: 0 })
      gsap.set(arcPath, { attr: { d: ARC_PATH_START } })
      updateBurnTransitionPaths(0, burnBandRefs, burnClipPath)

      let lastCraftActive = false
      let lastMenuActive = false
      let lastAboutActive = false
      let lastHeaderTransparent = false
      const burnState = { progress: 0 }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          onUpdate: (self) => {
            const p = self.progress
            const nextHeaderTransparent = p >= 0.06
            const nextCraft = p >= 0.25
            const nextMenu = p >= 0.56
            const nextAbout = p >= 0.82
            if (nextHeaderTransparent !== lastHeaderTransparent) {
              lastHeaderTransparent = nextHeaderTransparent
              setHeaderTransparent(nextHeaderTransparent)
            }
            if (nextCraft !== lastCraftActive) {
              lastCraftActive = nextCraft
              setCraftActive(nextCraft)
            }
            if (nextMenu !== lastMenuActive) {
              lastMenuActive = nextMenu
              setMenuActive(nextMenu)
            }
            if (nextAbout !== lastAboutActive) {
              lastAboutActive = nextAbout
              setAboutActive(nextAbout)
            }
          },
        },
      })

      // --- Phase 1: Frame 1 -> Golden Jalebi Swirl In & Golden Jalebi Unswirl Out -> Frame 2 (Craft) ---
      const jalebiStrokes = [jalebiCrust, jalebiBase, jalebiSyrup]
      tl.fromTo(
        jalebiStrokes,
        { drawSVG: '0% 0%' },
        { drawSVG: '0% 100%', duration: 0.155, ease: 'power1.inOut' },
        0
      )
        .set(craftLayer, { autoAlpha: 1, pointerEvents: 'auto' }, 0.148)
        .fromTo(
          jalebiStrokes,
          { drawSVG: '0% 100%' },
          {
            drawSVG: '100% 100%',
            immediateRender: false,
            duration: 0.16,
            ease: 'power1.inOut',
          },
          0.155
        )
        .set(swirlOverlay, { autoAlpha: 0 }, 0.315)
        .to(
          craftBg,
          { scale: 1, opacity: 1, duration: 0.17, ease: 'power2.out' },
          0.16
        )
        .to(
          morphBox,
          {
            y: 0,
            scale: 1,
            rotateX: 0,
            rotateY: 0,
            duration: 0.18,
            ease: 'power3.out',
          },
          0.16
        )

      // --- Phase 2: Frame 2 (Craft) -> Curved Arc Scroll Reveal -> Frame 3 (Menu Showcase) ---
      tl.set(menuLayer, { autoAlpha: 1, pointerEvents: 'auto' }, 0.35)
        .to(
          arcPath,
          {
            attr: { d: ARC_PATH_PEAK },
            duration: 0.15,
            ease: 'power1.inOut',
          },
          0.36
        )
        .to(
          arcPath,
          {
            attr: { d: ARC_PATH_FULL },
            duration: 0.12,
            ease: 'power2.out',
          },
          0.51
        )

      // --- Phase 3: Frame 3 (Menu Showcase) -> Burn Scroll Transition -> Frame 4 (About Us Description, Last) ---
      tl.set(aboutLayer, { autoAlpha: 1, pointerEvents: 'auto' }, 0.70)
        .set(burnOverlay, { autoAlpha: 1 }, 0.70)
        .fromTo(
          burnState,
          { progress: 0 },
          {
            progress: 1,
            duration: 0.26,
            ease: 'none',
            onUpdate: () => {
              updateBurnTransitionPaths(burnState.progress, burnBandRefs, burnClipPath)
            },
          },
          0.70
        )
        .set(menuLayer, { pointerEvents: 'none' }, 0.94)
        .set(burnOverlay, { autoAlpha: 0 }, 0.965)
        .to({}, { duration: 0.035 }, 0.965)
    }, stageRef)

    return () => ctx.revert()
  }, [])

  const handleNavigate = useCallback((sectionId) => {
    if (sectionId === 'home') {
      setActiveDrawer(null)
      gsap.to(window, {
        scrollTo: 0,
        duration: 1.25,
        ease: 'power3.inOut',
      })
      return
    }
    if (sectionId === 'about') {
      setActiveDrawer(null)
      gsap.to(window, {
        scrollTo: '#about',
        duration: 1.45,
        ease: 'power3.inOut',
      })
      return
    }
    if (sectionId === 'order') {
      setActiveDrawer(null)
      gsap.to(window, {
        scrollTo: '#order',
        duration: 1.55,
        ease: 'power3.inOut',
      })
      return
    }
    setActiveDrawer(sectionId)
  }, [])

  return (
    <div className="relative min-h-screen w-full bg-[#FAF7EE] overflow-x-clip">
      {/* Opening Curtain (jalebis grid + Dayaram's logo column-wipe) */}
      {!curtainDone && (
        <OpeningCurtain
          onWipeStart={handleWipeStart}
          onComplete={handleCurtainComplete}
        />
      )}

      {/* Animated Frosted Glass Header + Hamburger Menu (transparent past Frame 1) */}
      <Header
        revealed={revealStarted}
        transparent={headerTransparent}
        onNavigate={handleNavigate}
      />

      {/* Curved Arc SVG clipPath definition for Frame 3 -> Frame 4 transition */}
      <ArcScrollTransition arcPathRef={arcPathRef} />

      {/* Scroll-driven 4-Frame Stage */}
      <main>
        <div
          ref={stageRef}
          data-scroll-stage
          className="relative w-full h-[465svh]"
        >
          <div id="home" className="absolute top-0 left-0 w-full h-[100svh] pointer-events-none" />
          <div id="craft" className="absolute top-[115svh] left-0 w-full h-[100svh] pointer-events-none" />
          <div id="order" className="absolute top-[245svh] left-0 w-full h-[100svh] pointer-events-none" />
          <div id="about" className="absolute bottom-0 left-0 w-full h-[100svh] pointer-events-none" />

          <div className="sticky top-0 w-full h-[100svh] overflow-hidden">
            {/* Frame 1: Hero Section */}
            <div className="absolute inset-0 z-10">
              <HeroSection revealed={revealStarted} statsActive={statsActive} />
            </div>

            {/* Frame 2: Besan Ladoo + Rosemilk + Callout Markings (unveiled by Jalebi unswirl) */}
            <div ref={craftLayerRef} className="absolute inset-0 z-[15]">
              <CraftSection
                active={craftActive}
                bgRef={craftBgRef}
                morphBoxRef={morphBoxRef}
                jamunMorphRef={jamunMorphRef}
                besanMorphRef={besanMorphRef}
              />
            </div>

            {/* Frame 3: Menu Showcase (curved arc clipPath reveal over Frame 2) */}
            <div
              ref={menuLayerRef}
              className="absolute inset-0 z-[20]"
              style={{ clipPath: 'url(#frame4ArcClip)' }}
            >
              <MenuShowcaseSection
                active={menuActive}
                onOrderClick={(target) => setActiveDrawer(target || 'order')}
              />
            </div>

            {/* Frame 4 (Last): About Us Description Section (unveiled bottom-to-top by Burn Scroll Transition) */}
            <div
              ref={aboutLayerRef}
              className="absolute inset-0 z-[25]"
              style={{ clipPath: 'url(#burnRevealClip)' }}
            >
              <AboutSection active={aboutActive} />
            </div>

            {/* Osmo Burn Scroll Transition Overlay (exact snippet colors) */}
            <BurnScrollTransition
              overlayRef={burnOverlayRef}
              bandPathRefs={burnBandRefs}
              clipPathRef={burnClipPathRef}
            />

            {/* Center-Out Jalebi Swirl & Unswirl DrawSVG Overlay (below Header z-40) */}
            <JalebiSwirlTransition
              overlayRef={swirlOverlayRef}
              jalebiCrustRef={jalebiCrustRef}
              jalebiBaseRef={jalebiBaseRef}
              jalebiSyrupRef={jalebiSyrupRef}
            />
          </div>
        </div>
      </main>

      {/* Lightweight contextual info overlay when Order Now / Contact Us is triggered */}
      {activeDrawer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-sm px-4"
          onClick={() => setActiveDrawer(null)}
        >
          <div
            className="glass-stats-panel max-w-md w-full rounded-3xl p-7 text-center bg-[#FAF5E8]/95 shadow-2xl border border-white/80"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A20000]">
              Dayaram&apos;s Sweets • Since 1975
            </p>
            <h2 className="mt-2 font-display text-3xl text-[#120F0B]">
              {activeDrawer === 'order' && 'Order Fresh Sweets'}
              {activeDrawer === 'contact' && 'Visit & Contact Us'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#382F24]">
              {activeDrawer === 'order' &&
                'Explore 50+ handcrafted sweets made fresh daily—from warm gulab jamuns and crispy jalebis to festive motichoor laddoos.'}
              {activeDrawer === 'contact' &&
                'Visakhapatnam Flagship Store • Open Daily 8:00 AM – 10:30 PM • Call +91 891 255 1975 for festive & bulk orders.'}
            </p>
            <button
              type="button"
              onClick={() => setActiveDrawer(null)}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#C70000] to-[#910000] px-7 py-2.5 font-ui text-sm tracking-[0.12em] uppercase text-white shadow-md hover:brightness-110 transition cursor-pointer"
            >
              Back to Menu
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
