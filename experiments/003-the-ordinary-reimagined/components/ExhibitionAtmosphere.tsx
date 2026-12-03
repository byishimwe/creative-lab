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
      targetX = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1) * 12
      targetY = ((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1) * 12
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = (now - start) / 1000

      currentX += (targetX - currentX) * 0.05
      currentY += (targetY - currentY) * 0.05
      if (lightLayerRef.current) {
        if (mode === 'intro') {
          const breathPhase = (t / 16) * Math.PI * 2
          const breathX = Math.sin(breathPhase) * 1.5
          const breathY = Math.cos(breathPhase * 0.85) * 1.1
          const breathOpacity = 1 - 0.03 * (0.5 - 0.5 * Math.cos(breathPhase))
          lightLayerRef.current.style.transform = `translate3d(calc(${currentX.toFixed(2)}px + ${breathX.toFixed(2)}%), calc(${currentY.toFixed(2)}px + ${breathY.toFixed(2)}%), 0)`
          lightLayerRef.current.style.opacity = breathOpacity.toFixed(3)
        } else {
          lightLayerRef.current.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`
        }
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
              backgroundColor: '#F4F3EF',
            }
          : {
              background: 'linear-gradient(180deg, #0B0806 0%, #14100D 100%)',
            }
      }
    >
      {/* Living directional light layer */}
      <div
        ref={lightLayerRef}
        className={`${mode}-glow opacity-0 absolute -inset-12 will-change-transform`}
      >
        {mode === 'intro' ? (
          <>
            {/* Primary diagonal window light shaft (-28deg) from upper-left across center-right */}
            <div
              className="absolute -top-[28%] left-[8%] w-[64vw] h-[155vh] pointer-events-none"
              style={{
                transform: 'rotate(-28deg)',
                filter: 'blur(40px)',
                background:
                  'linear-gradient(90deg, rgba(252, 251, 248, 0) 0%, rgba(252, 251, 248, 0.78) 22%, rgba(248, 246, 241, 0.85) 55%, rgba(252, 251, 248, 0) 100%)',
              }}
            />
            {/* Secondary softer daylight wash */}
            <div
              className="absolute -top-[18%] left-[26%] w-[48vw] h-[145vh] pointer-events-none"
              style={{
                transform: 'rotate(-28deg)',
                filter: 'blur(48px)',
                background:
                  'linear-gradient(90deg, rgba(252, 251, 248, 0) 0%, rgba(252, 251, 248, 0.52) 45%, rgba(248, 246, 241, 0) 100%)',
              }}
            />
            {/* Muted stone-shadow mullion bands angled at -28deg */}
            <div
              className="absolute -top-[22%] left-[22%] w-[4.5vw] min-w-[36px] h-[150vh] pointer-events-none"
              style={{
                transform: 'rotate(-28deg)',
                filter: 'blur(34px)',
                backgroundColor: 'rgba(196, 188, 174, 0.28)',
              }}
            />
            <div
              className="absolute top-[18%] -left-[6%] w-[85vw] h-[3.8vh] min-h-[28px] pointer-events-none"
              style={{
                transform: 'rotate(-28deg)',
                filter: 'blur(36px)',
                backgroundColor: 'rgba(196, 188, 174, 0.24)',
              }}
            />
            <div
              className="absolute top-[46%] -left-[8%] w-[95vw] h-[3.2vh] min-h-[24px] pointer-events-none"
              style={{
                transform: 'rotate(-28deg)',
                filter: 'blur(38px)',
                backgroundColor: 'rgba(196, 188, 174, 0.22)',
              }}
            />
          </>
        ) : null}
      </div>

      {/* Subtle architectural room-corner depth shading on far left and right edges */}
      {mode === 'intro' && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(31, 27, 23, 0.045) 0%, rgba(31, 27, 23, 0) 12%, rgba(31, 27, 23, 0) 88%, rgba(31, 27, 23, 0.045) 100%)',
          }}
        />
      )}

      {/* Canvas 2D warm dust motes (Outro) */}
      {mode === 'outro' && !reducedMotion && (
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      )}

      {/* Tactile plaster / film grain */}
      <svg
        className={`absolute inset-0 w-full h-full ${
          mode === 'intro'
            ? 'opacity-[0.02] mix-blend-multiply'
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
