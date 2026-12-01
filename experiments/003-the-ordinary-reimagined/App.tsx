/**
 * The Ordinary, Reimagined — Experiment 003 (AUREN Table Lamp)
 *
 * One continuous single-viewport 2D/2.5D experience in a consistent dark atmosphere:
 * Persistent 2D/2.5D AtmosphereStage + Choreographed DOM/GSAP/Canvas narrative layers.
 * Zero 3D / WebGL.
 */

import { useEffect } from 'react'
import { AtmosphereStage } from './components/AtmosphereStage'
import { Prologue } from './components/Prologue'
import { Reset } from './components/Reset'
import { Question } from './components/Question'
import { ConventionalWebsite } from './components/ConventionalWebsite'
import { DistortionLayer } from './components/DistortionLayer'
import { Breaking } from './components/Breaking'
import { ExtraordinaryWebsite } from './components/ExtraordinaryWebsite'
import { distortionEngine } from './distortionEngine'
import { useExperienceStore } from './experienceStore'
import type { ExperienceState } from './types'

const LIVE_ANNOUNCEMENTS: Partial<Record<ExperienceState, string>> = {
  question: 'What if there was another way?',
  conventional: 'Auren — Auren Table Lamp. A little more light for everyday living.',
  revelation: 'Auren — Auren Table Lamp. Give the moment its own light.',
}

export default function App() {
  const currentState = useExperienceStore((s) => s.currentState)
  const revealAlternative = useExperienceStore((s) => s.revealAlternative)
  const setReducedMotion = useExperienceStore((s) => s.setReducedMotion)

  // Ensure every fresh mount starts with zero accumulated spatial disturbance
  useEffect(() => {
    distortionEngine.reset()
  }, [])

  // Step spatial engine at 60fps during distortion/breaking (zero React state updates)
  useEffect(() => {
    if (currentState !== 'distortion' && currentState !== 'breaking') return
    let last = performance.now()
    let rafId = 0

    const loop = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      distortionEngine.tick(dt)
      rafId = window.requestAnimationFrame(loop)
    }

    rafId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(rafId)
  }, [currentState])

  // Subscribe dynamically to prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [setReducedMotion])

  const showConventional =
    currentState === 'conventional' ||
    currentState === 'stillness' ||
    currentState === 'distortion' ||
    currentState === 'breaking'

  const showExtraordinary = currentState === 'revelation' || currentState === 'final'

  const liveMessage = LIVE_ANNOUNCEMENTS[currentState] ?? ''

  return (
    <main
      data-experience-state={currentState}
      className={`relative w-screen h-dvh overflow-hidden bg-[#14100D] ${
        currentState === 'distortion' ? 'touch-none' : ''
      }`}
    >
      {/* Keyboard accessibility alternative (hidden unless focused via keyboard) */}
      {!showExtraordinary && (
        <button
          type="button"
          onClick={revealAlternative}
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-5 focus:py-3 focus:rounded-full focus:bg-[#F2E5D2] focus:text-[#29231F] focus:text-sm focus:font-medium focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#E7B775]"
        >
          Reveal the alternative Auren presentation.
        </button>
      )}

      {/* Polite screen-reader announcements for state progression */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>

      {/* Persistent 2D/2.5D Dark Atmosphere Stage */}
      <AtmosphereStage />

      {/* Narrative Acts */}
      {currentState === 'prologue' && <Prologue />}
      {currentState === 'reset' && <Reset />}
      {currentState === 'question' && <Question />}
      {showConventional && <ConventionalWebsite />}
      <DistortionLayer />
      {currentState === 'breaking' && <Breaking />}
      {showExtraordinary && <ExtraordinaryWebsite />}
    </main>
  )
}
