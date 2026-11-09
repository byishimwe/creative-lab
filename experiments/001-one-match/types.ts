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

export interface BotanicalDiscoveryState {
  discovered: boolean
  progress: number // 0 to 1
  revealedAt?: number
}

export interface ExperienceState {
  phase: ExperiencePhase
  matchesRemaining: number // 3, 2, 1, 0
  activeMatchNumber: number // 1, 2, 3
  burnProgress: number // 0 to 1
  strikeProgress: number // 0 to 1
  flamePosition: [number, number, number]
  discoveries: Record<BotanicalRegionId, BotanicalDiscoveryState>
  totalDiscoveriesCount: number
  allDiscovered: boolean
  isMuted: boolean
  reducedMotion: boolean
  hintText: string
}

export interface BotanicalRegionConfig {
  id: BotanicalRegionId
  name: string
  latinName: string
  center: [number, number] // in plate coordinate space [-1, 1]
  radius: number
  description: string
}

export const BOTANICAL_REGIONS: Record<BotanicalRegionId, BotanicalRegionConfig> = {
  root: {
    id: 'root',
    name: 'The Ancient Root',
    latinName: 'Radix Profunda',
    center: [-0.42, -0.45],
    radius: 0.38,
    description: 'Deep intertwined rootlets and subterranean seed reservoirs',
  },
  leaf: {
    id: 'leaf',
    name: 'The Veined Foliage',
    latinName: 'Folium Nervosum',
    center: [-0.15, 0.25],
    radius: 0.36,
    description: 'Serrated leaf margins with delicate microscopic vascular networks',
  },
  bloom: {
    id: 'bloom',
    name: 'The Night Bloom',
    latinName: 'Flos Nocturnus',
    center: [0.48, 0.28],
    radius: 0.40,
    description: 'Delicate petals and stamen unfolding in nocturnal stillness',
  },
}
