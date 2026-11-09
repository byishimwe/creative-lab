import { useSyncExternalStore } from 'react'
import type { BotanicalRegionId, ExperienceState } from '../types'
import { BOTANICAL_REGIONS } from '../types'

export const BURN_DURATION_SECONDS = 24

export const createInitialState = (): ExperienceState => ({
  phase: 'ARRIVAL',
  matchesRemaining: 3,
  activeMatchNumber: 1,
  burnProgress: 0,
  strikeProgress: 0,
  flamePosition: [-1.4, -0.9, 0.4],
  discoveries: {
    root: { discovered: false, progress: 0 },
    leaf: { discovered: false, progress: 0 },
    bloom: { discovered: false, progress: 0 },
  },
  totalDiscoveriesCount: 0,
  allDiscovered: false,
  isMuted: false,
  reducedMotion: false,
  hintText: 'A world kept hidden in the dark.',
})

class ExperienceStore {
  private state: ExperienceState
  private listeners = new Set<() => void>()
  private burnTimer: ReturnType<typeof setInterval> | null = null
  private burnStartTimestamp: number | null = null

  constructor() {
    this.state = createInitialState()
  }

  getState(): ExperienceState {
    return this.state
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify() {
    for (const listener of this.listeners) {
      listener()
    }
  }

  private setState(updater: (prev: ExperienceState) => Partial<ExperienceState>) {
    const next = { ...this.state, ...updater(this.state) }
    this.state = next
    this.notify()
  }

  // --- ACTIONS ---

  init() {
    if (this.state.phase === 'ARRIVAL') {
      setTimeout(() => {
        if (this.state.phase === 'ARRIVAL') {
          this.setState(() => ({
            phase: 'READY',
            hintText: 'Select a match to take from the box.',
          }))
        }
      }, 1200)
    }
  }

  pickupMatch(): boolean {
    if (this.state.phase !== 'READY' && this.state.phase !== 'READY_NEXT') {
      return false
    }
    if (this.state.matchesRemaining <= 0) {
      return false
    }

    this.setState(() => ({
      phase: 'HOLDING',
      strikeProgress: 0,
      hintText: 'Strike the match across the rough strip.',
    }))
    return true
  }

  updateStrikeProgress(progress: number) {
    if (this.state.phase !== 'HOLDING' && this.state.phase !== 'STRIKING') return

    const clamped = Math.max(0, Math.min(1, progress))
    if (clamped > 0 && this.state.phase === 'HOLDING') {
      this.setState(() => ({ phase: 'STRIKING', strikeProgress: clamped }))
    } else {
      this.setState(() => ({ strikeProgress: clamped }))
    }

    if (clamped >= 0.85) {
      this.triggerIgnition()
    }
  }

  cancelStrike() {
    if (this.state.phase === 'STRIKING') {
      this.setState(() => ({
        phase: 'HOLDING',
        strikeProgress: 0,
        hintText: 'Draw the head firmly across the striking strip.',
      }))
    }
  }

  triggerIgnition(): boolean {
    if (this.state.phase !== 'HOLDING' && this.state.phase !== 'STRIKING') {
      return false
    }

    // A valid strike consumes 1 match
    const newRemaining = this.state.matchesRemaining - 1
    const matchNum = 3 - newRemaining

    this.setState(() => ({
      phase: 'IGNITING',
      matchesRemaining: newRemaining,
      activeMatchNumber: matchNum,
      strikeProgress: 1,
      burnProgress: 0,
      hintText: 'The flame catches. Carry the light across the study.',
    }))

    // Transition from IGNITING to BURNING after catch & settle (~800ms)
    setTimeout(() => {
      if (this.state.phase === 'IGNITING') {
        this.setState(() => ({
          phase: 'BURNING',
          hintText: 'Explore the darkness. Discover what remains.',
        }))
        this.startBurnTimer()
      }
    }, 800)

    return true
  }

  setFlamePosition(pos: [number, number, number]) {
    this.state.flamePosition = pos

    // When BURNING, check proximity to botanical regions
    if (this.state.phase === 'BURNING') {
      this.checkProximityToDiscoveries(pos[0], pos[1])
    }
  }

  private checkProximityToDiscoveries(flameX: number, flameY: number) {
    // Generous detection on match 3
    const multiplier = this.state.activeMatchNumber >= 3 ? 1.35 : 1.0

    let newlyDiscovered = false
    const currentDiscoveries = { ...this.state.discoveries }

    for (const key of ['root', 'leaf', 'bloom'] as BotanicalRegionId[]) {
      const reg = BOTANICAL_REGIONS[key]
      const dx = flameX - reg.center[0]
      const dy = flameY - reg.center[1]
      const dist = Math.sqrt(dx * dx + dy * dy)
      const threshold = reg.radius * multiplier

      if (dist < threshold) {
        const item = currentDiscoveries[key]
        if (!item.discovered) {
          const increment = 0.04
          const newProgress = Math.min(1, item.progress + increment)
          const isComplete = newProgress >= 1

          currentDiscoveries[key] = {
            discovered: isComplete,
            progress: newProgress,
            revealedAt: isComplete ? Date.now() : item.revealedAt,
          }

          if (isComplete) {
            newlyDiscovered = true
          }
        }
      }
    }

    const totalCount = (currentDiscoveries.root.discovered ? 1 : 0) +
      (currentDiscoveries.leaf.discovered ? 1 : 0) +
      (currentDiscoveries.bloom.discovered ? 1 : 0)

    const allDiscovered = totalCount === 3

    if (newlyDiscovered || allDiscovered !== this.state.allDiscovered) {
      let hint = this.state.hintText
      if (newlyDiscovered) {
        if (totalCount === 1) hint = 'A fragment discovered. The ink awakens.'
        else if (totalCount === 2) hint = 'Two studies uncovered. One remains hidden.'
        else if (totalCount === 3) hint = 'The composition remembers. All three studies are found.'
      }

      this.setState(() => ({
        discoveries: currentDiscoveries,
        totalDiscoveriesCount: totalCount,
        allDiscovered,
        hintText: hint,
      }))

      if (allDiscovered) {
        // Trigger finale after a short pause
        setTimeout(() => {
          this.triggerFinalReveal()
        }, 1200)
      }
    }
  }

  private startBurnTimer() {
    this.stopBurnTimer()
    this.burnStartTimestamp = Date.now()
    const totalDurationMs = BURN_DURATION_SECONDS * 1000

    this.burnTimer = setInterval(() => {
      if (this.state.phase !== 'BURNING') {
        this.stopBurnTimer()
        return
      }

      const elapsed = Date.now() - (this.burnStartTimestamp || Date.now())
      const progress = Math.min(1, elapsed / totalDurationMs)

      this.setState(() => ({ burnProgress: progress }))

      if (progress >= 1) {
        this.stopBurnTimer()
        this.extinguishMatch()
      }
    }, 100)
  }

  private stopBurnTimer() {
    if (this.burnTimer) {
      clearInterval(this.burnTimer)
      this.burnTimer = null
    }
  }

  extinguishMatch() {
    this.stopBurnTimer()

    this.setState(() => ({
      phase: 'EXTINGUISHING',
      hintText: 'The flame flickers out, leaving ember and smoke.',
    }))

    setTimeout(() => {
      // Check if we should reveal the finale (if all 3 found or if no matches left)
      if (this.state.allDiscovered) {
        this.triggerFinalReveal()
      } else if (this.state.matchesRemaining <= 0) {
        // 3 matches used, anti-softlock ensures the artwork reveals the whole garden
        this.setState(() => ({
          discoveries: {
            root: { discovered: true, progress: 1, revealedAt: Date.now() },
            leaf: { discovered: true, progress: 1, revealedAt: Date.now() },
            bloom: { discovered: true, progress: 1, revealedAt: Date.now() },
          },
          totalDiscoveriesCount: 3,
          allDiscovered: true,
        }))
        this.triggerFinalReveal()
      } else {
        // More matches remaining
        this.setState(() => ({
          phase: 'READY_NEXT',
          burnProgress: 0,
          strikeProgress: 0,
          hintText: `Match extinguished. ${this.state.matchesRemaining} match${this.state.matchesRemaining > 1 ? 'es' : ''} left in the box.`,
        }))
      }
    }, 1500)
  }

  triggerFinalReveal() {
    if (this.state.phase === 'FINAL_REVEAL' || this.state.phase === 'COMPLETE') return

    this.stopBurnTimer()

    this.setState(() => ({
      phase: 'FINAL_REVEAL',
      allDiscovered: true,
      hintText: 'The darkness softens. The night kept a garden.',
    }))

    setTimeout(() => {
      this.setState(() => ({
        phase: 'COMPLETE',
        hintText: '',
      }))
    }, 3800)
  }

  resetExperience() {
    this.stopBurnTimer()
    this.state = createInitialState()
    this.state.phase = 'READY'
    this.state.hintText = 'Take a match. Strike a light.'
    this.notify()
  }

  toggleMute(): boolean {
    const nextMuted = !this.state.isMuted
    this.setState(() => ({ isMuted: nextMuted }))
    return nextMuted
  }

  setReducedMotion(enabled: boolean) {
    this.setState(() => ({ reducedMotion: enabled }))
  }
}

export const experienceStore = new ExperienceStore()

export function useExperienceStore(): ExperienceState {
  return useSyncExternalStore(
    cb => experienceStore.subscribe(cb),
    () => experienceStore.getState(),
    () => experienceStore.getState()
  )
}
