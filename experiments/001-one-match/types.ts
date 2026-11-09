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

export type BotanicalRegionId = 'root' | 'leaf' | 'bloom'
export type Point = readonly [number, number]

export interface ExperienceState {
  phase: ExperiencePhase
  matchesRemaining: number
  totalDiscoveriesCount: number
  allDiscovered: boolean
  isMuted: boolean
  reducedMotion: boolean
  run: number
}
