/**
 * Spatial Memory & Persistent Distortion Engine
 *
 * Implements Stage 6 interaction mechanics outside React render cycles (60fps safe):
 * - Persistent 16x10 spatial disturbance grid across the viewport
 * - Movement deposits local disturbance (weighted by distance, speed, and region)
 * - Stationary pointer adds zero disturbance
 * - Disturbances never reverse when the pointer leaves
 * - Localized instability propagates subtly to neighboring cells
 * - Global instability (0..1) reflects coverage + peak stress + total energy
 */

import type { SpatialSample } from './types'

export const GRID_COLS = 16
export const GRID_ROWS = 10
const CELL_COUNT = GRID_COLS * GRID_ROWS

export interface DistortionSnapshot {
  globalInstability: number
  smoothedInstability: number
  pointerX: number
  pointerY: number
  pointerVelocity: number
  coverage: number
  breakingTriggered: boolean
}

class SpatialDistortionEngine {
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
  pointerX = 0.5
  pointerY = 0.5
  pointerVelocity = 0
  breakingTriggered = false

  private lastNormX: number | null = null
  private lastNormY: number | null = null
  private lastTime = 0
  private accumulatedEnergy = 0
  private enabled = false
  private onBreakCallback: (() => void) | null = null

  setEnabled(value: boolean) {
    this.enabled = value
    if (!value) {
      this.lastNormX = null
      this.lastNormY = null
      this.pointerVelocity = 0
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
    this.accumulatedEnergy = 0
    this.pointerX = 0.5
    this.pointerY = 0.5
    this.pointerVelocity = 0
    this.lastNormX = null
    this.lastNormY = null
    this.lastTime = 0
    this.breakingTriggered = false
  }

  /**
   * Deposit disturbance from normalized viewport coordinates (0..1, 0..1).
   * Called on pointermove or single-finger touch drag when interaction is enabled.
   */
  recordPointer(normX: number, normY: number, isTouch = false) {
    const cx = Math.max(0, Math.min(1, normX))
    const cy = Math.max(0, Math.min(1, normY))
    this.pointerX = cx
    this.pointerY = cy

    if (!this.enabled || this.breakingTriggered) {
      this.lastNormX = cx
      this.lastNormY = cy
      return
    }

    const now = performance.now()
    if (this.lastNormX === null || this.lastNormY === null) {
      this.lastNormX = cx
      this.lastNormY = cy
      this.lastTime = now
      return
    }

    const dx = cx - this.lastNormX
    const dy = cy - this.lastNormY
    const dist = Math.hypot(dx, dy)
    const dt = Math.max(8, now - this.lastTime)

    // Ignore micro-jitter / stationary pointer
    if (dist < 0.0022) {
      this.pointerVelocity *= 0.85
      return
    }

    const speed = Math.min(dist / (dt / 1000), 4.0)
    this.pointerVelocity = this.pointerVelocity * 0.6 + speed * 0.4

    // Movement weighting: slow deliberate movement still contributes meaningfully;
    // faster sweeping adds a controlled boost without requiring frantic motion.
    const touchBoost = isTouch ? 1.35 : 1.0
    const speedFactor = 0.72 + Math.min(speed, 2.2) * 0.28
    const deposit = Math.min(dist * 2.45 * speedFactor * touchBoost, 0.26)

    const dirX = dx / dist
    const dirY = dy / dist

    // Deposit into a localized spatial kernel (radius ~2.3 cells)
    const gx = cx * (GRID_COLS - 1)
    const gy = cy * (GRID_ROWS - 1)
    const radius = 2.35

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

        // Existing instability amplifies slightly when revisited
        const existing = this.cells[idx]
        const localAmp = 1 + existing * 0.35
        this.cells[idx] = Math.min(1, existing + deposit * weight * localAmp)

        // Persistent directional shear imprint (blended, never erased)
        this.shearX[idx] = Math.max(-1, Math.min(1, this.shearX[idx] * 0.88 + dirX * deposit * weight * 2.2))
        this.shearY[idx] = Math.max(-1, Math.min(1, this.shearY[idx] * 0.88 + dirY * deposit * weight * 2.2))
      }
    }

    this.accumulatedEnergy += deposit * 0.36
    this.recomputeGlobal()

    this.lastNormX = cx
    this.lastNormY = cy
    this.lastTime = now
  }

  /**
   * Called once per animation frame (dt in seconds).
   * Handles gentle spatial propagation (instability spreads to neighbors)
   * and smooths the global instability scalar for visual continuity.
   */
  tick(dt: number) {
    const clampedDt = Math.min(dt, 0.05)

    // Decay instantaneous velocity (never decays accumulated cells!)
    this.pointerVelocity *= Math.pow(0.08, clampedDt)

    if (this.enabled && !this.breakingTriggered && this.globalInstability > 0.14) {
      // Gentle persistent spatial propagation into neighboring cells
      const rate = 0.16 * clampedDt * this.globalInstability
      for (let y = 0; y < GRID_ROWS; y++) {
        for (let x = 0; x < GRID_COLS; x++) {
          const idx = y * GRID_COLS + x
          const current = this.cells[idx]
          let neighborMax = current
          if (x > 0) neighborMax = Math.max(neighborMax, this.cells[idx - 1])
          if (x < GRID_COLS - 1) neighborMax = Math.max(neighborMax, this.cells[idx + 1])
          if (y > 0) neighborMax = Math.max(neighborMax, this.cells[idx - GRID_COLS])
          if (y < GRID_ROWS - 1) neighborMax = Math.max(neighborMax, this.cells[idx + GRID_COLS])

          // Only ever increase or hold — disturbances persist!
          this.nextCells[idx] = Math.min(1, current + Math.max(0, neighborMax - current) * rate)
        }
      }
      this.cells.set(this.nextCells)
    }

    // Smooth visual scalar for silky transitions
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
   * Force global instability to 1 (used only for keyboard/reduced-motion accessibility reveal).
   */
  forceMax() {
    this.globalInstability = 1
    this.smoothedInstability = 1
    this.breakingTriggered = true
  }

  private recomputeGlobal() {
    let activeCells = 0
    let sum = 0
    let peak = 0

    for (let i = 0; i < CELL_COUNT; i++) {
      const v = this.cells[i]
      if (v > 0.08) activeCells++
      sum += v
      if (v > peak) peak = v
    }

    this.coverage = activeCells / CELL_COUNT
    const avg = sum / CELL_COUNT

    // Balanced progression: requires deliberate exploration (~5-7 seconds of natural movement),
    // never triggered by one accidental twitch, and never requiring frantic shaking.
    const energyTerm = Math.min(1, this.accumulatedEnergy / 3.4)
    const spatialTerm = Math.min(1, this.coverage * 1.05 + avg * 1.65)
    const peakTerm = Math.min(1, peak)

    const nextGlobal = Math.min(1, energyTerm * 0.62 + spatialTerm * 0.3 + peakTerm * 0.14)
    this.globalInstability = Math.max(this.globalInstability, nextGlobal)

    if (this.globalInstability >= 0.99 && !this.breakingTriggered) {
      this.globalInstability = 1
      this.breakingTriggered = true
      this.enabled = false
      this.onBreakCallback?.()
    }
  }
}

export const distortionEngine = new SpatialDistortionEngine()
