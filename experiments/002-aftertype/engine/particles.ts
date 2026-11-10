import { SIMULATION_CONFIG } from './constants.ts'
import type { ForceBuffers } from './forces.ts'

export class ParticleSystem implements ForceBuffers {
  public maxCount: number
  public activeCount: number

  public positions: Float32Array
  public velocities: Float32Array
  public targets: Float32Array
  public alphas: Float32Array
  public sizes: Float32Array
  public seeds: Float32Array

  constructor(maxCount: number = SIMULATION_CONFIG.desktopParticleCount) {
    this.maxCount = maxCount
    this.activeCount = maxCount

    this.positions = new Float32Array(maxCount * 3)
    this.velocities = new Float32Array(maxCount * 3)
    this.targets = new Float32Array(maxCount * 3)
    this.alphas = new Float32Array(maxCount)
    this.sizes = new Float32Array(maxCount)
    this.seeds = new Float32Array(maxCount)

    for (let i = 0; i < maxCount; i++) {
      this.alphas[i] = 1.0
      this.sizes[i] = 2.0
      this.seeds[i] = Math.random()
    }
  }

  public initializeIntroPositions(targets: Float32Array, activeCount: number, stageWidth: number, stageHeight: number): void {
    this.activeCount = activeCount
    this.targets.set(targets)

    // Initial arrangement: loose cloud around the words, not random full-screen explosion
    const spread = Math.min(stageWidth, stageHeight) * 0.35

    for (let i = 0; i < this.maxCount; i++) {
      const idx = i * 3
      const tx = targets[idx]
      const ty = targets[idx + 1]

      if (i < activeCount) {
        const angle = this.seeds[i] * Math.PI * 2
        const dist = Math.sqrt(this.seeds[(i + 1) % this.maxCount]) * spread
        this.positions[idx] = tx + Math.cos(angle) * dist
        this.positions[idx + 1] = ty + Math.sin(angle) * dist
        this.positions[idx + 2] = 0
        this.alphas[i] = 0.8
      } else {
        this.positions[idx] = tx
        this.positions[idx + 1] = ty
        this.positions[idx + 2] = -9999
        this.alphas[i] = 0
      }

      this.velocities[idx] = 0
      this.velocities[idx + 1] = 0
      this.velocities[idx + 2] = 0
    }
  }

  public retarget(newTargets: Float32Array, newActiveCount: number): void {
    const prevActive = this.activeCount
    this.activeCount = Math.min(this.maxCount, newActiveCount)

    // Copy new targets
    for (let i = 0; i < this.maxCount; i++) {
      const idx = i * 3
      if (i < newActiveCount) {
        this.targets[idx] = newTargets[idx]
        this.targets[idx + 1] = newTargets[idx + 1]
        this.targets[idx + 2] = newTargets[idx + 2]

        // Wake up sleeping particles if needed
        if (i >= prevActive) {
          // Borrow position from a nearby active particle
          const donorIdx = (i % Math.max(1, prevActive)) * 3
          this.positions[idx] = this.positions[donorIdx] + (this.seeds[i] - 0.5) * 20
          this.positions[idx + 1] = this.positions[donorIdx + 1] + (this.seeds[(i + 1) % this.maxCount] - 0.5) * 20
          this.positions[idx + 2] = 0
          this.alphas[i] = 0.2
        }
      } else {
        this.targets[idx] = newTargets[idx] || 0
        this.targets[idx + 1] = newTargets[idx + 1] || 0
        this.targets[idx + 2] = -9999 // Mark sleeping
      }
    }
  }

  public clear(): void {
    for (let i = 0; i < this.maxCount; i++) {
      this.targets[i * 3 + 2] = -9999
    }
    this.activeCount = 0
  }
}
