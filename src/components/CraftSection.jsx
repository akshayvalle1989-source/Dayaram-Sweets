import React from 'react'

const BOWL_POSITION_CLASS =
  'absolute z-20 left-1/2 top-[50%] sm:top-[52%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center'
const BOWL_SIZE_CLASS =
  'w-[min(54vw,245px)] sm:w-[min(40vw,445px)] lg:w-[min(32vw,490px)] aspect-[660/720]'

// 4 exploded layers from bottom (0) to top (3), matching besan-ladoo-bowl.png.
// The bowl (0) remains part of the dissection & closing motion with no highlight marking;
// layers 3 -> 2 -> 1 carry alternating Right / Left callout markings.
export const CRAFT_LAYERS = [
  {
    id: 'bowl',
    src: '/assets/besan-layer-bowl.png',
    alt: 'White ceramic katori bowl',
    widthClass: 'w-[88%] aspect-[620/517]',
    zClass: 'z-10',
    hasCallout: false,
  },
  {
    id: 'base',
    src: '/assets/besan-layer-ladoos-base.png',
    alt: 'Slow-roasted besan and pure ghee base ladoos',
    widthClass: 'w-[80%] aspect-[580/552]',
    zClass: 'z-20',
    hasCallout: true,
    side: 'right',
    anchorOffset: 'left-[79%]',
    lineSpanClass: 'left-[80%] w-[28px] min-[400px]:w-[34px] sm:w-[98px] lg:w-[130px]',
    textPosClass: 'left-[calc(80%+34px)] min-[400px]:left-[calc(80%+40px)] sm:left-[calc(80%+108px)] lg:left-[calc(80%+142px)] text-left',
    lines: ['Made with love', 'and trust in', 'every bite'],
  },
  {
    id: 'top',
    src: '/assets/besan-layer-ladoos-top.png',
    alt: 'Hand-rolled besan ladoos crown',
    widthClass: 'w-[70%] aspect-[580/481]',
    zClass: 'z-30',
    hasCallout: true,
    side: 'left',
    anchorOffset: 'right-[74%]',
    lineSpanClass: 'right-[75%] w-[36px] min-[400px]:w-[42px] sm:w-[106px] lg:w-[140px]',
    textPosClass: 'right-[calc(75%+42px)] min-[400px]:right-[calc(75%+48px)] sm:right-[calc(75%+116px)] lg:right-[calc(75%+152px)] text-right',
    lines: ['Crafted', 'fresh daily'],
  },
  {
    id: 'garnish',
    src: '/assets/besan-layer-garnish.png',
    alt: 'Saffron strands, chopped pistachios, and almond slivers',
    widthClass: 'w-[76%] aspect-[560/389]',
    zClass: 'z-40',
    hasCallout: true,
    side: 'right',
    anchorOffset: 'left-[78%]',
    lineSpanClass: 'left-[79%] w-[29px] min-[400px]:w-[35px] sm:w-[100px] lg:w-[132px]',
    textPosClass: 'left-[calc(79%+35px)] min-[400px]:left-[calc(79%+41px)] sm:left-[calc(79%+110px)] lg:left-[calc(79%+144px)] text-left',
    lines: ['Real', 'ingredients.', 'No shortcuts'],
  },
]

/**
 * Frame 2 — Craft & Ingredients Section:
 * - Spotless 4K Rosemilk + rose petals + pistachio/almond perimeter background
 * - Assembled Besan Ladoo bowl that scroll-dissects into 4 vertical layers,
 *   reveals rose-pink DrawSVG callout highlights per layer, and cleanly closes
 *   before the curved Arc scroll transition into Frame 3.
 */
export default function CraftSection({
  bgRef,
  morphBoxRef,
  jamunMorphRef,
  besanMorphRef,
  shadowRef,
  dissectStageRef,
  layerRefs,
  anchorRefs,
  lineRefs,
  textRefs,
}) {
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
            className={`relative ${BOWL_SIZE_CLASS} flex items-center justify-center will-change-transform`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Soft grounded studio contact shadow under bowl base */}
            <div
              ref={shadowRef}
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

            {/* Assembled Besan Ladoo bowl (shown on arrival and after layers close) */}
            <img
              ref={besanMorphRef}
              src="/assets/besan-ladoo-bowl.png"
              alt="Bowl of handcrafted besan ladoos"
              draggable={false}
              className="relative z-20 w-full h-full object-contain select-none pointer-events-none will-change-transform drop-shadow-[-6px_16px_20px_rgba(42,22,6,0.28)]"
              style={{ backfaceVisibility: 'hidden' }}
            />

            {/* Dissected 4-Layer Stack + Per-Layer DrawSVG Highlights (scroll-scrubbed in App.jsx) */}
            <div
              ref={dissectStageRef}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[110px] min-[400px]:w-[122px] sm:w-[144px] lg:w-[156px] flex items-center justify-center pointer-events-none select-none opacity-0 will-change-transform"
            >
              {CRAFT_LAYERS.map((layer, idx) => (
                <div
                  key={layer.id}
                  ref={(el) => {
                    if (layerRefs?.current) layerRefs.current[idx] = el
                  }}
                  className={`absolute left-0 right-0 flex items-center justify-center will-change-transform ${layer.zClass}`}
                >
                  <img
                    src={layer.src}
                    alt={layer.alt}
                    draggable={false}
                    className={`${layer.widthClass} h-auto object-contain select-none pointer-events-none drop-shadow-[0_10px_18px_rgba(42,20,6,0.24)]`}
                  />

                  {layer.hasCallout && (
                    <>
                      {/* Square Anchor Box */}
                      <div
                        ref={(el) => {
                          if (anchorRefs?.current) anchorRefs.current[idx] = el
                        }}
                        aria-hidden="true"
                        className={`absolute top-1/2 -translate-y-1/2 ${layer.anchorOffset} w-[10px] h-[10px] sm:w-[13px] sm:h-[13px] rounded-[2px] border border-[#F6E0C6]/80 bg-[#A47C5A]/75 shadow-sm will-change-transform`}
                      />

                      {/* Crisp Rose-Pink DrawSVG Pointer Line */}
                      <svg
                        viewBox="0 0 100 4"
                        preserveAspectRatio="none"
                        fill="none"
                        aria-hidden="true"
                        className={`absolute top-1/2 -translate-y-1/2 h-[2.5px] sm:h-[3px] overflow-visible ${layer.lineSpanClass}`}
                      >
                        <path
                          ref={(el) => {
                            if (lineRefs?.current) lineRefs.current[idx] = el
                          }}
                          d={layer.side === 'left' ? 'M 100 2 L 0 2' : 'M 0 2 L 100 2'}
                          stroke="#E12D6C"
                          strokeWidth="2.6"
                          vectorEffect="non-scaling-stroke"
                          strokeLinecap="round"
                        />
                      </svg>

                      {/* Crisp Snowfall Fantasy Callout Label */}
                      <div
                        ref={(el) => {
                          if (textRefs?.current) textRefs.current[idx] = el
                        }}
                        className={`absolute top-1/2 -translate-y-1/2 font-snowfall font-normal text-[#140E0A] text-[13px] min-[400px]:text-[14.5px] sm:text-[clamp(1.05rem,1.65vw,1.55rem)] leading-[1.12] sm:leading-[1.16] tracking-[-0.01em] whitespace-nowrap will-change-transform ${layer.textPosClass}`}
                      >
                        {layer.lines.map((line) => (
                          <div key={line}>{line}</div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
