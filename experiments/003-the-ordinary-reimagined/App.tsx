/**
 * The Ordinary, Reimagined — Experiment 003 (AUREN Table Lamp)
 *
 * Complete Scroll-Driven Cinematic Experience (Revised Stage 4):
 * - Act 00: Intro ("The Ordinary, Reimagined" + Explore)
 * - Act 01: Monologue One — The Familiar Formula (scroll-driven)
 * - Act 02: Ordinary Auren Website reveal & stillness (scroll-driven)
 * - Act 03: Scroll-Driven Distortion & Breaking Point (monotonic, pointer never distorts)
 * - Act 04: Interlude — All 5 ordinary fragments return together ("But what if...?")
 * - Act 05: Monologue Two — Another Possibility (3 visual questions + 4th unanswered question)
 * - Act 06: Extraordinary Auren Website reveal & final Light as Space state
 * - Act 07: Outro & Replay ("Explore Again" -> complete reset)
 *
 * Single pinned visual viewport backed by native browser scroll runways. Zero 3D / WebGL.
 */

import { useEffect, useRef } from 'react'
import { AtmosphereStage } from './components/AtmosphereStage'
import { Intro } from './components/Intro'
import { MonologueOne } from './components/MonologueOne'
import { ConventionalWebsite } from './components/ConventionalWebsite'
import { DistortionLayer } from './components/DistortionLayer'
import { Breaking } from './components/Breaking'
import { Interlude } from './components/Interlude'
import { MonologueTwo } from './components/MonologueTwo'
import { ExtraordinaryWebsite } from './components/ExtraordinaryWebsite'
import { Outro } from './components/Outro'
import { distortionEngine } from './distortionEngine'
import { useExperienceStore } from './experienceStore'
import type { ExperienceState } from './types'

const LIVE_ANNOUNCEMENTS: Partial<Record<ExperienceState, string>> = {
  intro: 'The Ordinary, Reimagined. Activate Explore to begin.',
  monologue1: 'Act One: Every product has its own character. Scroll to continue.',
  'ordinary-reveal': 'Auren — Auren Table Lamp. A little more light for everyday living.',
  interlude: 'The familiar pieces return. Activate But what if to continue.',
  monologue2: 'Act Two: Another possibility. Scroll to continue.',
  'extraordinary-reveal': 'Auren — Auren Table Lamp. Give the moment its own light.',
  outro: 'The product was always the same. What changed was the way we chose to present it.',
}

/**
 * Act 1 Scroll Runway Orchestrator:
 *   0.00 -> 0.50 : Monologue One (Scenes 01–14)
 *   0.50 -> 0.60 : Ordinary Auren Website reveal (Scene 15)
 *   0.60 -> 0.72 : Ordinary Website stillness — calm observation period (Scene 16)
 *   0.72 -> 1.00 : Monotonic scroll-driven distortion -> Breaking Point (Scenes 17–19)
 */
function ActOneStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const setAct1State = useExperienceStore((s) => s.setAct1State)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const monologue1ProgressRef = useRef(0)
  const ordinaryRevealProgressRef = useRef(0)
  const progressBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll))

      monologue1ProgressRef.current = Math.max(0, Math.min(1, p / 0.5))
      ordinaryRevealProgressRef.current = Math.max(0, Math.min(1, (p - 0.5) / 0.1))

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      if (p < 0.5) {
        setAct1State('monologue1')
      } else if (p < 0.6) {
        setAct1State('ordinary-reveal')
      } else if (p < 0.72) {
        setAct1State('ordinary-stillness')
      } else {
        setAct1State('distortion')
        const distortP = Math.max(0, Math.min(1, (p - 0.72) / 0.28))
        distortionEngine.recordScrollProgress(distortP)
      }
    }

    syncFromScroll()
    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [setAct1State])

  const showMonologue1 = currentState === 'monologue1'
  const showOrdinary =
    currentState === 'ordinary-reveal' ||
    currentState === 'ordinary-stillness' ||
    currentState === 'distortion'

  return (
    <>
      {/* Invisible native scroll runway driving Act 1 */}
      <div aria-hidden="true" className="w-full h-[900vh] pointer-events-none" />

      {showMonologue1 && (
        <MonologueOne progressRef={monologue1ProgressRef} reducedMotion={reducedMotion} />
      )}
      {showOrdinary && <ConventionalWebsite revealProgressRef={ordinaryRevealProgressRef} />}
      <DistortionLayer />
      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 right-0 z-40 h-[2px] bg-[#E7B775]/10 pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#E7B775]/55 will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </>
  )
}

/**
 * Act 2 Scroll Runway Orchestrator:
 *   0.00 -> 0.80 : Monologue Two (Questions 01–03 with extraordinary crops + Question 04 alone)
 *   0.80 -> 0.94 : Extraordinary Auren Website reveal (Scene 26)
 *   0.94 -> 1.00 : Final Extraordinary Light as Space Website (Scene 27)
 */
function ActTwoStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const setAct2State = useExperienceStore((s) => s.setAct2State)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const monologue2ProgressRef = useRef(0)
  const extraRevealProgressRef = useRef(currentState === 'final' ? 1 : 0)
  const progressBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll))

      monologue2ProgressRef.current = Math.max(0, Math.min(1, p / 0.8))
      extraRevealProgressRef.current = Math.max(0, Math.min(1, (p - 0.8) / 0.14))

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      if (p < 0.8) {
        setAct2State('monologue2')
      } else if (p < 0.94) {
        setAct2State('extraordinary-reveal')
      } else {
        setAct2State('final')
      }
    }

    syncFromScroll()
    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [setAct2State])

  const showMonologue2 = currentState === 'monologue2'
  const showExtraordinary = currentState === 'extraordinary-reveal' || currentState === 'final'

  return (
    <>
      {/* Invisible native scroll runway driving Act 2 */}
      <div aria-hidden="true" className="w-full h-[560vh] pointer-events-none" />

      {showMonologue2 && (
        <MonologueTwo progressRef={monologue2ProgressRef} reducedMotion={reducedMotion} />
      )}
      {showExtraordinary && <ExtraordinaryWebsite revealProgressRef={extraRevealProgressRef} />}
      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 right-0 z-40 h-[2px] bg-[#E7B775]/10 pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#E7B775]/55 will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </>
  )
}

export default function App() {
  const chapter = useExperienceStore((s) => s.chapter)
  const currentState = useExperienceStore((s) => s.currentState)
  const runId = useExperienceStore((s) => s.runId)
  const revealAlternative = useExperienceStore((s) => s.revealAlternative)
  const setReducedMotion = useExperienceStore((s) => s.setReducedMotion)

  // Ensure every fresh mount starts with zero accumulated spatial disturbance
  useEffect(() => {
    distortionEngine.reset()
  }, [])

  // Step spatial engine at 60fps during ordinary stillness/distortion/breaking (zero React state updates)
  useEffect(() => {
    const active =
      currentState === 'ordinary-stillness' ||
      currentState === 'distortion' ||
      currentState === 'breaking'
    if (!active) return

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

  const showExtraordinary = currentState === 'extraordinary-reveal' || currentState === 'final'
  const liveMessage = LIVE_ANNOUNCEMENTS[currentState] ?? ''

  return (
    <main
      key={runId}
      data-experience-state={currentState}
      data-experience-chapter={chapter}
      className="relative w-full min-h-dvh bg-[#14100D]"
    >
      {/* Keyboard accessibility alternative (hidden unless focused via keyboard) */}
      {!showExtraordinary && chapter !== 'outro' && (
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

      {/* Narrative Chapters */}
      {chapter === 'intro' && <Intro />}
      {chapter === 'act1' && <ActOneStage />}
      {chapter === 'breaking' && (
        <>
          <ConventionalWebsite />
          <DistortionLayer />
          <Breaking />
        </>
      )}
      {chapter === 'interlude' && <Interlude />}
      {chapter === 'act2' && <ActTwoStage />}
      {chapter === 'outro' && <Outro />}
    </main>
  )
}
