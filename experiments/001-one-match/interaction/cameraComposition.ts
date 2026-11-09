import type { ExperienceState } from '../types.ts'
import type { CameraFraming } from './stageLayout.ts'

export const IGNITION_REFRAME_SECONDS = .16
export const FINALE_ILLUMINATION_END = .91
export const INCOMPLETE_QUIET_END = .85

export function compositionTarget(state: ExperienceState, elapsed: number, finaleProgress: number) {
  switch (state.phase) {
    case 'IGNITING': return elapsed >= IGNITION_REFRAME_SECONDS ? 'close' : 'wide'
    case 'BURNING': return 'close'
    case 'EXTINGUISHING': return state.matchesRemaining > 0 && elapsed >= .78 ? 'wide' : 'close'
    case 'FINAL_REVEAL': {
      const revealEnd = state.ending === 'complete' ? FINALE_ILLUMINATION_END : INCOMPLETE_QUIET_END
      return finaleProgress >= revealEnd + .04 ? 'wide' : 'close'
    }
    default: return 'wide'
  }
}

export class CameraComposition {
  blend = 0
  private target = 0
  private start = 0
  private elapsed = 0
  private run = -1

  get wideSettled() { return this.target === 0 && this.blend === 0 }

  update(state: ExperienceState, elapsed: number, finaleProgress: number, dt: number) {
    const target = Number(compositionTarget(state, elapsed, finaleProgress) === 'close')
    if (this.run !== state.run || state.reducedMotion) {
      this.run = state.run
      this.blend = this.start = this.target = target
      this.elapsed = 0
      return
    }
    if (target !== this.target) {
      this.start = this.blend
      this.target = target
      this.elapsed = 0
    }
    if (this.blend === target) return
    this.elapsed += dt
    const duration = target === 1 ? 1.06 : state.phase === 'FINAL_REVEAL' ? 1.26 : 1.04
    const t = Math.min(1, this.elapsed / duration)
    const eased = t * t * (3 - 2 * t)
    this.blend = t === 1 ? target : this.start + (target - this.start) * eased
  }

  framing(wide: CameraFraming, close: CameraFraming): CameraFraming {
    const blend = this.blend
    return {
      x: wide.x + (close.x - wide.x) * blend,
      y: wide.y + (close.y - wide.y) * blend,
      height: wide.height + (close.height - wide.height) * blend,
    }
  }
}
