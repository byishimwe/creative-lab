export type ExperiencePhase =
  | 'ARRIVAL'
  | 'READY'
  | 'HOLDING'
  | 'STRIKING'
  | 'IGNITING'
  | 'BURNING'
  | 'EXTINGUISHING'
  | 'READY_NEXT'
  | 'FINAL_REVEAL'
  | 'COMPLETE'

export type LandmarkId = 'flowers' | 'bridge' | 'pavilion'
export type Ending = 'complete' | 'incomplete'
export type Point = readonly [number, number]

export interface ExperienceState {
  phase: ExperiencePhase
  matchesRemaining: number
  totalDiscoveriesCount: number
  allDiscovered: boolean
  ending: Ending | null
  finaleTitleVisible: boolean
  isMuted: boolean
  reducedMotion: boolean
  run: number
}
