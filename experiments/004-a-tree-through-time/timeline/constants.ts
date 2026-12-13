import { clamp01, easeInOutCubic, easeOutCubic, lerp, smoothstep } from '../utils/rng.ts'

/**
 * Single normalized timeline (progress in [0, 1]) governing the entire
 * life cycle of the monumental Japanese maple.
 *
 * Every visual property — trunk stature, root flare, hierarchical branch
 * extension, leaf unfurling, autumn pigment transition, leaf detachment,
 * falling trajectories, ground accumulation, and daylight warmth — derives
 * deterministically from this timeline.
 */

export type TimelineStageId =
  | 'beginning'
  | 'early-growth'
  | 'expansion'
  | 'maturity'
  | 'autumn'
  | 'leaf-fall'
  | 'after-the-fall'

export interface TimelineStage {
  id: TimelineStageId
  label: string
  start: number
  end: number
  announcement: string
}

export const TIMELINE_STAGES: readonly TimelineStage[] = [
  {
    id: 'beginning',
    label: 'Beginning',
    start: 0.0,
    end: 0.08,
    announcement: 'A young Japanese maple sapling emerges from the earth.',
  },
  {
    id: 'early-growth',
    label: 'Early Growth',
    start: 0.08,
    end: 0.24,
    announcement: 'Roots anchor into the clearing as the trunk and primary leaders rise.',
  },
  {
    id: 'expansion',
    label: 'Expansion',
    start: 0.24,
    end: 0.43,
    announcement: 'Secondary branches reach outward and the broad canopy fills with green leaves.',
  },
  {
    id: 'maturity',
    label: 'Maturity',
    start: 0.43,
    end: 0.6,
    announcement: 'The monumental Japanese maple stands in full green maturity.',
  },
  {
    id: 'autumn',
    label: 'Scarlet Autumn',
    start: 0.6,
    end: 0.73,
    announcement: 'Summer green yields gradually to deep crimson, scarlet, and burnt orange.',
  },
  {
    id: 'leaf-fall',
    label: 'Leaf Fall',
    start: 0.73,
    end: 0.96,
    announcement: 'Autumn leaves detach from the canopy and drift slowly to the ground.',
  },
  {
    id: 'after-the-fall',
    label: 'After the Fall',
    start: 0.96,
    end: 1.0,
    announcement: 'The nearly bare tree rests in quiet stillness above a carpet of scarlet leaves.',
  },
] as const

export const TREE_SEED = 40419

export function getStageAt(progress: number): TimelineStage {
  const p = clamp01(progress)
  for (let i = TIMELINE_STAGES.length - 1; i >= 0; i--) {
    if (p >= TIMELINE_STAGES[i].start) {
      return TIMELINE_STAGES[i]
    }
  }
  return TIMELINE_STAGES[0]
}

/**
 * Global trunk stature curves used by both GPU wood shaders and CPU parity checks.
 * At p = 0, the tree is a small ~1.5-unit sapling; by p = 0.42 it reaches full
 * monumental stature (scale = 1.0).
 */
export function getTrunkStature(progress: number): {
  heightScale: number
  radiusScale: number
  rootSpread: number
} {
  const p = clamp01(progress)
  const heightT = smoothstep(0.0, 0.38, p)
  const radiusT = smoothstep(0.02, 0.42, p)
  const rootT = smoothstep(0.03, 0.24, p)
  return {
    heightScale: lerp(0.24, 1.0, easeOutCubic(heightT)),
    radiusScale: lerp(0.06, 1.0, Math.pow(radiusT, 1.2)),
    rootSpread: easeOutCubic(rootT),
  }
}

/**
 * Daylight warmth factor in [0, 1] — soft fresh daylight during growth/maturity,
 * warming gently as autumn arrives and leaves cover the ground.
 */
export function getAutumnWarmth(progress: number): number {
  return smoothstep(0.56, 0.88, clamp01(progress))
}

export interface LeafEvaluationInput {
  attachPos: readonly [number, number, number]
  attachRot: readonly [number, number, number]
  landPos: readonly [number, number, number]
  landRot: readonly [number, number, number]
  growStart: number
  autumnStart: number
  detachTime: number
  fallDuration: number
  leafScale: number
  colorSeed: number
  driftPhase: number
  isSapling: boolean
}

export interface LeafEvaluationState {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: number
  autumnMix: number
  fallProgress: number
  state: 'hidden' | 'attached' | 'falling' | 'settled'
}

/**
 * Pure CPU reference evaluator for leaf state at any progress in [0, 1].
 * Mirrors the vertex shader logic so unit tests can verify exact reversibility,
 * ground-plane containment, and zero accumulation drift.
 */
export function evaluateLeafState(
  leaf: LeafEvaluationInput,
  progress: number,
  reducedMotion = false,
): LeafEvaluationState {
  const p = clamp01(progress)

  // Growth / unfurling
  let grow = smoothstep(leaf.growStart, leaf.growStart + 0.085, p)
  if (leaf.isSapling) {
    // Sapling leaves are already present at p=0 and gently yield as the main canopy takes over
    const appear = smoothstep(-0.02, 0.02, p)
    const fadeOut = 1 - smoothstep(0.14, 0.24, p)
    grow = appear * fadeOut
  }

  const autumnMix = smoothstep(leaf.autumnStart, leaf.autumnStart + 0.11, p)

  if (grow <= 0.001) {
    return {
      position: [...leaf.attachPos],
      rotation: [...leaf.attachRot],
      scale: 0,
      autumnMix,
      fallProgress: 0,
      state: 'hidden',
    }
  }

  const fallRaw = (p - leaf.detachTime) / Math.max(0.0001, leaf.fallDuration)
  const fallT = clamp01(fallRaw)

  if (fallT <= 0) {
    return {
      position: [...leaf.attachPos],
      rotation: [...leaf.attachRot],
      scale: leaf.leafScale * easeOutCubic(grow),
      autumnMix,
      fallProgress: 0,
      state: 'attached',
    }
  }

  // Vertical descent eases gently at release and decelerates slightly near ground
  const dropT = easeInOutCubic(fallT)
  const driftEnvelope = Math.sin(fallT * Math.PI)
  const driftAmp = reducedMotion ? 0.22 : 0.65
  const driftX = Math.sin(fallT * Math.PI * 2.2 + leaf.driftPhase) * driftAmp * driftEnvelope
  const driftZ = Math.cos(fallT * Math.PI * 1.7 + leaf.driftPhase * 1.37) * driftAmp * 0.75 * driftEnvelope

  const x = lerp(leaf.attachPos[0], leaf.landPos[0], fallT) + driftX
  const y = lerp(leaf.attachPos[1], leaf.landPos[1], dropT)
  const z = lerp(leaf.attachPos[2], leaf.landPos[2], fallT) + driftZ

  const spinMult = reducedMotion ? 0.35 : 1.0
  const rx = lerp(leaf.attachRot[0], leaf.landRot[0], fallT) + Math.sin(fallT * 6.0 + leaf.driftPhase) * 0.85 * driftEnvelope * spinMult
  const ry = lerp(leaf.attachRot[1], leaf.landRot[1], fallT) + fallT * 4.5 * driftEnvelope * spinMult
  const rz = lerp(leaf.attachRot[2], leaf.landRot[2], fallT) + Math.cos(fallT * 5.2 + leaf.driftPhase) * 0.75 * driftEnvelope * spinMult

  // Slightly larger settled scale so the ground carpet feels rich
  const settledBoost = lerp(1.0, 1.08, smoothstep(0.7, 1.0, fallT))

  return {
    position: [x, y, z],
    rotation: [rx, ry, rz],
    scale: leaf.leafScale * easeOutCubic(grow) * settledBoost,
    autumnMix,
    fallProgress: fallT,
    state: fallT >= 1 ? 'settled' : 'falling',
  }
}
