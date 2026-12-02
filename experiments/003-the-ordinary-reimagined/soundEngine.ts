/**
 * Procedural Web Audio API Sound Engine (Opt-In Only)
 *
 * - Defaults to muted / off (zero autoplay)
 * - Soft low-pass warm room tone during Intro / Monologues / Outro
 * - Subtle low-frequency tension swell dynamically modulated by distortionEngine.smoothedInstability
 * - Crisp, restrained low-end architectural release at Breaking Point
 * - Complete silence during Monologue Two Question 04 (Scene 25)
 * - Warm harmonic bloom as ExtraordinaryWebsite emerges
 */

class SoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private ambientFilter: BiquadFilterNode | null = null
  private ambientGain: GainNode | null = null
  private tensionOsc: OscillatorNode | null = null
  private tensionGain: GainNode | null = null
  private enabled = false
  private listeners = new Set<(enabled: boolean) => void>()

  isEnabled(): boolean {
    return this.enabled
  }

  subscribe(fn: (enabled: boolean) => void): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private notify() {
    for (const fn of this.listeners) fn(this.enabled)
  }

  private ensureContext() {
    if (this.ctx || typeof window === 'undefined') return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    // Warm room tone (sub-bass + low-pass filtered sine/triangle)
    const ambFilter = ctx.createBiquadFilter()
    ambFilter.type = 'lowpass'
    ambFilter.frequency.value = 180

    const ambGain = ctx.createGain()
    ambGain.gain.value = 0.05

    const ambOsc = ctx.createOscillator()
    ambOsc.type = 'sine'
    ambOsc.frequency.value = 65.41 // C2 warm fundamental
    ambOsc.connect(ambFilter)
    ambFilter.connect(ambGain)
    ambGain.connect(master)
    ambOsc.start()

    // Tension drone (modulated by distortion instability)
    const tensGain = ctx.createGain()
    tensGain.gain.value = 0

    const tensOsc = ctx.createOscillator()
    tensOsc.type = 'triangle'
    tensOsc.frequency.value = 48.99 // G1 low pressure
    const tensFilter = ctx.createBiquadFilter()
    tensFilter.type = 'lowpass'
    tensFilter.frequency.value = 140
    tensOsc.connect(tensFilter)
    tensFilter.connect(tensGain)
    tensGain.connect(master)
    tensOsc.start()

    this.ctx = ctx
    this.masterGain = master
    this.ambientFilter = ambFilter
    this.ambientGain = ambGain
    this.tensionOsc = tensOsc
    this.tensionGain = tensGain
  }

  setEnabled(next: boolean) {
    this.enabled = next
    if (next) {
      this.ensureContext()
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume()
      }
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.6, this.ctx.currentTime, 0.25)
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15)
    }
    this.notify()
  }

  toggle() {
    this.setEnabled(!this.enabled)
  }

  /** Modulate room tone & tension by narrative state and instability (zero allocations) */
  updateState(state: string, instability: number, silenceForQ4 = false) {
    if (!this.enabled || !this.ctx || !this.ambientGain || !this.tensionGain || !this.ambientFilter) {
      return
    }
    const now = this.ctx.currentTime

    if (silenceForQ4) {
      this.ambientGain.gain.setTargetAtTime(0, now, 0.18)
      this.tensionGain.gain.setTargetAtTime(0, now, 0.12)
      return
    }

    if (state === 'distortion') {
      this.ambientGain.gain.setTargetAtTime(0.035, now, 0.2)
      this.tensionGain.gain.setTargetAtTime(Math.min(0.11, instability * 0.11), now, 0.12)
      if (this.tensionOsc) {
        this.tensionOsc.frequency.setTargetAtTime(49 + instability * 14, now, 0.15)
      }
    } else if (state === 'extraordinary-reveal' || state === 'final') {
      this.ambientGain.gain.setTargetAtTime(0.075, now, 0.4)
      this.ambientFilter.frequency.setTargetAtTime(260, now, 0.4)
      this.tensionGain.gain.setTargetAtTime(0, now, 0.25)
    } else {
      this.ambientGain.gain.setTargetAtTime(0.045, now, 0.3)
      this.ambientFilter.frequency.setTargetAtTime(175, now, 0.3)
      this.tensionGain.gain.setTargetAtTime(0, now, 0.2)
    }
  }

  /** Crisp, restrained low-end architectural release at Breaking Point */
  playBreakingCue() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(110, now)
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.55)
    gain.gain.setValueAtTime(0.18, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65)
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.7)
  }

  /** Warm harmonic bloom as ExtraordinaryWebsite emerges */
  playExtraordinaryBloom() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const notes = [130.81, 196.0, 246.94] // C3, G3, B3 warm maj7
    for (const freq of notes) {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(0.032, now + 0.6)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4)
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now)
      osc.stop(now + 2.5)
    }
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend()
    }
  }

  resumeIfEnabled() {
    if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
  }

  reset() {
    if (this.ctx && this.tensionGain) {
      this.tensionGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08)
    }
  }
}

export const soundEngine = new SoundEngine()
