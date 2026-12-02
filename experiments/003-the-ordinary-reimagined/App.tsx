/**
 * The Ordinary, Reimagined — Experiment 003 (AUREN Table Lamp)
 *
 * Director's Cut — Stage 5 Scroll-Driven Cinematic Experience:
 * - Act 00: Intro ("The Ordinary, Reimagined" + Explore)
 * - Act 01 (1400vh): Monologue One (0.00->0.52) -> Ordinary Reveal (0.52->0.62)
 *           -> Ordinary Stillness (0.62->0.74) -> Monotonic Scroll Distortion (0.74->1.00)
 *           with Z-overlapping handoff and reverse-scroll clamping once distortion begins
 * - Act 03: Breaking Point -> motivated structural release into Interlude
 * - Act 04: Interlude — All 5 authentic ordinary fragments ("But what if...?")
 * - Act 05–06 (750vh): Monologue Two (0.00->0.78) -> Extraordinary Reveal (0.78->0.93)
 *           -> Final Light as Space Website (0.93->1.00) with Z-overlapping bloom
 * - Act 07: Outro & Replay ("Explore Again" -> complete reset)
 */

import { useEffect, useRef, useState } from 'react'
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
import { CHAPTER_LABELS } from './motionTokens'
import { soundEngine } from './soundEngine'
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
 * Act 1 Scroll Runway (1400vh):
 *   0.00 -> 0.52 : Monologue One (~728vh)
 *   0.52 -> 0.62 : Ordinary Auren Website reveal (~140vh, overlaps MonologueOne from 0.50)
 *   0.62 -> 0.74 : Ordinary Website stillness (~168vh)
 *   0.74 -> 1.00 : Monotonic scroll-driven distortion -> Breaking Point (~364vh)
 */
function ActOneStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const setAct1State = useExperienceStore((s) => s.setAct1State)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const monologue1ProgressRef = useRef(0)
  const ordinaryRevealProgressRef = useRef(0)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const [showMonologue1, setShowMonologue1] = useState(true)
  const [showOrdinary, setShowOrdinary] = useState(false)

  useEffect(() => {
    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      let p = Math.max(0, Math.min(1, window.scrollY / maxScroll))

      // Once distortion begins, prevent reverse scrolling from rewinding past ordinary-stillness
      // so accumulated damage remains inspectable without contradictory frozen states.
      if (distortionEngine.globalInstability > 0 && p < 0.62) {
        p = 0.62
        window.scrollTo({ top: Math.round(maxScroll * 0.62), behavior: 'instant' as ScrollBehavior })
      }

      monologue1ProgressRef.current = Math.max(0, Math.min(1, p / 0.52))
      ordinaryRevealProgressRef.current = Math.max(0, Math.min(1, (p - 0.51) / 0.11))

      const nextShowM1 = p < 0.545 && distortionEngine.globalInstability === 0
      const nextShowOrd = p >= 0.51 || distortionEngine.globalInstability > 0
      setShowMonologue1((prev) => (prev === nextShowM1 ? prev : nextShowM1))
      setShowOrdinary((prev) => (prev === nextShowOrd ? prev : nextShowOrd))

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      if (p < 0.52) {
        setAct1State('monologue1')
      } else if (p < 0.62) {
        setAct1State('ordinary-reveal')
      } else if (p < 0.74) {
        setAct1State('ordinary-stillness')
      } else {
        setAct1State('distortion')
        const distortP = Math.max(0, Math.min(1, (p - 0.74) / 0.26))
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

  const hideChrome = currentState === 'ordinary-stillness'

  return (
    <>
      <div aria-hidden="true" className="w-full h-[1400vh] pointer-events-none" />

      {showMonologue1 && (
        <MonologueOne progressRef={monologue1ProgressRef} reducedMotion={reducedMotion} />
      )}
      {showOrdinary && <ConventionalWebsite revealProgressRef={ordinaryRevealProgressRef} />}
      <DistortionLayer />

      {/* Subtle scroll progress hairline (hidden during ordinary-stillness) */}
      <div
        aria-hidden="true"
        className={`fixed bottom-0 left-0 right-0 z-40 h-[2px] bg-[#E7B775]/10 pointer-events-none transition-opacity duration-500 ${
          hideChrome ? 'opacity-0' : 'opacity-100'
        }`}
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
 * Act 2 Scroll Runway (750vh):
 *   0.00 -> 0.78 : Monologue Two (~585vh; Q4 alone occupies 0.58 -> 0.78)
 *   0.78 -> 0.93 : Extraordinary Auren Website reveal (~112.5vh, overlaps Q4 from 0.76)
 *   0.93 -> 1.00 : Final Extraordinary Light as Space Website (~52.5vh)
 */
function ActTwoStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const setAct2State = useExperienceStore((s) => s.setAct2State)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const monologue2ProgressRef = useRef(0)
  const extraRevealProgressRef = useRef(currentState === 'final' ? 1 : 0)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const [showMonologue2, setShowMonologue2] = useState(currentState !== 'final')
  const [showExtraordinary, setShowExtraordinary] = useState(currentState === 'final')
  const bloomPlayedRef = useRef(false)

  useEffect(() => {
    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll))

      monologue2ProgressRef.current = Math.max(0, Math.min(1, p / 0.78))
      extraRevealProgressRef.current = Math.max(0, Math.min(1, (p - 0.77) / 0.16))

      const isFinal = useExperienceStore.getState().currentState === 'final'
      const nextShowM2 = p < 0.81 && !isFinal
      const nextShowExtra = p >= 0.77 || isFinal
      setShowMonologue2((prev) => (prev === nextShowM2 ? prev : nextShowM2))
      setShowExtraordinary((prev) => (prev === nextShowExtra ? prev : nextShowExtra))

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      if (p < 0.78) {
        setAct2State('monologue2')
      } else if (p < 0.93) {
        if (!bloomPlayedRef.current) {
          bloomPlayedRef.current = true
          soundEngine.playExtraordinaryBloom()
        }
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

  const hideChrome = currentState === 'final'

  return (
    <>
      <div aria-hidden="true" className="w-full h-[750vh] pointer-events-none" />

      {showMonologue2 && (
        <MonologueTwo progressRef={monologue2ProgressRef} reducedMotion={reducedMotion} />
      )}
      {showExtraordinary && <ExtraordinaryWebsite revealProgressRef={extraRevealProgressRef} />}

      {/* Subtle scroll progress hairline (hidden in final Extraordinary website) */}
      <div
        aria-hidden="true"
        className={`fixed bottom-0 left-0 right-0 z-40 h-[2px] bg-[#E7B775]/10 pointer-events-none transition-opacity duration-500 ${
          hideChrome ? 'opacity-0' : 'opacity-100'
        }`}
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
  const [soundEnabled, setSoundEnabled] = useState(soundEngine.isEnabled())

  useEffect(() => {
    distortionEngine.reset()
    soundEngine.reset()
  }, [runId])

  useEffect(() => {
    return soundEngine.subscribe(setSoundEnabled)
  }, [])

  useEffect(() => {
    soundEngine.updateState(currentState, distortionEngine.smoothedInstability, false)
  }, [currentState])

  // Suspend audio cleanly when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        soundEngine.suspend()
      } else {
        soundEngine.resumeIfEnabled()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // Step spatial engine at 60fps during ordinary stillness/distortion/breaking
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

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [setReducedMotion])

  const showExtraordinary = currentState === 'extraordinary-reveal' || currentState === 'final'
  const liveMessage = LIVE_ANNOUNCEMENTS[currentState] ?? ''
  const isLightSurface =
    currentState === 'ordinary-reveal' ||
    currentState === 'ordinary-stillness' ||
    currentState === 'distortion'

  return (
    <main
      key={runId}
      data-experience-state={currentState}
      data-experience-chapter={chapter}
      className="relative w-full min-h-dvh bg-[#14100D]"
    >
      {/* Keyboard accessibility alternative */}
      {!showExtraordinary && chapter !== 'outro' && (
        <button
          type="button"
          onClick={revealAlternative}
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-5 focus:py-3 focus:rounded-full focus:bg-[#F2E5D2] focus:text-[#29231F] focus:text-sm focus:font-medium focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#E7B775]"
        >
          Reveal the alternative Auren presentation.
        </button>
      )}

      {/* Discreet diegetic chapter hairline + index (monologue1 & monologue2 only) */}
      {(currentState === 'monologue1' || currentState === 'monologue2') && (
        <div
          aria-hidden="true"
          className="fixed top-6 left-6 sm:left-10 z-30 pointer-events-none inline-flex items-center gap-2.5 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/65"
        >
          <span className="h-[1px] w-5 bg-[#E7B775]/55" />
          <span>{CHAPTER_LABELS[currentState]}</span>
        </div>
      )}

      {/* Discreet opt-in Web Audio soundscape toggle */}
      <button
        type="button"
        onClick={() => soundEngine.toggle()}
        aria-pressed={soundEnabled}
        className={`fixed bottom-4 right-5 z-40 px-3 py-1.5 rounded-full text-[11px] font-medium tracking-[0.08em] uppercase border transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7B775] ${
          currentState === 'ordinary-stillness' || currentState === 'final'
            ? 'opacity-35 hover:opacity-100'
            : 'opacity-100'
        } ${
          isLightSurface
            ? 'border-[#221E1A]/18 bg-[#F7F4EE]/80 text-[#4C453D] hover:text-[#1F1B17]'
            : 'border-[#F2E5D2]/15 bg-[#14100D]/70 text-[#F2E5D2]/55 hover:text-[#E7B775]'
        }`}
      >
        Sound: {soundEnabled ? 'On' : 'Off'}
      </button>

      {/* Polite screen-reader announcements */}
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
