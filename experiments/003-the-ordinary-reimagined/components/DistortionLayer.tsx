/**
 * DistortionLayer — Tactile Paper-Crush Shading & Fold-Valley Overlay
 *
 * Rendered INSIDE the compressing `paperSheetRef` so all fold shadows,
 * paper-ridge highlights, and organic crush facets stay bound to the
 * crumpled paper wad rather than floating across the viewport.
 * Zero viewport-spanning lines; strictly scroll-driven.
 */

import { useEffect, useRef } from 'react'
import { distortionEngine } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'

export function DistortionLayer() {
  const overlayRef = useRef<HTMLDivElement>(null)
  const coreShadowRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (reducedMotion) return
    let rafId = 0

    const render = () => {
      const f = distortionEngine.smoothedCrumple

      if (overlayRef.current) {
        const valleyAlpha = Math.min(1, f * 1.15)
        overlayRef.current.style.opacity = valleyAlpha.toFixed(3)
      }

      if (coreShadowRef.current) {
        const coreAlpha = Math.max(0, Math.min(0.88, (f - 0.25) / 0.75))
        coreShadowRef.current.style.opacity = coreAlpha.toFixed(3)
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [reducedMotion])

  if (reducedMotion) {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {/* Multi-directional organic paper fold valleys & highlights */}
      <div
        ref={overlayRef}
        className="absolute inset-0 opacity-0"
        style={{
          background: [
            'linear-gradient(128deg, rgba(64,53,42,0.42) 0%, rgba(250,248,243,0.18) 26%, rgba(48,39,31,0.48) 52%, rgba(247,244,238,0.22) 74%, rgba(56,46,36,0.46) 100%)',
            'linear-gradient(218deg, rgba(42,34,26,0.38) 0%, rgba(255,252,247,0.24) 34%, rgba(72,60,48,0.44) 68%, rgba(36,28,22,0.52) 100%)',
            'radial-gradient(ellipse 68% 58% at 32% 38%, rgba(250,248,243,0.22) 0%, rgba(78,65,52,0.38) 65%, rgba(28,22,17,0.62) 100%)',
          ].join(', '),
          mixBlendMode: 'multiply',
        }}
      />

      {/* Deepening crush shadow as paper balls up */}
      <div
        ref={coreShadowRef}
        className="absolute inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(234,227,213,0.12) 0%, rgba(130,115,98,0.42) 48%, rgba(28,22,17,0.82) 100%)',
        }}
      />
    </div>
  )
}
