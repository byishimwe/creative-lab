/**
 * Central Experience State Machine (Zustand)
 *
 * Coordinates the revised Stage 4 scroll-driven narrative journey:
 * intro -> [Scroll Phase 1: monologue1 -> ordinary-reveal -> ordinary-stillness -> distortion]
 *       -> breaking -> interlude
 *       -> [Scroll Phase 2: monologue2 -> extraordinary-reveal -> final]
 *       -> outro -> (Explore Again -> full reset to intro)
 */

import { create } from 'zustand'
import { distortionEngine } from './distortionEngine'
import type { ExperienceConfig, ExperienceState } from './types'

const DEFAULT_CONFIG: ExperienceConfig = {
  breakingDuration: 1500,
}

export type ExperienceChapter = 'intro' | 'act1' | 'breaking' | 'interlude' | 'act2' | 'outro'

interface ExperienceStore {
  /** Active top-level chapter (controls scroll runway & explicit button gates) */
  chapter: ExperienceChapter
  /** Granular narrative state for AtmosphereStage, announcements, and QA */
  currentState: ExperienceState
  /** Incremented on Explore Again so components remount cleanly */
  runId: number
  config: ExperienceConfig
  reducedMotion: boolean

  /** Intro "Explore" button -> starts Act 1 scroll runway */
  startExperience: () => void
  /** Called by Act 1 scroll orchestrator as scroll progress updates */
  setAct1State: (state: 'monologue1' | 'ordinary-reveal' | 'ordinary-stillness' | 'distortion') => void
  /** Triggered when scroll distortion reaches breaking threshold */
  triggerBreaking: () => void
  /** Called when Breaking animation finishes -> enters Interlude */
  enterInterlude: () => void
  /** Interlude "But what if...?" button -> unlocks Act 2 scroll runway */
  startMonologueTwo: () => void
  /** Called by Act 2 scroll orchestrator as scroll progress updates */
  setAct2State: (state: 'monologue2' | 'extraordinary-reveal' | 'final') => void
  /** Extraordinary CTAs ("Shop the Lamp" / "Learn More") -> enters Outro */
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
    set({ chapter: 'act1', currentState: 'monologue1' })
  },

  setAct1State: (state) => {
    const { chapter, currentState } = get()
    if (chapter !== 'act1') return

    if (state === 'distortion') {
      distortionEngine.setEnabled(true)
    } else {
      distortionEngine.setEnabled(false)
    }

    if (currentState !== state) {
      set({ currentState: state })
    }
  },

  triggerBreaking: () => {
    const { chapter } = get()
    if (chapter !== 'act1') return
    distortionEngine.setEnabled(false)
    set({ chapter: 'breaking', currentState: 'breaking' })
  },

  enterInterlude: () => {
    const { chapter } = get()
    if (chapter !== 'breaking') return
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    set({ chapter: 'interlude', currentState: 'interlude' })
  },

  startMonologueTwo: () => {
    const { chapter } = get()
    if (chapter !== 'interlude') return
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    set({ chapter: 'act2', currentState: 'monologue2' })
  },

  setAct2State: (state) => {
    const { chapter, currentState } = get()
    if (chapter !== 'act2') return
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
      chapter: 'act1',
      currentState: 'monologue1',
      runId: s.runId + 1,
    }))
  },

  revealAlternative: () => {
    const { chapter } = get()
    if (chapter === 'act2' && get().currentState === 'final') return
    distortionEngine.setEnabled(false)
    distortionEngine.forceMax()
    set({ chapter: 'act2', currentState: 'final' })
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        window.scrollTo({ top: maxScroll, behavior: 'instant' as ScrollBehavior })
      })
    }
  },

  setReducedMotion: (value) => set({ reducedMotion: value }),
}))
