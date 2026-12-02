/**
 * ExhibitionAtmosphere — Light-to-Dark Tonal Bookend Environment (Intro & Outro)
 *
 * - `mode === 'intro'`: Warm Daylight Editorial Paper (#FAF8F3 -> #F4EFE6 -> #EAE1D3)
 *   with a soft diagonal morning-sunlight wash from upper-right and tactile paper grain.
 * - `mode === 'outro'`: Warm Illuminated Umber Space (#0B0806 -> #14100D) opened by a
 *   wide warm-amber atmospheric wash, ~24 Canvas 2D warm dust motes, and anti-banded film grain.
 * - Subtle ±10px desktop pointer parallax on the light layer (skipped for reducedMotion).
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

  useEffect(() => {
    if (reducedMotion) return

    const canvas = mode === 'outro' ? canvasRef.current : null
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

    const motes: Mote[] =
      mode === 'outro'
        ? Array.from({ length: 24 }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: 0.7 + Math.random() * 1.4,
            vx: -0.08 - Math.random() * 0.14,
            vy: 0.04 + Math.random() * 0.12,
            alpha: 0.12 + Math.random() * 0.16,
            phase: Math.random() * Math.PI * 2,
          }))
        : []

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

      currentX += (targetX - currentX) * 0.05
      currentY += (targetY - currentY) * 0.05
      if (lightLayerRef.current) {
        lightLayerRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`
      }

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
  }, [mode, reducedMotion])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={
        mode === 'intro'
          ? {
              background:
                'linear-gradient(148deg, #FAF8F3 0%, #EFE6D8 46%, #E2D5C2 100%)',
            }
          : {
              background: 'linear-gradient(180deg, #0B0806 0%, #14100D 100%)',
            }
      }
    >
      {/* Living directional light layer */}
      <div
        ref={lightLayerRef}
        className={`${mode}-glow auren-ambient-breath opacity-0 absolute -inset-8 will-change-transform`}
      >
        {mode === 'intro' ? (
          <>
            {/* Sculptural diagonal warm-bronze light shaft from upper-right */}
            <div
              className="absolute -top-[22%] -right-[14%] w-[92vw] h-[118vh] blur-3xl"
              style={{
                background:
                  'linear-gradient(215deg, rgba(140, 98, 57, 0.28) 0%, rgba(140, 98, 57, 0.12) 38%, rgba(244, 239, 230, 0) 74%)',
              }}
            />
            {/* Soft warm-parchment & bronze radial bloom behind center-right */}
            <div
              className="absolute top-[12%] right-[8%] w-[62vw] h-[62vw] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(250, 248, 243, 0.72) 0%, rgba(140, 98, 57, 0.14) 48%, rgba(234, 225, 211, 0) 74%)',
              }}
            />
            {/* Architectural umber shadow grounding the lower-left */}
            <div
              className="absolute -bottom-[18%] -left-[14%] w-[72vw] h-[72vw] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(31, 27, 23, 0.16) 0%, rgba(87, 78, 68, 0.11) 42%, rgba(234, 225, 211, 0) 74%)',
              }}
            />
          </>
        ) : null}
      </div>

      {/* Canvas 2D warm dust motes (Outro) */}
      {mode === 'outro' && !reducedMotion && (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      )}

      {/* Tactile paper / film grain */}
      <svg
        className={`absolute inset-0 w-full h-full ${
          mode === 'intro'
            ? 'opacity-[0.045] mix-blend-multiply'
            : 'opacity-[0.06] mix-blend-soft-light'
        }`}
      >
        <filter id={`${mode}-film-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${mode}-film-grain)`} />
      </svg>
    </div>
  )
}
