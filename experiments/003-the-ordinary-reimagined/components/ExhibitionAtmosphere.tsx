/**
 * ExhibitionAtmosphere — Architectural Chiaroscuro Light World (Intro & Outro)
 *
 * Original 2D/2.5D light environment native to The Ordinary, Reimagined:
 * - Intro: Deep #0A0705 -> #14100D space pierced by a diagonal warm-amber light shaft
 *   grazing from upper-right toward lower-left.
 * - Outro: Same space opened and resolved — a wider, calmer warm-amber atmospheric wash.
 * - Canvas 2D living dust motes (~26 slow-drifting warm light motes, skipped for reducedMotion).
 * - Anti-banded 35mm film grain (opacity 0.06, mix-blend-soft-light).
 * - Subtle ±10px desktop pointer light-depth parallax (never distortion).
 */

import { useEffect, useRef } from 'react'
import { useExperienceStore } from '../experienceStore'

interface Mote {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  alpha: number
  phase: number
}

export function ExhibitionAtmosphere({ mode }: { mode: 'intro' | 'outro' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lightLayerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  // Subtle ±10px desktop pointer light parallax + Canvas 2D living dust motes
  useEffect(() => {
    if (reducedMotion) return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d') ?? null

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)

    const resize = () => {
      if (!canvas || !ctx) return
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const motes: Mote[] = Array.from({ length: 26 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.4,
      vx: -0.08 - Math.random() * 0.14,
      vy: 0.04 + Math.random() * 0.12,
      alpha: 0.12 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
    }))

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      targetX = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1) * 10
      targetY = ((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1) * 10
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = (now - start) / 1000

      // Smooth ±10px light-shaft parallax
      currentX += (targetX - currentX) * 0.05
      currentY += (targetY - currentY) * 0.05
      if (lightLayerRef.current) {
        lightLayerRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`
      }

      // Living dust motes catching the light shaft
      if (ctx) {
        ctx.clearRect(0, 0, width, height)
        for (const m of motes) {
          m.x += m.vx
          m.y += m.vy
          if (m.x < -10) m.x = width + 10
          if (m.y > height + 10) m.y = -10

          const shimmer = 0.7 + 0.3 * Math.sin(t * 0.9 + m.phase)
          ctx.fillStyle = `rgba(242, 229, 210, ${(m.alpha * shimmer).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.cancelAnimationFrame(rafId)
    }
  }, [reducedMotion])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#0A0705] via-[#120E0B] to-[#14100D]"
    >
      {/* Architectural chiaroscuro light layer */}
      <div
        ref={lightLayerRef}
        className={`${mode}-glow auren-ambient-breath opacity-0 absolute -inset-8 will-change-transform`}
      >
        {mode === 'intro' ? (
          <>
            {/* Restrained diagonal warm-amber shaft grazing upper-right -> lower-left */}
            <div
              className="absolute -top-[18%] -right-[12%] w-[88vw] h-[115vh] blur-3xl"
              style={{
                background:
                  'linear-gradient(218deg, rgba(231, 183, 117, 0.16) 0%, rgba(168, 108, 48, 0.08) 38%, rgba(20, 16, 13, 0) 72%)',
              }}
            />
            <div
              className="absolute top-[8%] right-[12%] w-[52vw] h-[52vw] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(231, 183, 117, 0.12) 0%, rgba(140, 83, 36, 0.04) 48%, rgba(20, 16, 13, 0) 76%)',
              }}
            />
          </>
        ) : (
          <>
            {/* Outro: Same space opened & resolved — wider, calmer warm-amber atmospheric wash */}
            <div
              className="absolute inset-0 blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse 82% 72% at 54% 44%, rgba(231, 183, 117, 0.18) 0%, rgba(140, 83, 36, 0.09) 46%, rgba(20, 16, 13, 0) 80%)',
              }}
            />
            <div
              className="absolute -top-[12%] right-[6%] w-[64vw] h-[64vw] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(242, 229, 210, 0.08) 0%, rgba(231, 183, 117, 0.06) 45%, rgba(20, 16, 13, 0) 75%)',
              }}
            />
          </>
        )}
      </div>

      {/* Canvas 2D living dust motes */}
      {!reducedMotion && (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      )}

      {/* Anti-banded 35mm film grain */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.06] mix-blend-soft-light">
        <filter id={`${mode}-film-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${mode}-film-grain)`} />
      </svg>
    </div>
  )
}
