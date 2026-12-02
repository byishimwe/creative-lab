/**
 * Scroll-Driven Spatial Memory & Persistent Distortion Engine
 *
 * Adapted for the revised Stage 4 scroll-driven experience:
 * - Persistent 16x10 spatial disturbance grid across the viewport
 * - Scroll progression deposits local & directional material stress
 * - Pointer movement NEVER causes distortion
 * - Monotonic accumulation: scrolling backward NEVER silently heals deformation
 * - Localized instability propagates subtly to neighboring cells
 * - Breaking threshold is earned purely through accumulated scroll progression
 */

import type { SpatialSample } from './types'

export const GRID_COLS = 16
export const GRID_ROWS = 10
const CELL_COUNT = GRID_COLS * GRID_ROWS

/** Curated architectural stress focal points across the Ordinary hero */
const STRESS_FOCI: ReadonlyArray<readonly [number, number, number, number]> = [
  // [normX, normY, dirX, dirY]
  [0.72, 0.52, -0.45, 0.85], // Lamp image upper-right
  [0.24, 0.36, 0.72, -0.52], // Headline left
  [0.50, 0.10, -0.62, 0.42], // Navbar center
  [0.28, 0.58, -0.58, 0.74], // Supporting description
  [0.68, 0.68, 0.66, 0.58], // Lamp base & table
  [0.22, 0.72, 0.82, -0.44], // Primary CTAs
  [0.84, 0.28, -0.78, 0.52], // Upper-right frame edge
  [0.38, 0.44, 0.54, 0.78], // Mid-left composition seam
]

class ScrollDistortionEngine {
  /** Persistent scalar disturbance per grid cell (0..1) */
  readonly cells = new Float32Array(CELL_COUNT)
  /** Persistent directional shear X per cell (-1..1) */
  readonly shearX = new Float32Array(CELL_COUNT)
  /** Persistent directional shear Y per cell (-1..1) */
  readonly shearY = new Float32Array(CELL_COUNT)
  /** Scratch buffer for diffusion propagation */
  private readonly nextCells = new Float32Array(CELL_COUNT)

  globalInstability = 0
  smoothedInstability = 0
  coverage = 0
  scrollVelocity = 0
  breakingTriggered = false

  /** Monotonic high-water mark of scroll distortion progress (0..1) */
  private maxScrollProgress = 0
  private accumulatedEnergy = 0
  private enabled = false
  private onBreakCallback: (() => void) | null = null

  setEnabled(value: boolean) {
    this.enabled = value
    if (!value) {
      this.scrollVelocity = 0
    }
  }

  onBreak(cb: (() => void) | null) {
    this.onBreakCallback = cb
  }

  reset() {
    this.cells.fill(0)
    this.shearX.fill(0)
    this.shearY.fill(0)
    this.nextCells.fill(0)
    this.globalInstability = 0
    this.smoothedInstability = 0
    this.coverage = 0
    this.scrollVelocity = 0
    this.maxScrollProgress = 0
    this.accumulatedEnergy = 0
    this.breakingTriggered = false
    this.enabled = false
  }

  /**
   * Deposit monotonic spatial stress from scroll progress (0..1) within the distortion runway.
   * Scrolling backward (progress <= maxScrollProgress) preserves all accumulated deformation
   * and never heals or erases existing distortion.
   */
  recordScrollProgress(progress: number) {
    if (!this.enabled || this.breakingTriggered) return

    const clamped = Math.max(0, Math.min(1, progress))
    const delta = clamped - this.maxScrollProgress

    // Ignore backward scroll or micro-jitter; never reduce accumulated distortion
    if (delta <= 0.0005) {
      return
    }

    this.maxScrollProgress = clamped
    this.scrollVelocity = Math.min(2.5, this.scrollVelocity * 0.55 + delta * 18)

    // Deposit along multiple architectural stress foci proportional to delta
    const focusPhase = clamped * STRESS_FOCI.length * 1.45
    const primaryIdx = Math.floor(focusPhase) % STRESS_FOCI.length
    const secondaryIdx = (primaryIdx + 3) % STRESS_FOCI.length

    const deposit = Math.min(delta * 2.6, 0.28)
    this.depositAtFocus(primaryIdx, deposit, clamped)
    this.depositAtFocus(secondaryIdx, deposit * 0.65, clamped)

    // At higher scroll progress, engage a third stress seam across the layout
    if (clamped > 0.35) {
      const tertiaryIdx = (primaryIdx + 5) % STRESS_FOCI.length
      this.depositAtFocus(tertiaryIdx, deposit * 0.55, clamped)
    }

    this.accumulatedEnergy += delta * 1.12
    this.recomputeGlobal()
  }

  private depositAtFocus(focusIndex: number, deposit: number, progress: number) {
    const [fx, fy, dirX, dirY] = STRESS_FOCI[focusIndex]
    // Subtle organic drift of the focal seam as scroll deepens
    const driftX = Math.sin(progress * Math.PI * 3 + focusIndex) * 0.06
    const driftY = Math.cos(progress * Math.PI * 2.5 + focusIndex * 1.3) * 0.05
    const cx = Math.max(0.05, Math.min(0.95, fx + driftX))
    const cy = Math.max(0.05, Math.min(0.95, fy + driftY))

    const gx = cx * (GRID_COLS - 1)
    const gy = cy * (GRID_ROWS - 1)
    const radius = 2.8 + progress * 1.4

    const minX = Math.max(0, Math.floor(gx - radius))
    const maxX = Math.min(GRID_COLS - 1, Math.ceil(gx + radius))
    const minY = Math.max(0, Math.floor(gy - radius))
    const maxY = Math.min(GRID_ROWS - 1, Math.ceil(gy + radius))

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d = Math.hypot(x - gx, y - gy)
        if (d > radius) continue
        const falloff = 1 - d / radius
        const weight = falloff * falloff
        const idx = y * GRID_COLS + x

        const existing = this.cells[idx]
        const localAmp = 1 + existing * 0.35
        this.cells[idx] = Math.min(1, existing + deposit * weight * localAmp)

        this.shearX[idx] = Math.max(
          -1,
          Math.min(1, this.shearX[idx] * 0.88 + dirX * deposit * weight * 2.4)
        )
        this.shearY[idx] = Math.max(
          -1,
          Math.min(1, this.shearY[idx] * 0.88 + dirY * deposit * weight * 2.4)
        )
      }
    }
  }

  /**
   * Called once per animation frame (dt in seconds).
   * Handles subtle spatial propagation and smooths visual instability.
   */
  tick(dt: number) {
    const clampedDt = Math.min(dt, 0.05)

    this.scrollVelocity *= Math.pow(0.06, clampedDt)

    if (this.enabled && !this.breakingTriggered && this.globalInstability > 0.14) {
      const rate = 0.12 * clampedDt * this.globalInstability
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const idx = y * GRID_COLS + x
          const current = this.cells[idx]
          let neighborMax = current
          if (x > 0) neighborMax = Math.max(neighborMax, this.cells[idx - 1])
          if (x < GRID_COLS - 1) neighborMax = Math.max(neighborMax, this.cells[idx + 1])
          if (y > 0) neighborMax = Math.max(neighborMax, this.cells[idx - GRID_COLS])
          if (y < GRID_ROWS - 1) neighborMax = Math.max(neighborMax, this.cells[idx + GRID_COLS])

          // Only ever increase or hold — disturbances persist
          this.nextCells[idx] = Math.min(1, current + Math.max(0, neighborMax - current) * rate)
        }
      }
      this.cells.set(this.nextCells)
    }

    const lerpSpeed = 1 - Math.pow(0.0025, clampedDt)
    this.smoothedInstability += (this.globalInstability - this.smoothedInstability) * lerpSpeed
  }

  /**
   * Sample local + global distortion at any normalized viewport coordinate (0..1, 0..1).
   */
  sample(normX: number, normY: number): SpatialSample {
    const gx = Math.max(0, Math.min(GRID_COLS - 1, normX * (GRID_COLS - 1)))
    const gy = Math.max(0, Math.min(GRID_ROWS - 1, normY * (GRID_ROWS - 1)))

    const x0 = Math.floor(gx)
    const y0 = Math.floor(gy)
    const x1 = Math.min(GRID_COLS - 1, x0 + 1)
    const y1 = Math.min(GRID_ROWS - 1, y0 + 1)
    const fx = gx - x0
    const fy = gy - y0

    const i00 = y0 * GRID_COLS + x0
    const i10 = y0 * GRID_COLS + x1
    const i01 = y1 * GRID_COLS + x0
    const i11 = y1 * GRID_COLS + x1

    const bilerp = (arr: Float32Array) => {
      const top = arr[i00] * (1 - fx) + arr[i10] * fx
      const bot = arr[i01] * (1 - fx) + arr[i11] * fx
      return top * (1 - fy) + bot * fy
    }

    return {
      local: bilerp(this.cells),
      shearX: bilerp(this.shearX),
      shearY: bilerp(this.shearY),
      global: this.smoothedInstability,
    }
  }

  /**
   * Force maximum instability (used by keyboard accessibility skip).
   */
  forceMax() {
    for (let i = 0; i < CELL_COUNT; i++) {
      this.cells[i] = 1
      this.shearX[i] = ((i % 2 === 0 ? 1 : -1) * 0.65)
      this.shearY[i] = ((i % 3 === 0 ? 1 : -1) * 0.5)
    }
    this.maxScrollProgress = 1
    this.globalInstability = 1
    this.smoothedInstability = 1
    this.coverage = 1
    this.breakingTriggered = true
  }

  private recomputeGlobal() {
    let sum = 0
    let activeCount = 0

    for (let i = 0; i < CELL_COUNT; i++) {
      const v = this.cells[i]
      sum += v
      if (v > 0.08) activeCount++
    }

    const avg = sum / CELL_COUNT
    this.coverage = activeCount / CELL_COUNT

    // Smooth monotonic curve driven by scroll progress + spatial coverage + energy
    const raw =
      this.maxScrollProgress * 0.56 +
      this.coverage * 0.22 +
      Math.min(1, avg * 2.1) * 0.12 +
      Math.min(1, this.accumulatedEnergy) * 0.1

    this.globalInstability = Math.max(this.globalInstability, Math.min(1, raw))

    // Trigger Breaking Point once visitor scrolls through the distortion runway
    if (!this.breakingTriggered && (this.maxScrollProgress >= 0.95 || this.globalInstability >= 0.92)) {
      this.breakingTriggered = true
      this.globalInstability = 1
      if (this.onBreakCallback) {
        this.onBreakCallback()
      }
    }
  }
}

export const distortionEngine = new ScrollDistortionEngine()
