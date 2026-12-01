/**
 * Central Experience State Machine (Zustand)
 *
 * Explicitly coordinates the narrative sequence:
 * prologue -> reset -> question -> conventional -> stillness -> distortion -> breaking -> revelation -> final
 *
 * Strict ordering prevents incompatible states or premature triggers.
 */

import { create } from 'zustand'
import { distortionEngine } from './distortionEngine'
import type { ExperienceConfig, ExperienceState } from './types'

const STATE_ORDER: Record<ExperienceState, number> = {
  prologue: 0,
  reset: 1,
  question: 2,
  conventional: 3,
  stillness: 4,
  distortion: 5,
  breaking: 6,
  revelation: 7,
  final: 8,
}

const DEFAULT_CONFIG: ExperienceConfig = {
  stillnessDuration: 3200,
  breakingDuration: 2300,
}

interface ExperienceStore {
  currentState: ExperienceState
  config: ExperienceConfig
  reducedMotion: boolean

  transitionTo: (next: ExperienceState) => void
  revealAlternative: () => void
  setReducedMotion: (value: boolean) => void
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const useExperienceStore = create<ExperienceStore>((set, get) => ({
  currentState: 'prologue',
  config: DEFAULT_CONFIG,
  reducedMotion: detectReducedMotion(),

  transitionTo: (next) => {
    const current = get().currentState
    if (current === next) return
    if (STATE_ORDER[next] < STATE_ORDER[current]) return

    if (next === 'distortion') {
      distortionEngine.setEnabled(true)
    } else if (next === 'breaking' || next === 'revelation' || next === 'final') {
      distortionEngine.setEnabled(false)
    }

    set({ currentState: next })
  },

  revealAlternative: () => {
    const current = get().currentState
    if (current === 'revelation' || current === 'final') return
    distortionEngine.setEnabled(false)
    distortionEngine.forceMax()
    set({ currentState: 'revelation' })
  },

  setReducedMotion: (value) => set({ reducedMotion: value }),
}))
