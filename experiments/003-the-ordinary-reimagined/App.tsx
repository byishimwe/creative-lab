/**
 * The Ordinary, Reimagined — Experiment 003 (AUREN Table Lamp)
 *
 * Unified Continuous Scroll Runway (2500vh):
 * - Intro ("The Ordinary, Reimagined" + Explore)
 * - ExperienceStage (2500vh):
 *     0.00 -> 0.34  : Monologue One (light gallery paper, tonal fade 0.325 -> 0.35)
 *     0.33 -> 0.41  : Ordinary Website Reveal (5-step fragment assembly)
 *     0.41 -> 0.50  : Ordinary Website Stillness (progress bar hidden)
 *     0.50 -> 0.70  : Dark Umber Liquid Flood ("But what if...?" -> drains into Monologue Two)
 *     0.66 -> 0.89  : Monologue Two (Q1 -> Q2 -> Q3 -> Q4 darkness)
 *     0.87 -> 0.95  : Extraordinary Website Reveal
 *     0.95 -> 1.00  : Final Extraordinary Website (p >= 0.995 or CTA -> Outro)
 * - Outro ("Explore Again" -> complete reset back to Intro)
 */

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { AtmosphereStage } from './components/AtmosphereStage'
import { Intro } from './components/Intro'
import { MonologueOne } from './components/MonologueOne'
import { ConventionalWebsite } from './components/ConventionalWebsite'
import { LiquidFloodTransition } from './components/LiquidFloodTransition'
import { MonologueTwo } from './components/MonologueTwo'
import { ExtraordinaryWebsite } from './components/ExtraordinaryWebsite'
import { Outro } from './components/Outro'
import { useExperienceStore } from './experienceStore'
import { preloadExperimentAssets } from './preloadAssets'
import type { ExperienceState } from './types'

const LIVE_ANNOUNCEMENTS: Partial<Record<ExperienceState, string>> = {
  intro: 'The Ordinary, Reimagined. Activate Explore to begin.',
  monologue1: 'Act One: Every product has its own character. Scroll to continue.',
  'ordinary-reveal': 'Auren — Auren Table Lamp. A little more light for everyday living.',
  monologue2: 'Act Two: Another possibility. Scroll to continue.',
  'extraordinary-reveal': 'Auren — Auren Table Lamp. Give the moment its own light.',
  outro:
    'The product was always the same. What changed was letting its own character shape the way it was presented.',
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

/**
 * Unified 2500vh Scroll Runway (p: 0.00 -> 1.00)
 */
function ExperienceStage() {
  const currentState = useExperienceStore((s) => s.currentState)
  const setExperienceState = useExperienceStore((s) => s.setExperienceState)
  const enterOutro = useExperienceStore((s) => s.enterOutro)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const monologue1ProgressRef = useRef(0)
  const ordinaryRevealProgressRef = useRef(0)
  const monologue2ProgressRef = useRef(0)
  const extraRevealProgressRef = useRef(currentState === 'final' ? 1 : 0)
  const scrollProgressRef = useRef(0)
  const outroTriggeredRef = useRef(false)
  const outroTimerRef = useRef<number | null>(null)
  const stageLayersRef = useRef<HTMLDivElement>(null)
  const pourTweenRef = useRef<gsap.core.Tween | null>(null)
  const cancelPourListenersRef = useRef<(() => void) | null>(null)

  const [showMonologue1, setShowMonologue1] = useState(currentState !== 'final')
  const [showOrdinary, setShowOrdinary] = useState(false)
  const [disableOrdinaryPointer, setDisableOrdinaryPointer] = useState(false)
  const [showLiquidFlood, setShowLiquidFlood] = useState(false)
  const [showMonologue2, setShowMonologue2] = useState(false)
  const [showExtraordinary, setShowExtraordinary] = useState(currentState === 'final')

  useEffect(() => {
    const syncFromScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = clamp01(window.scrollY / maxScroll)
      scrollProgressRef.current = p

      monologue1ProgressRef.current = clamp01(p / 0.35)
      ordinaryRevealProgressRef.current = clamp01((p - 0.33) / 0.08)
      monologue2ProgressRef.current = clamp01((p - 0.612) / 0.223)
      extraRevealProgressRef.current = clamp01((p - 0.83) / 0.075)

      const nextShowM1 = p < 0.355
      const nextShowOrd = p >= 0.33 && p < 0.615
      const nextDisableOrdPtr = p > 0.51
      const nextShowLiquid = p >= 0.495 && p < 0.64
      const nextShowM2 = p >= 0.612 && p < 0.832
      const nextShowExtra = p >= 0.83

      setShowMonologue1((prev) => (prev === nextShowM1 ? prev : nextShowM1))
      setShowOrdinary((prev) => (prev === nextShowOrd ? prev : nextShowOrd))
      setDisableOrdinaryPointer((prev) => (prev === nextDisableOrdPtr ? prev : nextDisableOrdPtr))
      setShowLiquidFlood((prev) => (prev === nextShowLiquid ? prev : nextShowLiquid))
      setShowMonologue2((prev) => (prev === nextShowM2 ? prev : nextShowM2))
      setShowExtraordinary((prev) => (prev === nextShowExtra ? prev : nextShowExtra))

      if (p < 0.33) {
        setExperienceState('monologue1')
      } else if (p < 0.41) {
        setExperienceState('ordinary-reveal')
      } else if (p < 0.50) {
        setExperienceState('ordinary-stillness')
      } else if (p < 0.612) {
        setExperienceState('distortion')
      } else if (p < 0.83) {
        setExperienceState('monologue2')
      } else if (p < 0.905) {
        setExperienceState('extraordinary-reveal')
      } else {
        setExperienceState('final')
      }

      if (p >= 0.997 && !outroTriggeredRef.current && outroTimerRef.current === null) {
        outroTimerRef.current = window.setTimeout(() => {
          outroTimerRef.current = null
          outroTriggeredRef.current = true
          if (stageLayersRef.current) {
            gsap.to(stageLayersRef.current, {
              opacity: 0,
              duration: reducedMotion ? 0.18 : 0.38,
              ease: 'power2.inOut',
              onComplete: () => enterOutro(),
            })
          } else {
            enterOutro()
          }
        }, 450)
      } else if (p < 0.995 && outroTimerRef.current !== null) {
        window.clearTimeout(outroTimerRef.current)
        outroTimerRef.current = null
      }
    }

    syncFromScroll()
    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })

    return () => {
      pourTweenRef.current?.kill()
      cancelPourListenersRef.current?.()
      if (outroTimerRef.current !== null) {
        window.clearTimeout(outroTimerRef.current)
        outroTimerRef.current = null
      }
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [setExperienceState, enterOutro])

  const triggerPour = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    if (window.scrollY / maxScroll >= 0.51) return
    const targetY = Math.round(maxScroll * 0.635)

    if (reducedMotion) {
      window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior })
      return
    }

    pourTweenRef.current?.kill()
    cancelPourListenersRef.current?.()

    const proxy = { y: window.scrollY }
    const cancel = () => {
      pourTweenRef.current?.kill()
      pourTweenRef.current = null
      cancelPourListenersRef.current?.()
    }

    const onWheel = () => cancel()
    const onTouchStart = () => cancel()
    const onKeyDown = () => cancel()

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('keydown', onKeyDown, { passive: true })

    cancelPourListenersRef.current = () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('keydown', onKeyDown)
      cancelPourListenersRef.current = null
    }

    pourTweenRef.current = gsap.to(proxy, {
      y: targetY,
      duration: 1.85,
      ease: 'power2.inOut',
      onUpdate: () => window.scrollTo(0, proxy.y),
      onComplete: () => {
        pourTweenRef.current = null
        cancelPourListenersRef.current?.()
      },
    })
  }

  return (
    <>
      <div aria-hidden="true" className="w-full h-[2500vh] pointer-events-none" />

      <div ref={stageLayersRef}>
        {showMonologue1 && (
        <div aria-hidden={currentState !== 'monologue1'} className="contents">
          <MonologueOne progressRef={monologue1ProgressRef} reducedMotion={reducedMotion} />
        </div>
      )}
      {showOrdinary && (
        <div
          inert={disableOrdinaryPointer ? true : undefined}
          aria-hidden={disableOrdinaryPointer}
          className={`fixed inset-0 z-10 pointer-events-none ${
            disableOrdinaryPointer ? '[&_*]:!pointer-events-none' : ''
          }`}
        >
          <ConventionalWebsite
            revealProgressRef={ordinaryRevealProgressRef}
            onTriggerPour={triggerPour}
          />
        </div>
      )}
      {showMonologue2 && (
        <div aria-hidden={currentState !== 'monologue2'} className="contents">
          <MonologueTwo progressRef={monologue2ProgressRef} reducedMotion={reducedMotion} />
        </div>
      )}
      {showLiquidFlood && (
        <LiquidFloodTransition
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
        />
      )}
      {showExtraordinary && <ExtraordinaryWebsite revealProgressRef={extraRevealProgressRef} />}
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
    if (typeof window === 'undefined') return
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => preloadExperimentAssets(), { timeout: 600 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = globalThis.setTimeout(() => preloadExperimentAssets(), 150)
    return () => globalThis.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [setReducedMotion])

  useEffect(() => {
    if (chapter === 'intro' || chapter === 'outro') {
      const active = document.activeElement
      if (active instanceof HTMLElement && active !== document.body) {
        active.blur()
      }
    }
  }, [chapter])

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

      {/* Persistent 2D Atmosphere Stage */}
      <AtmosphereStage />

      {/* Narrative Chapters */}
      {chapter === 'intro' && <Intro />}
      {chapter === 'experience' && <ExperienceStage />}
      {chapter === 'outro' && <Outro />}
    </main>
  )
}
