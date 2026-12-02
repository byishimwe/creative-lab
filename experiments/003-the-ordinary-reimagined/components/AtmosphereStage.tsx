/**
 * AtmosphereStage — Persistent 2D / 2.5D Environment
 *
 * Maintains tonal continuity across the light-to-dark arc:
 * - Warm editorial ivory (#F7F4EE) across Intro, Monologue 01, Ordinary Reveal, Stillness, and Distortion
 * - Deep obsidian-umber (#14100D) across Breaking, Interlude, Monologue 02, Extraordinary, and Outro
 */

import { useExperienceStore } from '../experienceStore'

export function AtmosphereStage() {
  const currentState = useExperienceStore((s) => s.currentState)

  const isLightWorld =
    currentState === 'intro' ||
    currentState === 'monologue1' ||
    currentState === 'ordinary-reveal' ||
    currentState === 'ordinary-stillness' ||
    currentState === 'distortion'

  const isBreaking = currentState === 'breaking'
  const isExtraordinary =
    currentState === 'extraordinary-reveal' || currentState === 'final'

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

      {/* Warm-ivory editorial canvas (Intro -> Monologue 01 -> Ordinary -> Distortion) */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isLightWorld ? 1 : isBreaking ? 0.2 : 0,
          backgroundColor: '#F7F4EE',
        }}
      />

      {/* Extraordinary "Light as Space" deep espresso architectural base */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isExtraordinary ? 1 : isBreaking ? 0.45 : 0,
          background:
            'radial-gradient(ellipse 90% 95% at 72% 54%, #2B1E15 0%, #1A130E 48%, #110D0A 100%)',
        }}
      />
    </div>
  )
}
