/**
 * AtmosphereStage — Persistent 2D / 2.5D Environment
 *
 * Maintains tonal continuity across the light-to-dark arc:
 * - Warm editorial ivory (#F7F4EE) across Intro, Monologue 01, Ordinary Reveal, Stillness, and Liquid Pour
 * - Deep obsidian-umber (#14100D) across Still Beat, Liquid Drain, Monologue 02, Extraordinary, and Outro
 */

import { useEffect, useRef } from 'react'
import { useExperienceStore } from '../experienceStore'

export function AtmosphereStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)
  const daylightContainerRef = useRef<HTMLDivElement>(null)
  const daylightLayerRef = useRef<HTMLDivElement>(null)

  // Stay light underneath ConventionalWebsite while the dark umber liquid pours over it (p < 0.615),
  // then switch instantaneously to #14100D underneath 100% liquid coverage at p >= 0.615.
  const isPureLightWorld =
    currentState === 'intro' ||
    currentState === 'monologue1' ||
    currentState === 'ordinary-reveal' ||
    currentState === 'ordinary-stillness' ||
    currentState === 'distortion'

  const isExtraordinary =
    currentState === 'extraordinary-reveal' || currentState === 'final'

  useEffect(() => {
    if (!isPureLightWorld) return

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType === 'touch') return
      targetX = ((e.clientX / Math.max(1, window.innerWidth)) * 2 - 1) * 12
      targetY = ((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1) * 12
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let rafId = 0
    const start = performance.now()

    const tick = (now: number) => {
      const t = (now - start) / 1000

      if (daylightContainerRef.current) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const p = currentState === 'intro' ? 0 : Math.max(0, Math.min(1, window.scrollY / maxScroll))
        const fade = p < 0.12 ? 1 : p >= 0.24 ? 0 : 1 - (p - 0.12) / 0.12
        daylightContainerRef.current.style.opacity = fade.toFixed(3)
      }

      if (!reducedMotion && daylightLayerRef.current) {
        currentX += (targetX - currentX) * 0.05
        currentY += (targetY - currentY) * 0.05
        const breathPhase = (t / 16) * Math.PI * 2
        const breathX = Math.sin(breathPhase) * 1.5
        const breathY = Math.cos(breathPhase * 0.85) * 1.1
        const breathOpacity = 1 - 0.03 * (0.5 - 0.5 * Math.cos(breathPhase))
        daylightLayerRef.current.style.transform = `translate3d(calc(${currentX.toFixed(2)}px + ${breathX.toFixed(2)}%), calc(${currentY.toFixed(2)}px + ${breathY.toFixed(2)}%), 0)`
        daylightLayerRef.current.style.opacity = breathOpacity.toFixed(3)
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.cancelAnimationFrame(rafId)
    }
  }, [reducedMotion, isPureLightWorld, currentState])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#14100D] pointer-events-none"
    >
      {/* Base deep-espresso tonal gradient present across Monologue 02 / Outro */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 45%, #1A1410 0%, #14100D 60%, #100C0A 100%)',
        }}
      />

      {/* Warm-ivory editorial canvas (switches invisibly to #14100D underneath full liquid coverage) */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isPureLightWorld ? 1 : 0,
          backgroundColor: '#F4F3EF',
        }}
      />

      {/* Architectural Window Daylight (carried across EXPLORE into MonologueOne, fading out p = 0.12 -> 0.24) */}
      <div
        ref={daylightContainerRef}
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ opacity: isPureLightWorld ? 1 : 0 }}
      >
        <div
          ref={daylightLayerRef}
          className="absolute -inset-12 will-change-transform"
        >
          <div
            className="absolute -top-[28%] left-[8%] w-[64vw] h-[155vh]"
            style={{
              transform: 'rotate(-28deg)',
              filter: 'blur(40px)',
              background:
                'linear-gradient(90deg, rgba(252, 251, 248, 0) 0%, rgba(252, 251, 248, 0.78) 22%, rgba(248, 246, 241, 0.85) 55%, rgba(252, 251, 248, 0) 100%)',
            }}
          />
          <div
            className="absolute -top-[18%] left-[26%] w-[48vw] h-[145vh]"
            style={{
              transform: 'rotate(-28deg)',
              filter: 'blur(48px)',
              background:
                'linear-gradient(90deg, rgba(252, 251, 248, 0) 0%, rgba(252, 251, 248, 0.52) 45%, rgba(248, 246, 241, 0) 100%)',
            }}
          />
          <div
            className="absolute -top-[22%] left-[22%] w-[4.5vw] min-w-[36px] h-[150vh]"
            style={{
              transform: 'rotate(-28deg)',
              filter: 'blur(34px)',
              backgroundColor: 'rgba(196, 188, 174, 0.28)',
            }}
          />
          <div
            className="absolute top-[18%] -left-[6%] w-[85vw] h-[3.8vh] min-h-[28px]"
            style={{
              transform: 'rotate(-28deg)',
              filter: 'blur(36px)',
              backgroundColor: 'rgba(196, 188, 174, 0.24)',
            }}
          />
          <div
            className="absolute top-[46%] -left-[8%] w-[95vw] h-[3.2vh] min-h-[24px]"
            style={{
              transform: 'rotate(-28deg)',
              filter: 'blur(38px)',
              backgroundColor: 'rgba(196, 188, 174, 0.22)',
            }}
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(31, 27, 23, 0.045) 0%, rgba(31, 27, 23, 0) 12%, rgba(31, 27, 23, 0) 88%, rgba(31, 27, 23, 0.045) 100%)',
          }}
        />
        <svg className="absolute inset-0 w-full h-full opacity-[0.02] mix-blend-multiply">
          <filter id="stage-plaster-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#stage-plaster-grain)" />
        </svg>
      </div>

      {/* Extraordinary "Light as Space" deep espresso architectural base */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isExtraordinary ? 1 : 0,
          background:
            'radial-gradient(ellipse 90% 95% at 72% 54%, #2B1E15 0%, #1A130E 48%, #110D0A 100%)',
        }}
      />
    </div>
  )
}
