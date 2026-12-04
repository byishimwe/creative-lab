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

export function ExhibitionAtmosphere({ mode }: { mode: 'intro' | 'outro' }) {
  const lightLayerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (reducedMotion) return

    const maxParallax = mode === 'intro' ? 12 : 10
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      targetX = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1) * maxParallax
      targetY = ((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1) * maxParallax
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0
        return
      }
      const t = (now - start) / 1000

      currentX += (targetX - currentX) * 0.05
      currentY += (targetY - currentY) * 0.05
      if (lightLayerRef.current) {
        const breathPhase = (t / 16) * Math.PI * 2
        const breathX = Math.sin(breathPhase) * 1.5
        const breathY = Math.cos(breathPhase * 0.85) * 1.1
        const breathOpacity = 1 - 0.03 * (0.5 - 0.5 * Math.cos(breathPhase))
        lightLayerRef.current.style.transform = `translate3d(calc(${currentX.toFixed(2)}px + ${breathX.toFixed(2)}%), calc(${currentY.toFixed(2)}px + ${breathY.toFixed(2)}%), 0)`
        lightLayerRef.current.style.opacity = breathOpacity.toFixed(3)
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    if (!document.hidden) {
      rafId = window.requestAnimationFrame(tick)
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pointermove', onPointerMove)
      if (rafId) window.cancelAnimationFrame(rafId)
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
              backgroundColor: '#14100D',
            }
      }
    >
      {/* Living directional light layer */}
      <div
        className={`${mode}-glow ${mode === 'outro' ? 'opacity-0' : 'opacity-100'} absolute inset-0 pointer-events-none`}
      >
        <div
          ref={lightLayerRef}
          className="absolute -inset-12 will-change-transform"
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
        ) : (
          <>
            {/* Endless diagonal warm golden lamplight from top-right corner (blurred to dither 8-bit steps) */}
            <div
              className="absolute -inset-16 pointer-events-none"
              style={{
                filter: 'blur(48px)',
                background:
                  'radial-gradient(125% 125% at 95% 4%, rgba(242, 206, 154, 0.78) 0%, rgba(226, 178, 114, 0.56) 14%, rgba(196, 140, 76, 0.36) 28%, rgba(148, 98, 48, 0.20) 44%, rgba(92, 60, 30, 0.10) 62%, rgba(44, 30, 18, 0.04) 80%, rgba(20, 16, 13, 0) 100%)',
              }}
            />
            {/* Soft directional 225deg spill reinforcing top-right -> bottom-left falloff */}
            <div
              className="absolute -inset-16 pointer-events-none"
              style={{
                filter: 'blur(48px)',
                background:
                  'linear-gradient(225deg, rgba(235, 192, 130, 0.24) 0%, rgba(186, 132, 70, 0.12) 28%, rgba(96, 62, 32, 0.04) 56%, rgba(20, 16, 13, 0) 85%)',
              }}
            />
          </>
        )}
        </div>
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

      {/* Tactile plaster / film grain */}
      <svg
        className={`absolute inset-0 w-full h-full ${
          mode === 'intro'
            ? 'opacity-[0.02] mix-blend-multiply'
            : 'opacity-[0.05] mix-blend-soft-light'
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
