/**
 * Central experience state management using Zustand
 */

import { create } from 'zustand'
import type { ExperienceState, AccumulatedDistortion, ExperienceConfig } from './types'

interface ExperienceStore {
  currentState: ExperienceState
  accumulatedDistortion: AccumulatedDistortion
  config: ExperienceConfig
  interactionEnabled: boolean
  reducedMotion: boolean
  transitionTo: (state: ExperienceState) => void
  addDistortion: (x: number, y: number, intensity: number) => void
  resetDistortion: () => void
  enableInteraction: () => void
  disableInteraction: () => void
  checkBreakingPoint: () => boolean
}

const DEFAULT_CONFIG: ExperienceConfig = {
  stillnessDuration: 3000,
  breakingThreshold: 100,
  distortionSensitivity: 0.5,
  propagationRadius: 150,
}

export const useExperienceStore = create<ExperienceStore>((set, get) => ({
  currentState: 'prologue',
  accumulatedDistortion: {
    globalIntensity: 0,
    regions: new Map(),
    history: [],
  },
  config: DEFAULT_CONFIG,
  interactionEnabled: false,
  reducedMotion: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,

  transitionTo: (state) => {
    set({ currentState: state })
    
    if (state === 'final' || state === 'breaking' || state === 'revelation') {
      get().disableInteraction()
    }
    if (state === 'distortion') {
      get().enableInteraction()
    }
  },

  addDistortion: (x, y, intensity) => {
    const { accumulatedDistortion, config, interactionEnabled } = get()
    if (!interactionEnabled) return
    
    const newHistory = [...accumulatedDistortion.history, { x, y, intensity, timestamp: Date.now() }]
    if (newHistory.length > 100) newHistory.shift()
    
    const regionKey = `${Math.floor(x / 100)},${Math.floor(y / 100)}`
    const currentRegional = accumulatedDistortion.regions.get(regionKey) || 0
    const newRegional = Math.min(currentRegional + intensity * config.distortionSensitivity, 20)
    
    const newRegions = new Map(accumulatedDistortion.regions)
    newRegions.set(regionKey, newRegional)
    
    let globalIncrease = intensity * config.distortionSensitivity
    if (newRegional > 10) globalIncrease *= 1.5
    
    const newGlobal = Math.min(accumulatedDistortion.globalIntensity + globalIncrease, config.breakingThreshold)
    
    set({
      accumulatedDistortion: {
        globalIntensity: newGlobal,
        regions: newRegions,
        history: newHistory,
      },
    })
  },

  resetDistortion: () => {
    set({
      accumulatedDistortion: {
        globalIntensity: 0,
        regions: new Map(),
        history: [],
      },
    })
  },

  enableInteraction: () => set({ interactionEnabled: true }),
  disableInteraction: () => set({ interactionEnabled: false }),

  checkBreakingPoint: () => {
    const { accumulatedDistortion, config } = get()
    return accumulatedDistortion.globalIntensity >= config.breakingThreshold
  },
}))
