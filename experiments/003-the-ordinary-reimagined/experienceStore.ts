/**
 * Central Experience State Machine (Zustand)
 *
 * Coordinates the unified continuous scroll runway:
 * intro -> [Scroll Runway (2200vh): monologue1 -> ordinary-reveal -> ordinary-stillness
 *           -> distortion -> breaking -> interlude -> monologue2 -> extraordinary-reveal -> final]
 *       -> outro -> (Explore Again -> full reset to intro)
 */

import { create } from 'zustand'
import { distortionEngine } from './distortionEngine'
import type { ExperienceConfig, ExperienceState } from './types'

const DEFAULT_CONFIG: ExperienceConfig = {
  breakingDuration: 1500,
}

export type ExperienceChapter = 'intro' | 'experience' | 'outro'

export type RunwayState = Exclude<ExperienceState, 'intro' | 'outro'>

interface ExperienceStore {
  /** Active top-level chapter (Intro -> Unified Scroll Runway -> Outro) */
  chapter: ExperienceChapter
  /** Granular narrative state for AtmosphereStage, announcements, and QA */
  currentState: ExperienceState
  /** Incremented on Explore Again so components remount cleanly */
  runId: number
  config: ExperienceConfig
  reducedMotion: boolean

  /** Intro "Explore" button -> starts unified scroll runway */
  startExperience: () => void
  /** Called by ExperienceStage scroll orchestrator as scroll progress updates */
  setExperienceState: (state: RunwayState) => void
  /** Extraordinary CTAs ("Shop the Lamp" / "Learn More") or end-of-runway scroll -> enters Outro */
  enterOutro: () => void
  /** Outro "Explore Again" button -> complete reset back to Intro */
  resetExperience: () => void
  /** Keyboard accessibility shortcut to jump directly to the extraordinary presentation */
  revealAlternative: () => void
  setReducedMotion: (value: boolean) => void
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const useExperienceStore = create<ExperienceStore>((set, get) => ({
  chapter: 'intro',
  currentState: 'intro',
  runId: 0,
  config: DEFAULT_CONFIG,
  reducedMotion: detectReducedMotion(),

  startExperience: () => {
    distortionEngine.reset()
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    set({ chapter: 'experience', currentState: 'monologue1' })
  },

  setExperienceState: (state) => {
    const { chapter, currentState } = get()
    if (chapter !== 'experience') return

    distortionEngine.setEnabled(state === 'distortion')

    if (currentState !== state) {
      set({ currentState: state })
    }
  },

  enterOutro: () => {
    const { chapter } = get()
    if (chapter === 'outro') return
    distortionEngine.setEnabled(false)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    set({ chapter: 'outro', currentState: 'outro' })
  },

  resetExperience: () => {
    distortionEngine.reset()
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    set((s) => ({
      chapter: 'intro',
      currentState: 'intro',
      runId: s.runId + 1,
    }))
  },

  revealAlternative: () => {
    const { chapter, currentState } = get()
    if (chapter === 'experience' && currentState === 'final') return
    distortionEngine.setEnabled(false)
    distortionEngine.forceMax()
    set({ chapter: 'experience', currentState: 'final' })
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        window.scrollTo({
          top: Math.round(maxScroll * 0.97),
          behavior: 'instant' as ScrollBehavior,
        })
      })
    }
  },

  setReducedMotion: (value) => set({ reducedMotion: value }),
}))
