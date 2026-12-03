/**
 * AtmosphereStage — Persistent 2D / 2.5D Environment
 *
 * Maintains tonal continuity across the light-to-dark arc:
 * - Warm editorial ivory (#F7F4EE) across Intro, Monologue 01, Ordinary Reveal, Stillness, and Liquid Pour
 * - Deep obsidian-umber (#14100D) across Still Beat, Liquid Drain, Monologue 02, Extraordinary, and Outro
 */

import { useExperienceStore } from '../experienceStore'

export function AtmosphereStage() {
  const currentState = useExperienceStore((s) => s.currentState)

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
