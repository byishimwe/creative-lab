/**
 * Experience state machine & spatial distortion types
 * Experiment 003 — The Ordinary, Reimagined (Auren Table Lamp)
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

export interface ExperienceConfig {
  /** Genuine stillness duration (ms) after conventional website settles */
  stillnessDuration: number
  /** Breaking point duration (ms) for continuous architectural transition */
  breakingDuration: number
}

export interface SpatialSample {
  /** Local accumulated disturbance at sampled coordinate (0..1) */
  local: number
  /** Horizontal shear vector (-1..1) */
  shearX: number
  /** Vertical shear vector (-1..1) */
  shearY: number
  /** Global structural instability (0..1) */
  global: number
}
