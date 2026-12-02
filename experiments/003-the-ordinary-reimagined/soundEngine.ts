/**
 * Cinema-Grade Procedural Web Audio API Sound Engine (Opt-In Only)
 *
 * - Defaults to muted / off (zero autoplay)
 * - Looping 3s synthesized pink/brown noise room air routed through LFO-modulated low-pass filter
 * - Soft harmonic fifth bed (C2 65.41Hz + G2 98.00Hz) with warm low-pass opening in Extraordinary
 * - Scroll-tension resonance modulated by distortionEngine.smoothedInstability
 * - Layered low-end sub-drop + filtered noise air-release at Breaking Point
 * - Complete silence during Monologue Two Question 04 (Scene 25)
 * - Slow-attack C-maj9 harmonic bloom (C3, G3, B3, D4) as ExtraordinaryWebsite emerges
 */

class SoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private airGain: GainNode | null = null
  private bedFilter: BiquadFilterNode | null = null
  private bedGain: GainNode | null = null
  private tensionOsc: OscillatorNode | null = null
  private tensionFilter: BiquadFilterNode | null = null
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

  private createNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let b0 = 0
    let b1 = 0
    let b2 = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99765 * b0 + white * 0.099046
      b1 = 0.963 * b1 + white * 0.2965164
      b2 = 0.57 * b2 + white * 1.0526913
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08
    }
    return buffer
  }

  private ensureContext() {
    if (this.ctx || typeof window === 'undefined') return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    // 1. Warm analog room air (3s pink/brown noise + LFO-modulated 200Hz low-pass)
    const airSrc = ctx.createBufferSource()
    airSrc.buffer = this.createNoiseBuffer(ctx, 3)
    airSrc.loop = true

    const airFilter = ctx.createBiquadFilter()
    airFilter.type = 'lowpass'
    airFilter.frequency.value = 200

    const lfo = ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.12
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 35
    lfo.connect(lfoGain)
    lfoGain.connect(airFilter.frequency)
    lfo.start()

    const airGain = ctx.createGain()
    airGain.gain.value = 0.055
    airSrc.connect(airFilter)
    airFilter.connect(airGain)
    airGain.connect(master)
    airSrc.start()

    // 2. Soft harmonic fifth bed (C2 65.41Hz + G2 98.00Hz)
    const bedFilter = ctx.createBiquadFilter()
    bedFilter.type = 'lowpass'
    bedFilter.frequency.value = 160

    const bedGain = ctx.createGain()
    bedGain.gain.value = 0.022
    bedFilter.connect(bedGain)
    bedGain.connect(master)

    for (const [freq, detune] of [
      [65.41, -3],
      [98.0, 3],
    ] as const) {
      const osc = ctx.createOscillator()
      osc.type = 'triangle'
      osc.frequency.value = freq
      osc.detune.value = detune
      osc.connect(bedFilter)
      osc.start()
    }

    // 3. Scroll-tension resonance (55Hz -> 72Hz + rising Q)
    const tensFilter = ctx.createBiquadFilter()
    tensFilter.type = 'lowpass'
    tensFilter.frequency.value = 140
    tensFilter.Q.value = 1.2

    const tensGain = ctx.createGain()
    tensGain.gain.value = 0

    const tensOsc = ctx.createOscillator()
    tensOsc.type = 'triangle'
    tensOsc.frequency.value = 55
    tensOsc.connect(tensFilter)
    tensFilter.connect(tensGain)
    tensGain.connect(master)
    tensOsc.start()

    this.ctx = ctx
    this.masterGain = master
    this.airGain = airGain
    this.bedFilter = bedFilter
    this.bedGain = bedGain
    this.tensionOsc = tensOsc
    this.tensionFilter = tensFilter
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
        this.masterGain.gain.setTargetAtTime(0.65, this.ctx.currentTime, 0.25)
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15)
    }
    this.notify()
  }

  toggle() {
    this.setEnabled(!this.enabled)
  }

  /** Modulate room air, harmonic bed, & tension by state and instability */
  updateState(state: string, instability: number, silenceForQ4 = false) {
    if (
      !this.enabled ||
      !this.ctx ||
      !this.airGain ||
      !this.bedGain ||
      !this.bedFilter ||
      !this.tensionGain
    ) {
      return
    }
    const now = this.ctx.currentTime

    if (silenceForQ4) {
      this.airGain.gain.setTargetAtTime(0, now, 0.16)
      this.bedGain.gain.setTargetAtTime(0, now, 0.16)
      this.tensionGain.gain.setTargetAtTime(0, now, 0.16)
      return
    }

    if (state === 'distortion') {
      this.airGain.gain.setTargetAtTime(0.04, now, 0.2)
      this.bedGain.gain.setTargetAtTime(0.018, now, 0.2)
      this.bedFilter.frequency.setTargetAtTime(160, now, 0.2)
      this.tensionGain.gain.setTargetAtTime(Math.min(0.095, instability * 0.095), now, 0.12)
      if (this.tensionOsc) {
        this.tensionOsc.frequency.setTargetAtTime(55 + instability * 17, now, 0.15)
      }
      if (this.tensionFilter) {
        this.tensionFilter.Q.setTargetAtTime(1.2 + instability * 4.5, now, 0.15)
      }
    } else if (state === 'extraordinary-reveal' || state === 'final') {
      this.airGain.gain.setTargetAtTime(0.055, now, 0.4)
      this.bedGain.gain.setTargetAtTime(0.032, now, 0.4)
      this.bedFilter.frequency.setTargetAtTime(340, now, 0.45)
      this.tensionGain.gain.setTargetAtTime(0, now, 0.25)
    } else {
      this.airGain.gain.setTargetAtTime(0.055, now, 0.3)
      this.bedGain.gain.setTargetAtTime(0.022, now, 0.3)
      this.bedFilter.frequency.setTargetAtTime(160, now, 0.3)
      this.tensionGain.gain.setTargetAtTime(0, now, 0.2)
    }
  }

  /** Layered low sub-drop (110Hz -> 34Hz) + brief filtered noise air-release */
  playBreakingCue() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    const oscGain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(110, now)
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.55)
    oscGain.gain.setValueAtTime(0.2, now)
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65)
    osc.connect(oscGain)
    oscGain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 0.7)

    const air = this.ctx.createBufferSource()
    air.buffer = this.createNoiseBuffer(this.ctx, 0.6)
    const airFilter = this.ctx.createBiquadFilter()
    airFilter.type = 'bandpass'
    airFilter.frequency.setValueAtTime(420, now)
    airFilter.frequency.exponentialRampToValueAtTime(120, now + 0.45)
    const airGain = this.ctx.createGain()
    airGain.gain.setValueAtTime(0.14, now)
    airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)
    air.connect(airFilter)
    airFilter.connect(airGain)
    airGain.connect(this.masterGain)
    air.start(now)
    air.stop(now + 0.5)
  }

  /** Warm, slow-attack C-maj9 harmonic bloom (C3, G3, B3, D4) */
  playExtraordinaryBloom() {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    const lp = this.ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 900
    lp.connect(this.masterGain)

    const notes = [130.81, 196.0, 246.94, 293.66] // C3, G3, B3, D4
    notes.forEach((freq, idx) => {
      if (!this.ctx) return
      const start = now + idx * 0.09
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(0.028, start + 0.55)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.8)
      osc.connect(gain)
      gain.connect(lp)
      osc.start(start)
      osc.stop(start + 2.9)
    })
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
