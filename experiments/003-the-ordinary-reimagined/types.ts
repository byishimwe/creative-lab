/**
 * Experience state machine & scroll-driven spatial distortion types
 * Experiment 003 — The Ordinary, Reimagined (Auren Table Lamp)
 */

export type ExperienceState =
  | 'intro'
  | 'monologue1'
  | 'ordinary-reveal'
  | 'ordinary-stillness'
  | 'distortion'
  | 'breaking'
  | 'interlude'
  | 'monologue2'
  | 'extraordinary-reveal'
  | 'final'
  | 'outro'

export interface ExperienceConfig {
  /** Breaking point transition duration (ms) */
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
