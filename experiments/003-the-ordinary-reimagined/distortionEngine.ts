/**
 * Scroll-Driven 2D/2.5D Paper Crumple & Unfold Engine
 *
 * - Purely scroll-driven (pointer movement NEVER causes distortion)
 * - Bidirectional: scrolling backward cleanly reverses unfold/crumple
 * - Viscous rAF damping (`smoothedCrumple`, `smoothedUnfold`) + `scrollImpulse`
 * - Deterministic polygonal facet transforms for 2.5D folded paper planes
 */

import type { SpatialSample } from './types'

export interface PaperSheetTransform {
  scale: number
  rotateX: number
  rotateY: number
  rotateZ: number
  clipPath: string
}

export interface PaperFacetTransform {
  id: string
  clipPath: string
  translateX: number
  translateY: number
  rotateX: number
  rotateY: number
  rotateZ: number
  scale: number
  opacity: number
  gradient: string
}

interface FacetSeed {
  id: string
  basePoly: readonly [number, number][]
  targetX: number
  targetY: number
  rx: number
  ry: number
  rz: number
  gradient: string
}

const FACET_SEEDS: readonly FacetSeed[] = [
  {
    id: 'tl-wing',
    basePoly: [
      [0, 0],
      [42, 0],
      [28, 36],
      [0, 48],
    ],
    targetX: 22,
    targetY: 20,
    rx: 38,
    ry: -44,
    rz: 14,
    gradient: 'linear-gradient(135deg, #EAE3D5 0%, #CFC5B4 65%, #9E9180 100%)',
  },
  {
    id: 'tr-wing',
    basePoly: [
      [58, 0],
      [100, 0],
      [100, 44],
      [68, 32],
    ],
    targetX: -24,
    targetY: 18,
    rx: 42,
    ry: 46,
    rz: -16,
    gradient: 'linear-gradient(225deg, #EAE3D5 0%, #CFC5B4 60%, #9E9180 100%)',
  },
  {
    id: 'bl-wing',
    basePoly: [
      [0, 52],
      [30, 66],
      [44, 100],
      [0, 100],
    ],
    targetX: 24,
    targetY: -22,
    rx: -40,
    ry: -38,
    rz: -12,
    gradient: 'linear-gradient(45deg, #CFC5B4 0%, #9E9180 75%, #847766 100%)',
  },
  {
    id: 'br-wing',
    basePoly: [
      [66, 68],
      [100, 54],
      [100, 100],
      [56, 100],
    ],
    targetX: -22,
    targetY: -20,
    rx: -44,
    ry: 40,
    rz: 18,
    gradient: 'linear-gradient(315deg, #EAE3D5 0%, #CFC5B4 55%, #9E9180 100%)',
  },
  {
    id: 'top-crest',
    basePoly: [
      [34, 0],
      [66, 0],
      [56, 30],
      [40, 28],
    ],
    targetX: 0,
    targetY: 26,
    rx: 52,
    ry: 8,
    rz: -6,
    gradient: 'linear-gradient(180deg, #EAE3D5 0%, #CFC5B4 70%, #9E9180 100%)',
  },
  {
    id: 'left-fold',
    basePoly: [
      [0, 26],
      [26, 40],
      [24, 68],
      [0, 74],
    ],
    targetX: 28,
    targetY: 0,
    rx: 10,
    ry: -54,
    rz: 9,
    gradient: 'linear-gradient(90deg, #CFC5B4 0%, #9E9180 85%, #847766 100%)',
  },
  {
    id: 'right-fold',
    basePoly: [
      [74, 34],
      [100, 24],
      [100, 76],
      [72, 64],
    ],
    targetX: -28,
    targetY: -2,
    rx: -12,
    ry: 52,
    rz: -11,
    gradient: 'linear-gradient(270deg, #EAE3D5 0%, #CFC5B4 65%, #9E9180 100%)',
  },
]

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Compute the 2.5D transform and dynamic 12-point organic crushed-paper clip-path
 * for the main paper sheet at `foldAmount` (0 = flat, 1 = tightly crushed wad).
 */
export function getPaperSheetTransform(foldAmount: number, impulse = 0): PaperSheetTransform {
  const f = clamp01(foldAmount)
  const eased = easeInOutCubic(f)
  const crush = clamp01((f - 0.15) / 0.85)

  const scale = 1 - eased * 0.86 // 1 -> 0.14
  const rotateX = eased * 18
  const rotateY = -eased * 22
  const rotateZ = -eased * 14 + impulse * 2.0

  // 12-point irregular crushed-paper silhouette pulling inward organically
  const c = crush * 16
  const m = crush * 9
  const poly = [
    `${(c * 1.1).toFixed(1)}% ${(c * 0.6).toFixed(1)}%`,
    `${(28 + m * 0.4).toFixed(1)}% ${(m * 1.4).toFixed(1)}%`,
    `${(56 - m * 0.3).toFixed(1)}% ${(m * 0.5).toFixed(1)}%`,
    `${(100 - c * 0.7).toFixed(1)}% ${(c * 1.2).toFixed(1)}%`,
    `${(100 - m * 1.5).toFixed(1)}% ${(32 + m * 0.5).toFixed(1)}%`,
    `${(100 - m * 0.6).toFixed(1)}% ${(66 - m * 0.4).toFixed(1)}%`,
    `${(100 - c * 1.15).toFixed(1)}% ${(100 - c * 0.75).toFixed(1)}%`,
    `${(68 - m * 0.5).toFixed(1)}% ${(100 - m * 1.3).toFixed(1)}%`,
    `${(36 + m * 0.4).toFixed(1)}% ${(100 - m * 0.5).toFixed(1)}%`,
    `${(c * 0.75).toFixed(1)}% ${(100 - c * 1.1).toFixed(1)}%`,
    `${(m * 1.4).toFixed(1)}% ${(68 - m * 0.4).toFixed(1)}%`,
    `${(m * 0.5).toFixed(1)}% ${(34 + m * 0.5).toFixed(1)}%`,
  ].join(', ')

  return {
    scale,
    rotateX,
    rotateY,
    rotateZ,
    clipPath: `polygon(${poly})`,
  }
}

/**
 * Compute deterministic 2.5D transforms for the 7 angled folded-paper facet overlays.
 */
export function getPaperFacetTransforms(foldAmount: number): PaperFacetTransform[] {
  const f = clamp01(foldAmount)
  const facetT = clamp01((f - 0.18) / 0.82)
  const eased = easeInOutCubic(facetT)

  return FACET_SEEDS.map((seed) => {
    const poly = seed.basePoly.map(([x, y]) => `${x}% ${y}%`).join(', ')
    return {
      id: seed.id,
      clipPath: `polygon(${poly})`,
      translateX: seed.targetX * eased,
      translateY: seed.targetY * eased,
      rotateX: seed.rx * eased,
      rotateY: seed.ry * eased,
      rotateZ: seed.rz * eased,
      scale: 1 - eased * 0.42,
      opacity: facetT < 0.02 ? 0 : Math.min(0.92, facetT * 1.15),
      gradient: seed.gradient,
    }
  })
}

class PaperCrumpleEngine {
  crumpleProgress = 0
  unfoldProgress = 0
  smoothedCrumple = 0
  smoothedUnfold = 0
  scrollImpulse = 0

  /** Kept at 0 so ConventionalWebsite's undisturbed layout never jitters */
  smoothedInstability = 0

  setCrumpleProgress(progress: number) {
    const clamped = clamp01(progress)
    const delta = clamped - this.crumpleProgress
    this.crumpleProgress = clamped
    this.scrollImpulse = Math.max(-1.5, Math.min(1.5, this.scrollImpulse * 0.6 + delta * 14))
  }

  setUnfoldProgress(progress: number) {
    const clamped = clamp01(progress)
    const delta = clamped - this.unfoldProgress
    this.unfoldProgress = clamped
    this.scrollImpulse = Math.max(-1.5, Math.min(1.5, this.scrollImpulse * 0.6 + delta * 14))
  }

  tick(dt: number) {
    const clampedDt = Math.min(Math.max(dt, 0), 0.05)
    const lerpSpeed = 1 - Math.pow(0.0018, clampedDt)

    this.smoothedCrumple += (this.crumpleProgress - this.smoothedCrumple) * lerpSpeed
    this.smoothedUnfold += (this.unfoldProgress - this.smoothedUnfold) * lerpSpeed
    this.scrollImpulse *= Math.pow(0.04, clampedDt)
  }

  reset() {
    this.crumpleProgress = 0
    this.unfoldProgress = 0
    this.smoothedCrumple = 0
    this.smoothedUnfold = 0
    this.scrollImpulse = 0
    this.smoothedInstability = 0
  }

  forceMax() {
    this.crumpleProgress = 1
    this.unfoldProgress = 1
    this.smoothedCrumple = 1
    this.smoothedUnfold = 1
    this.scrollImpulse = 0
  }

  sample(_normX: number, _normY: number): SpatialSample {
    return {
      local: 0,
      shearX: 0,
      shearY: 0,
      global: 0,
    }
  }
}

export const distortionEngine = new PaperCrumpleEngine()
