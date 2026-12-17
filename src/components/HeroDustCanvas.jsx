import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'

const PARTICLE_COUNT = 72

function createParticle(width, height, randomY = true) {
  const isBokeh = Math.random() < 0.24
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + Math.random() * 40,
    radius: isBokeh ? 4.5 + Math.random() * 6.5 : 1.1 + Math.random() * 2.2,
    isBokeh,
    baseAlpha: isBokeh ? 0.09 + Math.random() * 0.16 : 0.28 + Math.random() * 0.52,
    vy: -(6 + Math.random() * 14),
    vx: (Math.random() - 0.5) * 8,
    swayAmp: 6 + Math.random() * 16,
    swayFreq: 0.45 + Math.random() * 0.85,
    pulseFreq: 0.8 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
  }
}

/**
 * Subtle floating circular dust & soft bokeh particles over the Hero backdrop,
 * matching the reference snippet and gaining gentle motion when tiles are hovered.
 */
export default function HeroDustCanvas({ loopStateRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = canvas.clientWidth || window.innerWidth
    let height = canvas.clientHeight || window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let particles = []
    let hoverEnergy = 0
    let elapsed = 0

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth
      height = canvas.clientHeight || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (particles.length === 0) {
        particles = Array.from({ length: PARTICLE_COUNT }, () =>
          createParticle(width, height, true)
        )
      }
    }

    resize()
    window.addEventListener('resize', resize)

    const tick = (_time, deltaMs) => {
      const dt = Math.min((deltaMs || 16.67) / 1000, 0.05)
      elapsed += dt

      const state = loopStateRef?.current
      const targetHover = state?.hovered ? 1 : 0
      hoverEnergy += (targetHover - hoverEnergy) * Math.min(1, dt * 4.5)

      const pointerX = state?.smoothPX || 0
      const pointerY = state?.smoothPY || 0

      ctx.clearRect(0, 0, width, height)

      // Subtle warm soft central glow behind the 3D tiles (as seen in the snippet)
      const cx = width * 0.5 + pointerX * 18 * hoverEnergy
      const cy = height * 0.52 + pointerY * 14 * hoverEnergy
      const glowRadius = Math.max(width, height) * 0.34
      const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius)
      aura.addColorStop(0, `rgba(255, 248, 232, ${(0.12 + hoverEnergy * 0.07).toFixed(3)})`)
      aura.addColorStop(0.55, `rgba(255, 240, 210, ${(0.04 + hoverEnergy * 0.03).toFixed(3)})`)
      aura.addColorStop(1, 'rgba(255, 240, 210, 0)')
      ctx.fillStyle = aura
      ctx.fillRect(0, 0, width, height)

      const speedMult = 1 + hoverEnergy * 0.85

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const swayX = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp
        const pointerDriftX = pointerX * hoverEnergy * 14
        const pointerDriftY = pointerY * hoverEnergy * 10

        p.x += (p.vx * speedMult + pointerDriftX * 0.25) * dt
        p.y += (p.vy * speedMult + pointerDriftY * 0.25) * dt

        if (p.y < -p.radius * 3) {
          p.y = height + p.radius * 2 + Math.random() * 24
          p.x = Math.random() * width
        }
        if (p.x < -30) p.x = width + 25
        if (p.x > width + 30) p.x = -25

        const drawX = p.x + swayX
        const drawY = p.y
        const pulse = 0.72 + 0.28 * Math.sin(elapsed * p.pulseFreq + p.phase)
        const alpha = Math.min(0.92, p.baseAlpha * pulse * (1 + hoverEnergy * 0.28))

        if (p.isBokeh) {
          const g = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, p.radius)
          g.addColorStop(0, `rgba(255, 252, 244, ${alpha.toFixed(3)})`)
          g.addColorStop(0.55, `rgba(255, 246, 228, ${(alpha * 0.48).toFixed(3)})`)
          g.addColorStop(1, 'rgba(255, 246, 228, 0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillStyle = `rgba(255, 251, 242, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('resize', resize)
    }
  }, [loopStateRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-[5] w-full h-full pointer-events-none"
    />
  )
}
