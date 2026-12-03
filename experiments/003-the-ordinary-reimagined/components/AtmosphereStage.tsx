/**
 * AtmosphereStage — Persistent 2D / 2.5D Environment
 *
 * Maintains tonal continuity across the light-to-dark arc:
 * - Warm editorial ivory (#F7F4EE) across Intro, Monologue 01, Ordinary Reveal, Stillness, and Distortion
 * - Deep obsidian-umber (#14100D) across Breaking, Interlude, Monologue 02, Extraordinary, and Outro
 */

import { useEffect, useRef } from 'react'
import { distortionEngine } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'

export function AtmosphereStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const lightCanvasRef = useRef<HTMLDivElement>(null)

  const isPureLightWorld =
    currentState === 'intro' ||
    currentState === 'monologue1' ||
    currentState === 'ordinary-reveal' ||
    currentState === 'ordinary-stillness'

  const isCrumpling = currentState === 'distortion' || currentState === 'breaking'
  const isExtraordinary =
    currentState === 'extraordinary-reveal' || currentState === 'final'

  // Smoothly darken the backdrop from #F7F4EE to #14100D as the paper sheet crumples
  useEffect(() => {
    if (!isCrumpling || !lightCanvasRef.current) return
    let rafId = 0

    const sync = () => {
      if (lightCanvasRef.current) {
        const f = distortionEngine.smoothedCrumple
        const lightOpacity = Math.max(0, Math.min(1, 1 - f * 1.65))
        lightCanvasRef.current.style.opacity = lightOpacity.toFixed(3)
      }
      rafId = window.requestAnimationFrame(sync)
    }

    rafId = window.requestAnimationFrame(sync)
    return () => window.cancelAnimationFrame(rafId)
  }, [isCrumpling])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#14100D] pointer-events-none"
    >
      {/* Base deep-espresso tonal gradient present across Interlude / Monologue 02 / Outro */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 45%, #231A14 0%, #171310 55%, #110D0B 100%)',
        }}
      />

      {/* Warm-ivory editorial canvas (fades smoothly into #14100D as paper crumples) */}
      <div
        ref={lightCanvasRef}
        className={`absolute inset-0 ${isCrumpling ? '' : 'transition-opacity duration-700'}`}
        style={{
          opacity: isPureLightWorld ? 1 : 0,
          backgroundColor: '#F7F4EE',
        }}
      />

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
