/**
 * The Ordinary, Reimagined — Experiment 003 (AUREN Table Lamp)
 *
 * Option A: Unified Continuous Scroll Runway (2200vh):
 * - Intro ("The Ordinary, Reimagined" + Explore)
 * - ExperienceStage (2200vh):
 *     0.00 -> 0.34 : Monologue One (monochrome, tonal fade 0.325 -> 0.35)
 *     0.33 -> 0.41 : Ordinary Website Reveal (5-step fragment assembly)
 *     0.41 -> 0.50 : Ordinary Website Stillness (progress bar hidden)
 *     0.50 -> 0.63 : Scroll-Driven Distortion (monotonic)
 *     0.63 -> 0.67 : Breaking Point (scroll-driven)
 *     0.67 -> 0.74 : Interlude (all 5 fragments + "But what if...?" beat, no click gate)
 *     0.74 -> 0.90 : Monologue Two (Q1 -> Q2 -> Q3 -> Q4 darkness 0.86 -> 0.90)
 *     0.90 -> 0.96 : Extraordinary Website Reveal (Z-overlap 0.89 -> 0.91)
 *     0.96 -> 1.00 : Final Extraordinary Website (p >= 0.995 or CTA -> Outro)
 * - Outro ("Explore Again" -> complete reset back to Intro)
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
import { PaperCrumple3D } from './components/PaperCrumple3D'
import { distortionEngine, getPaperSheetTransform } from './distortionEngine'
import { useExperienceStore } from './experienceStore'
import type { ExperienceState } from './types'

const LIVE_ANNOUNCEMENTS: Partial<Record<ExperienceState, string>> = {
  intro: 'The Ordinary, Reimagined. Activate Explore to begin.',
  monologue1: 'Act One: Every product has its own character. Scroll to continue.',
  'ordinary-reveal': 'Auren — Auren Table Lamp. A little more light for everyday living.',
  interlude: 'The familiar pieces return. But what if... Scroll to continue.',
  monologue2: 'Act Two: Another possibility. Scroll to continue.',
  'extraordinary-reveal': 'Auren — Auren Table Lamp. Give the moment its own light.',
  outro: 'The product was always the same. What changed was the way we chose to present it.',
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

/**
 * Unified 2200vh Scroll Runway (p: 0.00 -> 1.00)
 */
function ExperienceStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const setExperienceState = useExperienceStore((s) => s.setExperienceState)
  const enterOutro = useExperienceStore((s) => s.enterOutro)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const monologue1ProgressRef = useRef(0)
  const ordinaryRevealProgressRef = useRef(0)
  const breakingProgressRef = useRef(0)
  const interludeProgressRef = useRef(0)
  const monologue2ProgressRef = useRef(0)
  const extraRevealProgressRef = useRef(currentState === 'final' ? 1 : 0)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const paperSheetRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef(0)

  const outroTriggeredRef = useRef(false)

  const [showMonologue1, setShowMonologue1] = useState(currentState !== 'final')
  const [showOrdinary, setShowOrdinary] = useState(false)
  const [showPaper3D, setShowPaper3D] = useState(false)
  const [showBreaking, setShowBreaking] = useState(false)
  const [showInterlude, setShowInterlude] = useState(false)
  const [interludeMeasureOnly, setInterludeMeasureOnly] = useState(false)
  const [showMonologue2, setShowMonologue2] = useState(false)
  const [showExtraordinary, setShowExtraordinary] = useState(currentState === 'final')

  useEffect(() => {
    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = clamp01(window.scrollY / maxScroll)
      scrollProgressRef.current = p

      monologue1ProgressRef.current = clamp01(p / 0.35)
      ordinaryRevealProgressRef.current = clamp01((p - 0.33) / 0.08)
      breakingProgressRef.current = clamp01((p - 0.62) / 0.03)
      interludeProgressRef.current = clamp01((p - 0.65) / 0.09)
      monologue2ProgressRef.current = clamp01((p - 0.74) / 0.16)
      extraRevealProgressRef.current = clamp01((p - 0.89) / 0.07)

      distortionEngine.setCrumpleProgress(clamp01((p - 0.5) / 0.15))
      distortionEngine.setUnfoldProgress(clamp01((p - 0.65) / 0.09))

      const nextShowM1 = p < 0.355
      const nextShowOrd = p >= 0.33 && (reducedMotion ? p < 0.652 : p < 0.502)
      const nextShowPaper3D = !reducedMotion && p >= 0.495 && p < 0.745
      const nextShowBreak = p >= 0.62 && p < 0.655
      const nextShowInterlude = reducedMotion
        ? p >= 0.648 && p < 0.75
        : p >= 0.49 && p < 0.755
      const nextMeasureOnly = !reducedMotion && p < 0.735
      const nextShowM2 = p >= 0.735 && p < 0.915
      const nextShowExtra = p >= 0.89

      setShowMonologue1((prev) => (prev === nextShowM1 ? prev : nextShowM1))
      setShowOrdinary((prev) => (prev === nextShowOrd ? prev : nextShowOrd))
      setShowPaper3D((prev) => (prev === nextShowPaper3D ? prev : nextShowPaper3D))
      setShowBreaking((prev) => (prev === nextShowBreak ? prev : nextShowBreak))
      setShowInterlude((prev) => (prev === nextShowInterlude ? prev : nextShowInterlude))
      setInterludeMeasureOnly((prev) => (prev === nextMeasureOnly ? prev : nextMeasureOnly))
      setShowMonologue2((prev) => (prev === nextShowM2 ? prev : nextShowM2))
      setShowExtraordinary((prev) => (prev === nextShowExtra ? prev : nextShowExtra))

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      }

      if (p < 0.33) {
        setExperienceState('monologue1')
      } else if (p < 0.41) {
        setExperienceState('ordinary-reveal')
      } else if (p < 0.50) {
        setExperienceState('ordinary-stillness')
      } else if (p < 0.62) {
        setExperienceState('distortion')
      } else if (p < 0.65) {
        setExperienceState('breaking')
      } else if (p < 0.74) {
        setExperienceState('interlude')
      } else if (p < 0.90) {
        setExperienceState('monologue2')
      } else if (p < 0.96) {
        setExperienceState('extraordinary-reveal')
      } else {
        setExperienceState('final')
      }

      if (p >= 0.995 && !outroTriggeredRef.current) {
        outroTriggeredRef.current = true
        enterOutro()
      }
    }

    syncFromScroll()
    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [setExperienceState, enterOutro])

  // Drive 2.5D paper sheet crumple transform at 60fps
  useEffect(() => {
    if (!showOrdinary) return
    let rafId = 0

    const updateSheet = () => {
      const el = paperSheetRef.current
      if (el) {
        const f = distortionEngine.smoothedCrumple
        if (reducedMotion) {
          el.style.opacity = `${(1 - f * 0.85).toFixed(3)}`
          el.style.transform = ''
          el.style.clipPath = ''
        } else if (f > 0.003) {
          const sheet = getPaperSheetTransform(f, distortionEngine.scrollImpulse)
          el.style.opacity = '1'
          el.style.transform = `perspective(1200px) scale(${sheet.scale.toFixed(4)}) rotateX(${sheet.rotateX.toFixed(2)}deg) rotateY(${sheet.rotateY.toFixed(2)}deg) rotateZ(${sheet.rotateZ.toFixed(2)}deg)`
          el.style.clipPath = sheet.clipPath
          el.style.filter = `drop-shadow(0 ${Math.round(12 + f * 28)}px ${Math.round(24 + f * 48)}px rgba(0,0,0,${(0.18 + f * 0.65).toFixed(2)}))`
        } else {
          el.style.opacity = '1'
          el.style.transform = ''
          el.style.clipPath = ''
          el.style.filter = ''
        }
      }
      rafId = window.requestAnimationFrame(updateSheet)
    }

    rafId = window.requestAnimationFrame(updateSheet)
    return () => window.cancelAnimationFrame(rafId)
  }, [showOrdinary, reducedMotion])

  const hideChrome = currentState === 'ordinary-stillness' || currentState === 'final'

  return (
    <>
      <div aria-hidden="true" className="w-full h-[2500vh] pointer-events-none" />

      {showMonologue1 && (
        <MonologueOne progressRef={monologue1ProgressRef} reducedMotion={reducedMotion} />
      )}
      {showOrdinary && (
        <div
          ref={paperSheetRef}
          className="fixed inset-0 z-10 pointer-events-none will-change-transform"
        >
          <ConventionalWebsite revealProgressRef={ordinaryRevealProgressRef} />
          <DistortionLayer />
        </div>
      )}
      {showPaper3D && <PaperCrumple3D scrollProgressRef={scrollProgressRef} />}
      {showBreaking && <Breaking progressRef={breakingProgressRef} />}
      {showInterlude && (
        <Interlude progressRef={interludeProgressRef} hiddenForMeasure={interludeMeasureOnly} />
      )}
      {showMonologue2 && (
        <MonologueTwo progressRef={monologue2ProgressRef} reducedMotion={reducedMotion} />
      )}
      {showExtraordinary && <ExtraordinaryWebsite revealProgressRef={extraRevealProgressRef} />}

      {/* Subtle scroll progress hairline (hidden during ordinary-stillness and final) */}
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

  useEffect(() => {
    distortionEngine.reset()
  }, [runId])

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

      {/* Polite screen-reader announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>

      {/* Persistent 2D/2.5D Dark Atmosphere Stage */}
      <AtmosphereStage />

      {/* Narrative Chapters */}
      {chapter === 'intro' && <Intro />}
      {chapter === 'experience' && <ExperienceStage />}
      {chapter === 'outro' && <Outro />}
    </main>
  )
}
