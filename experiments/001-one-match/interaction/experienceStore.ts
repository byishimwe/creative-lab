import type { ExperiencePhase, ExperienceState } from '../types.ts'
import { BOX, STUDIES, STUDY_CENTERS, STUDY_IDS } from './stageLayout.ts'

export const BURN_DURATION_SECONDS = 24
export const DISCOVERY_SECONDS = 1.25
const SETTLE_SECONDS = 0.85

const initialState = (): ExperienceState => ({
  phase: 'ARRIVAL',
  matchesRemaining: 3,
  totalDiscoveriesCount: 0,
  allDiscovered: false,
  isMuted: false,
  reducedMotion: false,
  run: 0,
})

const emptyProgress = () => ({ root: 0, leaf: 0, bloom: 0 })

// Intersect an input segment with the narrow top-mounted strip. This also
// handles a fast swipe whose two delivered events straddle the entire strip.
export function scrapeDistance(x0: number, y0: number, x: number, y: number) {
  const dx = x - x0
  const dy = y - y0
  if (Math.abs(dy) <= Math.abs(dx) * 1.35 || dy === 0) return 0

  let start = 0
  let end = 1
  const width = BOX.strikerHalfWidth + 0.045
  const length = BOX.strikerHalfLength + 0.023

  if (dx === 0) {
    if (Math.abs(x0) > width) return 0
  } else {
    const a = (-width - x0) / dx
    const b = (width - x0) / dx
    start = Math.max(start, Math.min(a, b))
    end = Math.min(end, Math.max(a, b))
  }

  const a = (-length - y0) / dy
  const b = (length - y0) / dy
  start = Math.max(start, Math.min(a, b))
  end = Math.min(end, Math.max(a, b))

  return dy * Math.max(0, end - start)
}

export class ExperienceStore {
  private state = initialState()
  private listeners = new Set<() => void>()
  private gesture: { id: number; x: number; y: number; distance: number } | null = null
  private suspended = false
  private resolveAt: number | null = null
  readonly frame = {
    elapsed: 0,
    burn: 0,
    strike: 0,
    discoveries: emptyProgress(),
    recovered: false,
  }

  getState = () => this.state

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private publish(update: Partial<ExperienceState>) {
    this.state = { ...this.state, ...update }
    for (const listener of this.listeners) listener()
  }

  private transition(phase: ExperiencePhase, update?: Partial<ExperienceState>) {
    this.frame.elapsed = 0
    this.publish({ ...update, phase })
  }

  get matchesInBox() {
    const { phase, matchesRemaining } = this.state
    return matchesRemaining - Number(phase === 'HOLDING' || phase === 'STRIKING')
  }

  get settling() {
    if (this.resolveAt === null) return 0
    return Math.min(1, 1 - (this.resolveAt - this.frame.elapsed) / SETTLE_SECONDS)
  }

  pickupMatch() {
    if (this.suspended) return false
    if (this.state.phase !== 'READY' && this.state.phase !== 'READY_NEXT') return false
    this.frame.burn = 0
    this.transition('HOLDING')
    return true
  }

  beginGesture(id: number, x: number, y: number) {
    if (this.gesture || this.state.phase !== 'HOLDING') return false
    this.gesture = { id, x, y, distance: 0 }
    return true
  }

  moveGesture(id: number, x: number, y: number) {
    const gesture = this.gesture
    if (gesture?.id !== id) return 0

    const sx = BOX.strikerX
    const contact = scrapeDistance(gesture.x - sx, gesture.y, x - sx, y)
    gesture.x = x
    gesture.y = y

    if (contact) {
      if (gesture.distance * contact < 0) gesture.distance = 0
      gesture.distance += contact
      this.frame.strike = Math.min(1, Math.abs(gesture.distance) / 0.31)
      if (this.frame.strike === 1) this.ignite()
      else if (this.state.phase === 'HOLDING') this.transition('STRIKING')
    }

    if (this.gesture && (Math.abs(x - sx) > BOX.strikerHalfWidth + 0.045 ||
        Math.abs(y) > BOX.strikerHalfLength + 0.023)) {
      gesture.distance = 0
      this.frame.strike = 0
      if (this.state.phase === 'STRIKING') this.transition('HOLDING')
    }

    return contact
  }

  cancelGesture(id?: number) {
    if (id !== undefined && this.gesture?.id !== id) return
    this.gesture = null
    this.frame.strike = 0
    if (this.state.phase === 'STRIKING') this.transition('HOLDING')
  }

  ignite() {
    if (this.suspended) return false
    if (this.state.phase !== 'HOLDING' && this.state.phase !== 'STRIKING') return false
    this.gesture = null
    this.frame.strike = 0
    this.transition('IGNITING', { matchesRemaining: this.state.matchesRemaining - 1 })
    return true
  }

  setSuspended(suspended: boolean) {
    this.suspended = suspended
    if (suspended) this.cancelGesture()
  }

  setReducedMotion(reducedMotion: boolean) {
    if (this.state.reducedMotion !== reducedMotion) this.publish({ reducedMotion })
  }

  toggleMute() {
    this.publish({ isMuted: !this.state.isMuted })
  }

  private discover(seconds: number, x: number, y: number) {
    let completed = this.state.totalDiscoveriesCount
    const assistance = this.state.matchesRemaining === 0 ? 1.13 : 1

    for (const id of STUDY_IDS) {
      const previous = this.frame.discoveries[id]
      if (previous === 1) continue
      const center = STUDY_CENTERS[id]
      if (Math.hypot(x - center[0], y - center[1]) > STUDIES[id].radius * assistance) continue

      const progress = previous + seconds / DISCOVERY_SECONDS
      this.frame.discoveries[id] = progress >= 1 - 1e-9 ? 1 : progress
      if (this.frame.discoveries[id] === 1) completed++
    }

    if (completed !== this.state.totalDiscoveriesCount) {
      const allDiscovered = completed === STUDY_IDS.length
      if (allDiscovered) this.resolveAt = this.frame.elapsed + SETTLE_SECONDS
      this.publish({ totalDiscoveriesCount: completed, allDiscovered })
    }
  }

  private reveal(recovered: boolean) {
    this.frame.recovered = recovered
    this.resolveAt = null
    this.transition('FINAL_REVEAL')
  }

  // All transitions share the active render clock. Reset replaces its state
  // synchronously, so no callbacks from a previous match or run can fire.
  tick(seconds: number, x: number, y: number) {
    if (this.suspended || seconds <= 0 || !Number.isFinite(seconds)) return

    this.frame.elapsed += seconds
    switch (this.state.phase) {
      case 'ARRIVAL':
        if (this.frame.elapsed >= 0.35) this.transition('READY')
        break
      case 'IGNITING':
        if (this.frame.elapsed >= 0.64) this.transition('BURNING')
        break
      case 'BURNING':
        this.frame.burn = Math.min(1, this.frame.elapsed / BURN_DURATION_SECONDS)
        this.discover(seconds, x, y)
        if (this.resolveAt !== null && this.frame.elapsed >= this.resolveAt) this.reveal(false)
        else if (this.frame.burn >= 1) this.transition('EXTINGUISHING')
        break
      case 'EXTINGUISHING':
        if (this.frame.elapsed < 1.35) break
        if (this.state.allDiscovered || this.state.matchesRemaining === 0) {
          this.reveal(!this.state.allDiscovered)
        } else {
          this.transition('READY_NEXT')
        }
        break
      case 'FINAL_REVEAL':
        if (this.frame.elapsed >= (this.state.reducedMotion ? 0.55 : 3.4)) this.transition('COMPLETE')
        break
    }
  }

  resetExperience() {
    const { isMuted, reducedMotion, run } = this.state
    this.gesture = null
    this.resolveAt = null
    this.frame.burn = 0
    this.frame.strike = 0
    this.frame.discoveries = emptyProgress()
    this.frame.recovered = false
    this.transition('ARRIVAL', { ...initialState(), isMuted, reducedMotion, run: run + 1 })
  }
}

export const experienceStore = new ExperienceStore()
