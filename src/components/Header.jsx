import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowRight } from 'lucide-react'
import DayaramLogo from './DayaramLogo'

const MENU_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'order', label: 'Order Now' },
  { id: 'contact', label: 'Contact Us' },
]

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

/**
 * Floating frosted-glass Header matching Frame 1.png and the attached hamburger menu video:
 * - Slides down from outside top of viewport synced with the curtain wipe
 * - Houses HOME pill button (left), 3-line crimson hamburger icon (center), and Dayaram's logo (right)
 * - Clicking the hamburger icon smoothly reveals About, Order Now, and Contact Us with staggered mask + text-scramble reveal
 */
export default function Header({ revealed, transparent = false, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef(null)
  const menuPanelRef = useRef(null)
  const itemRefs = useRef([])
  const metaRef = useRef(null)
  const ctaRef = useRef(null)
  const lineTopRef = useRef(null)
  const lineMidRef = useRef(null)
  const lineBotRef = useRef(null)
  const hasOpenedMenuRef = useRef(false)
  const hasRevealedRef = useRef(false)
  const entranceTweenRef = useRef(null)

  // Self-contained entrance animation synced with curtain exit
  useLayoutEffect(() => {
    const el = headerRef.current
    if (!el) return

    if (!revealed) {
      if (!hasRevealedRef.current) {
        gsap.set(el, { y: -150, opacity: 0 })
      }
      return
    }

    if (hasRevealedRef.current) return
    hasRevealedRef.current = true

    entranceTweenRef.current?.kill()
    entranceTweenRef.current = gsap.fromTo(
      el,
      { y: -150, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.98,
        delay: 0.18,
        ease: 'power4.out',
        overwrite: 'auto',
      }
    )
  }, [revealed])

  useEffect(() => {
    return () => {
      entranceTweenRef.current?.kill()
      hasRevealedRef.current = false
    }
  }, [])

  const handleToggle = () => {
    setMenuOpen((prev) => !prev)
  }

  // Replicate the exact hamburger menu reveal & line morph from the attached video
  useEffect(() => {
    if (!menuOpen && !hasOpenedMenuRef.current) {
      return
    }
    if (menuOpen) {
      hasOpenedMenuRef.current = true
    }
    const panel = menuPanelRef.current
    if (!panel) return

    const tl = gsap.timeline()

    if (menuOpen) {
      tl.to(lineTopRef.current, { y: 8, rotate: 45, duration: 0.34, ease: 'power3.inOut' }, 0)
        .to(lineMidRef.current, { scaleX: 0, opacity: 0, duration: 0.22, ease: 'power2.in' }, 0)
        .to(lineBotRef.current, { y: -8, rotate: -45, duration: 0.34, ease: 'power3.inOut' }, 0)

      tl.set(panel, { display: 'block', pointerEvents: 'auto' }, 0)
      tl.fromTo(
        panel,
        {
          autoAlpha: 0,
          y: -14,
          scaleY: 0.88,
          transformOrigin: '50% 0%',
        },
        {
          autoAlpha: 1,
          y: 0,
          scaleY: 1,
          duration: 0.46,
          ease: 'power4.out',
        },
        0.04
      )

      const items = itemRefs.current.filter(Boolean)
      tl.fromTo(
        items,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.065,
          ease: 'power3.out',
        },
        0.14
      )

      items.forEach((el, idx) => {
        const finalText = MENU_ITEMS[idx].label
        const obj = { progress: 0 }
        gsap.to(obj, {
          progress: 1,
          duration: 0.42,
          delay: 0.14 + idx * 0.065,
          ease: 'none',
          onUpdate: () => {
            const resolved = Math.floor(obj.progress * finalText.length)
            el.textContent = finalText
              .split('')
              .map((ch, i) => {
                if (ch === ' ') return ' '
                if (i < resolved) return ch
                return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
              })
              .join('')
          },
          onComplete: () => {
            el.textContent = finalText
          },
        })
      })

      tl.fromTo(
        [metaRef.current, ctaRef.current],
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.36, stagger: 0.06, ease: 'power2.out' },
        0.28
      )
    } else {
      tl.to(lineTopRef.current, { y: 0, rotate: 0, duration: 0.3, ease: 'power3.inOut' }, 0)
        .to(lineMidRef.current, { scaleX: 1, opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.08)
        .to(lineBotRef.current, { y: 0, rotate: 0, duration: 0.3, ease: 'power3.inOut' }, 0)

      tl.to(
        panel,
        {
          autoAlpha: 0,
          y: -10,
          scaleY: 0.9,
          duration: 0.28,
          ease: 'power3.in',
          onComplete: () => {
            gsap.set(panel, { display: 'none', pointerEvents: 'none' })
          },
        },
        0
      )
    }

    return () => tl.kill()
  }, [menuOpen])

  const handleItemClick = (id) => {
    setMenuOpen(false)
    onNavigate?.(id)
  }

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-40 px-[5.5%] pt-[2.1vh] sm:pt-[2.8vh] pointer-events-none will-change-transform"
    >
      <div className="relative mx-auto max-w-[540px] sm:max-w-[700px] lg:max-w-[840px]">
        {/* Frosted glass backdrop frame on Frame 1; transparent past Frame 1 so animations are unobstructed */}
        <div
          className={`pointer-events-auto relative flex items-center justify-between h-[52px] sm:h-[62px] lg:h-[70px] rounded-full pl-2.5 sm:pl-3.5 lg:pl-4 pr-2 sm:pr-4 transition-all duration-300 ${transparent
            ? 'bg-transparent border border-transparent shadow-none'
            : 'glass-header-bar'
            }`}
        >
          {/* Left: Burgundy elliptical HOME button matching Dayaram logo shape */}
          <button
            type="button"
            onClick={() => handleItemClick('home')}
            className="flex-shrink-0 inline-flex items-center justify-center whitespace-nowrap w-[94px] h-[32px] sm:w-[136px] sm:h-[42px] lg:w-[162px] lg:h-[48px] rounded-[50%] bg-[radial-gradient(ellipse_at_38%_28%,#A62447_0%,#821532_52%,#5D0D22_88%,#3F0716_100%)] border border-[#4B0A1B]/90 text-white font-snowfall font-normal text-[15px] sm:text-[19px] lg:text-[22px] leading-none tracking-[0.06em] uppercase shadow-[0_4px_12px_rgba(130,21,50,0.34),inset_0_1px_1px_rgba(255,220,230,0.42)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            HOME
          </button>

          {/* Center: 3-line Burgundy Hamburger Button */}
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center w-12 h-12 rounded-full hover:bg-[#821532]/10 transition-colors cursor-pointer group"
          >
            <span className="flex flex-col justify-between w-8 sm:w-10 h-[20px]">
              <span
                ref={lineTopRef}
                className="block w-full h-[3.5px] rounded-full bg-[#821532] origin-center"
              />
              <span
                ref={lineMidRef}
                className="block w-full h-[3.5px] rounded-full bg-[#821532] origin-center"
              />
              <span
                ref={lineBotRef}
                className="block w-full h-[3.5px] rounded-full bg-[#821532] origin-center"
              />
            </span>
          </button>

          {/* Right: Dayaram's Logo */}
          <div className="flex items-center -mr-1 sm:mr-1">
            <DayaramLogo />
          </div>
        </div>

        {/* Dropdown Menu Card (replicates hamburger_menu_animation_snippet.mp4) */}
        <nav
          ref={menuPanelRef}
          aria-label="Primary Navigation"
          style={{ display: 'none', opacity: 0 }}
          className="hamburger-menu-panel absolute left-1/2 -translate-x-1/2 top-[calc(100%+14px)] w-[300px] sm:w-[350px] rounded-2xl p-6 sm:p-7 text-[#FAF5E8] overflow-hidden"
        >
          <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#F4CA74]/75 mb-4">
            MENU
          </p>

          <ul className="space-y-1.5 pb-5 border-b border-white/10">
            {MENU_ITEMS.map((item, idx) => (
              <li key={item.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleItemClick(item.id)}
                  className="group flex items-center justify-between w-full py-1 text-left cursor-pointer"
                >
                  <span
                    ref={(el) => {
                      itemRefs.current[idx] = el
                    }}
                    className="inline-block font-display text-[26px] sm:text-[30px] leading-[1.18] tracking-tight text-[#FAF5E8] group-hover:text-[#F5C564] group-hover:translate-x-1.5 transition-all duration-200"
                  >
                    {item.label}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#F5C564] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                </button>
              </li>
            ))}
          </ul>

          <div ref={metaRef} className="pt-4 pb-5 grid grid-cols-[84px_1fr] gap-y-1.5 text-[11px] sm:text-xs">
            <span className="text-[#E6DAC2]/55">Heritage</span>
            <span className="text-[#FAF5E8]/90 font-medium">Serving Vizag Since 1975</span>
            <span className="text-[#E6DAC2]/55">Kitchen</span>
            <span className="text-[#FAF5E8]/90 font-medium">100% Pure Veg • Fresh Daily</span>
            <span className="text-[#E6DAC2]/55">Phone</span>
            <span className="text-[#FAF5E8]/90 font-medium">+91 891 255 1975</span>
          </div>

          <button
            ref={ctaRef}
            type="button"
            onClick={() => handleItemClick('order')}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#9E2042] to-[#680F27] hover:from-[#B3284E] hover:to-[#821532] text-white font-ui text-xs sm:text-sm tracking-[0.16em] uppercase py-3 shadow-[0_6px_20px_rgba(130,21,50,0.4)] transition-all cursor-pointer"
          >
            <span>Order Fresh Sweets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      </div>
    </header>
  )
}
