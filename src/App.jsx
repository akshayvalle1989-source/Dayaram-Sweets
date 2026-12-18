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
import CraftSection, { CRAFT_LAYERS } from './components/CraftSection'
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
ScrollTrigger.config({ ignoreMobileResize: true })

export default function App() {
  const [curtainDone, setCurtainDone] = useState(false)
  const [revealStarted, setRevealStarted] = useState(false)
  const [statsActive, setStatsActive] = useState(false)
  const [aboutActive, setAboutActive] = useState(false)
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
  const craftShadowRef = useRef(null)
  const dissectStageRef = useRef(null)
  const craftLayerItemRefs = useRef([])
  const craftAnchorRefs = useRef([])
  const craftLineRefs = useRef([])
  const craftTextRefs = useRef([])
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

  // Master scroll timeline (total stage 515svh -> 415svh travel):
  // Phase 1 (0.00 -> 0.220): Frame 1 -> Center-out Jalebi DrawSVG swirl & golden unswirl -> Frame 2 (Assembled Bowl)
  // Frame 2 Beat 1 (0.220 -> 0.315): Scroll 1 -> Dissect Besan Ladoo bowl into 4 vertical layers
  // Frame 2 Beat 2 (0.315 -> 0.405): Scroll 2 -> Reveal all 3 highlights (anchor + DrawSVG line + text)
  // Frame 2 Beat 3 (0.410 -> 0.505): Scroll 3 -> Retract highlights & close layers back into the bowl
  // Phase 2 (0.510 -> 0.695):        Scroll 4 -> Curved Arc scroll reveal -> Frame 3 (Menu Showcase)
  // Phase 3 (0.735 -> 0.960):        Frame 3 (Menu) -> Osmo Burn Scroll Transition -> Frame 4 (About Us, Last)
  useLayoutEffect(() => {
    const stage = stageRef.current
    const aboutLayer = aboutLayerRef.current
    const craftLayer = craftLayerRef.current
    const craftBg = craftBgRef.current
    const morphBox = morphBoxRef.current
    const jamunMorph = jamunMorphRef.current
    const besanMorph = besanMorphRef.current
    const craftShadow = craftShadowRef.current
    const dissectStage = dissectStageRef.current
    const layerItems = craftLayerItemRefs.current.filter(Boolean)
    const calloutIndices = CRAFT_LAYERS.map((layer, idx) => (layer.hasCallout ? idx : -1)).filter(
      (idx) => idx !== -1
    )
    const layerAnchors = craftAnchorRefs.current
    const layerLines = craftLineRefs.current
    const layerTexts = craftTextRefs.current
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
      !craftShadow ||
      !dissectStage ||
      layerItems.length < CRAFT_LAYERS.length ||
      calloutIndices.some(
        (idx) => !layerAnchors[idx] || !layerLines[idx] || !layerTexts[idx]
      ) ||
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

    const computeDissectGeometry = () => {
      const vpH = craftLayer.clientHeight || window.innerHeight || 800
      const boxW = morphBox.clientWidth || 220
      const boxH = morphBox.clientHeight || 240
      const stageW = dissectStage.clientWidth || 122
      const closedScale = Math.max(1, (boxW * 0.92) / stageW)
      const closedY = -boxH * 0.07

      const heights = layerItems.map((el) => el.offsetHeight || 90)
      const sumH = heights.reduce((acc, h) => acc + h, 0)
      const maxStackH = vpH * (window.innerWidth < 640 ? 0.52 : 0.60)
      const gap = Math.max(12, Math.min(28, (maxStackH - sumH) / 3))
      const totalH = sumH + gap * 3

      // Visual order top-to-bottom: garnish (3), top (2), base (1), bowl (0)
      const yOffsets = []
      let cursorY = -totalH / 2
      for (const idx of [3, 2, 1, 0]) {
        const h = heights[idx]
        yOffsets[idx] = cursorY + h / 2
        cursorY += h + gap
      }
      return { closedScale, closedY, yOffsets }
    }

    const ctx = gsap.context(() => {
      const initialGeo = computeDissectGeometry()

      gsap.set([jalebiCrust, jalebiBase, jalebiSyrup], { drawSVG: '0% 0%' })
      gsap.set(swirlOverlay, { autoAlpha: 1 })
      gsap.set(craftLayer, { autoAlpha: 0, pointerEvents: 'none' })
      gsap.set(craftBg, { scale: 1.08, opacity: 0.4 })
      gsap.set(morphBox, { y: 42, scale: 0.85, rotateX: 12, rotateY: -18 })
      gsap.set(jamunMorph, { opacity: 0, rotateY: 90 })
      gsap.set(besanMorph, { opacity: 1, scale: 1, rotateY: 0 })
      gsap.set(craftShadow, { opacity: 1, scale: 1, y: 0 })
      gsap.set(dissectStage, { opacity: 0, scale: initialGeo.closedScale, y: initialGeo.closedY })
      gsap.set(layerItems, { y: 0 })
      calloutIndices.forEach((idx) => {
        const layer = CRAFT_LAYERS[idx]
        gsap.set(layerAnchors[idx], { scale: 0.25, opacity: 0, transformOrigin: 'center center' })
        gsap.set(layerLines[idx], { drawSVG: '0% 0%', opacity: 0 })
        gsap.set(layerTexts[idx], {
          opacity: 0,
          x: layer.side === 'left' ? 12 : -12,
        })
      })
      gsap.set(menuLayer, { autoAlpha: 0, pointerEvents: 'none' })
      gsap.set(aboutLayer, { autoAlpha: 0, pointerEvents: 'none' })
      gsap.set(burnOverlay, { autoAlpha: 0 })
      gsap.set(arcPath, { attr: { d: ARC_PATH_START } })
      updateBurnTransitionPaths(0, burnBandRefs, burnClipPath)

      let lastMenuActive = false
      let lastAboutActive = false
      let lastHeaderTransparent = false
      const burnState = { progress: 0 }

      const isMobileViewport = window.innerWidth < 768

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: 'bottom bottom',
          scrub: isMobileViewport ? 0.16 : 0.25,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress
            const nextHeaderTransparent = p >= 0.04
            const nextMenu = p >= 0.645
            const nextAbout = p >= 0.855
            if (nextHeaderTransparent !== lastHeaderTransparent) {
              lastHeaderTransparent = nextHeaderTransparent
              setHeaderTransparent(nextHeaderTransparent)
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
        { drawSVG: '0% 100%', duration: 0.11, ease: 'power1.inOut' },
        0
      )
        .set(craftLayer, { autoAlpha: 1, pointerEvents: 'auto' }, 0.105)
        .fromTo(
          jalebiStrokes,
          { drawSVG: '0% 100%' },
          {
            drawSVG: '100% 100%',
            immediateRender: false,
            duration: 0.11,
            ease: 'power1.inOut',
          },
          0.11
        )
        .set(swirlOverlay, { autoAlpha: 0 }, 0.22)
        .to(
          craftBg,
          { scale: 1, opacity: 1, duration: 0.11, ease: 'power2.out' },
          0.11
        )
        .to(
          morphBox,
          {
            y: 0,
            scale: 1,
            rotateX: 0,
            rotateY: 0,
            duration: 0.11,
            ease: 'power3.out',
          },
          0.11
        )

      // --- Frame 2 Beat 1 (0.22 -> 0.315): Scroll 1 — Dissect the bowl of ladoos ---
      tl.to(
        besanMorph,
        { opacity: 0, scale: 0.92, duration: 0.024, ease: 'power2.inOut' },
        0.22
      )
        .to(
          dissectStage,
          { opacity: 1, duration: 0.022, ease: 'power1.out' },
          0.22
        )
        .fromTo(
          dissectStage,
          {
            scale: () => computeDissectGeometry().closedScale,
            y: () => computeDissectGeometry().closedY,
          },
          {
            scale: 1,
            y: 0,
            immediateRender: false,
            duration: 0.095,
            ease: 'power3.out',
          },
          0.22
        )
        .to(
          craftShadow,
          { opacity: 0.35, scale: 0.72, y: 26, duration: 0.095, ease: 'power3.out' },
          0.22
        )

      layerItems.forEach((el, idx) => {
        tl.to(
          el,
          {
            y: () => computeDissectGeometry().yOffsets[idx],
            duration: 0.095,
            ease: 'power3.out',
          },
          0.22
        )
      })

      // --- Frame 2 Beat 2 (0.315 -> 0.405): Scroll 2 — Give all 3 highlights ---
      const highlightOrder = [3, 2, 1]
      highlightOrder.forEach((layerIdx, orderIdx) => {
        const t0 = 0.315 + orderIdx * 0.022
        const anchor = layerAnchors[layerIdx]
        const line = layerLines[layerIdx]
        const text = layerTexts[layerIdx]

        tl.to(
          anchor,
          { scale: 1, opacity: 1, duration: 0.018, ease: 'back.out(1.7)' },
          t0
        )
          .set(line, { opacity: 1 }, t0 + 0.006)
          .fromTo(
            line,
            { drawSVG: '0% 0%' },
            {
              drawSVG: '0% 100%',
              immediateRender: false,
              duration: 0.024,
              ease: 'power2.out',
            },
            t0 + 0.006
          )
          .to(
            text,
            { opacity: 1, x: 0, duration: 0.022, ease: 'power3.out' },
            t0 + 0.015
          )
      })

      // --- Frame 2 Beat 3 (0.410 -> 0.505): Scroll 3 — Retract highlights & close the layers ---
      highlightOrder.forEach((layerIdx, orderIdx) => {
        const t0 = 0.410 + orderIdx * 0.005
        const layer = CRAFT_LAYERS[layerIdx]
        tl.to(
          layerTexts[layerIdx],
          {
            opacity: 0,
            x: layer.side === 'left' ? 10 : -10,
            duration: 0.018,
            ease: 'power2.in',
          },
          t0
        )
          .to(
            layerLines[layerIdx],
            { drawSVG: '0% 0%', duration: 0.020, ease: 'power2.in' },
            t0 + 0.003
          )
          .set(layerLines[layerIdx], { opacity: 0 }, t0 + 0.023)
          .to(
            layerAnchors[layerIdx],
            { scale: 0.25, opacity: 0, duration: 0.016, ease: 'power2.in' },
            t0 + 0.006
          )
      })

      layerItems.forEach((el) => {
        tl.to(
          el,
          { y: 0, duration: 0.075, ease: 'power2.inOut' },
          0.425
        )
      })

      tl.to(
        dissectStage,
        {
          scale: () => computeDissectGeometry().closedScale,
          y: () => computeDissectGeometry().closedY,
          duration: 0.075,
          ease: 'power2.inOut',
        },
        0.425
      )
        .to(
          craftShadow,
          { opacity: 1, scale: 1, y: 0, duration: 0.075, ease: 'power2.inOut' },
          0.425
        )
        .to(
          dissectStage,
          { opacity: 0, duration: 0.022, ease: 'power1.inOut' },
          0.483
        )
        .to(
          besanMorph,
          { opacity: 1, scale: 1, duration: 0.025, ease: 'power2.out' },
          0.480
        )

      // --- Phase 2 (0.510 -> 0.695): Scroll 4 — Curved Arc Scroll Reveal -> Frame 3 (Menu Showcase) ---
      tl.set(menuLayer, { autoAlpha: 1, pointerEvents: 'auto' }, 0.51)
        .to(
          arcPath,
          {
            attr: { d: ARC_PATH_PEAK },
            duration: 0.095,
            ease: 'power1.inOut',
          },
          0.51
        )
        .to(
          arcPath,
          {
            attr: { d: ARC_PATH_FULL },
            duration: 0.09,
            ease: 'power2.out',
          },
          0.605
        )

      // --- Phase 3 (0.735 -> 0.960): Frame 3 (Menu Showcase) -> Burn Scroll Transition -> Frame 4 (About Us) ---
      tl.set(aboutLayer, { autoAlpha: 1, pointerEvents: 'auto' }, 0.735)
        .set(burnOverlay, { autoAlpha: 1 }, 0.735)
        .fromTo(
          burnState,
          { progress: 0 },
          {
            progress: 1,
            duration: 0.21,
            ease: 'none',
            onUpdate: () => {
              updateBurnTransitionPaths(burnState.progress, burnBandRefs, burnClipPath)
            },
          },
          0.735
        )
        .set(menuLayer, { pointerEvents: 'none' }, 0.945)
        .set(burnOverlay, { autoAlpha: 0 }, 0.96)
        .to({}, { duration: 0.04 }, 0.96)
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
          className="relative w-full h-[460svh] md:h-[515svh] touch-pan-y"
        >
          <div id="home" className="absolute top-0 left-0 w-full h-[100svh] pointer-events-none" />
          <div id="craft" className="absolute top-[84svh] md:top-[95svh] left-0 w-full h-[100svh] pointer-events-none" />
          <div id="order" className="absolute top-[262svh] md:top-[295svh] left-0 w-full h-[100svh] pointer-events-none" />
          <div id="about" className="absolute bottom-0 left-0 w-full h-[100svh] pointer-events-none" />

          <div className="sticky top-0 w-full h-[100svh] overflow-hidden">
            {/* Frame 1: Hero Section */}
            <div className="absolute inset-0 z-10">
              <HeroSection revealed={revealStarted} statsActive={statsActive} />
            </div>

            {/* Frame 2: Besan Ladoo Dissection + Rosemilk + Callout Markings */}
            <div ref={craftLayerRef} className="absolute inset-0 z-[15]">
              <CraftSection
                bgRef={craftBgRef}
                morphBoxRef={morphBoxRef}
                jamunMorphRef={jamunMorphRef}
                besanMorphRef={besanMorphRef}
                shadowRef={craftShadowRef}
                dissectStageRef={dissectStageRef}
                layerRefs={craftLayerItemRefs}
                anchorRefs={craftAnchorRefs}
                lineRefs={craftLineRefs}
                textRefs={craftTextRefs}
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
