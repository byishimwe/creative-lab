/**
 * Experience state machine types for The Ordinary, Reimagined
 */

export type ExperienceState =
  | 'prologue'
  | 'reset'
  | 'question'
  | 'conventional'
  | 'stillness'
  | 'distortion'
  | 'breaking'
  | 'revelation'
  | 'final'

export interface DistortionAccumulation {
  x: number
  y: number
  intensity: number
  timestamp: number
}

export interface PointerTrail {
  points: Array<{ x: number; y: number; timestamp: number }>
  maxPoints: number
}

export interface AccumulatedDistortion {
  globalIntensity: number
  regions: Map<string, number>
  history: DistortionAccumulation[]
}

export interface ExperienceConfig {
  stillnessDuration: number
  breakingThreshold: number
  distortionSensitivity: number
  propagationRadius: number
}
