const STORAGE_KEY = 'creative-lab:horizon-sound'

export class SoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private padGain: GainNode | null = null
  private padFilter: BiquadFilterNode | null = null
  private oscPrimary: OscillatorNode | null = null
  private oscDetuned: OscillatorNode | null = null
  private oscFifth: OscillatorNode | null = null
  private shimmerSource: AudioBufferSourceNode | null = null
  private shimmerGain: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private enabled = false
  private currentFreqHz = 110.0
  private lastHoverAt = 0

  constructor() {
    this.enabled = false
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.mute()
    } else {
      this.enableFromGesture()
    }
    return this.enabled
  }

  public enableFromGesture(): void {
    try {
      this.ensureGraph()
      if (!this.ctx || !this.masterGain || !this.padGain || !this.shimmerGain) return
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume()
      }
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setTargetAtTime(1, now, 0.08)
      this.padGain.gain.cancelScheduledValues(now)
      this.padGain.gain.setTargetAtTime(0.032, now, 0.55)
      this.shimmerGain.gain.cancelScheduledValues(now)
      this.shimmerGain.gain.setTargetAtTime(0.014, now, 0.65)
      this.enabled = true
      try {
        window.localStorage.setItem(STORAGE_KEY, 'enabled')
      } catch {
        // Ignore storage errors
      }
    } catch {
      this.enabled = false
    }
  }

  public mute(): void {
    this.enabled = false
    try {
      if (this.ctx && this.padGain && this.shimmerGain && this.masterGain) {
        const now = this.ctx.currentTime
        this.padGain.gain.cancelScheduledValues(now)
        this.padGain.gain.setTargetAtTime(0, now, 0.14)
        this.shimmerGain.gain.cancelScheduledValues(now)
        this.shimmerGain.gain.setTargetAtTime(0, now, 0.14)
        this.masterGain.gain.cancelScheduledValues(now)
        this.masterGain.gain.setTargetAtTime(0, now, 0.14)
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, 'muted')
      } catch {
        // Ignore storage errors
      }
    } catch {
      // Ignore Web Audio teardown errors
    }
  }

  public setStudyFrequency(hz: number): void {
    this.currentFreqHz = hz
    try {
      if (!this.ctx || !this.oscPrimary || !this.oscDetuned || !this.oscFifth) return
      const now = this.ctx.currentTime
      this.oscPrimary.frequency.setTargetAtTime(hz, now, 0.4)
      this.oscDetuned.frequency.setTargetAtTime(hz * 1.003, now, 0.4)
      this.oscFifth.frequency.setTargetAtTime(hz * 1.498, now, 0.4)
      if (this.padFilter) {
        this.padFilter.frequency.setTargetAtTime(Math.max(220, Math.min(340, hz * 2.6)), now, 0.45)
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  public playWaterRipple(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      const base = 520 + Math.random() * 140
      osc.frequency.setValueAtTime(base, now)
      osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.08)
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.28)

      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.028, now + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3)

      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now)
      osc.stop(now + 0.32)
    } catch {
      // Ignore transient errors
    }
  }

  public playHoverTick(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const nowMs = performance.now()
    if (nowMs - this.lastHoverAt < 90) return
    this.lastHoverAt = nowMs

    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, now)
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.06)

      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.018, now + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07)

      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.start(now)
      osc.stop(now + 0.08)
    } catch {
      // Ignore transient errors
    }
  }

  public playTransitionMist(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return
    try {
      const now = this.ctx.currentTime
      const src = this.ctx.createBufferSource()
      src.buffer = this.noiseBuffer

      const filter = this.ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(340, now)
      filter.frequency.exponentialRampToValueAtTime(620, now + 0.18)
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.42)
      filter.Q.setValueAtTime(1.2, now)

      const gain = this.ctx.createGain()
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.03, now + 0.14)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44)

      src.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      src.start(now)
      src.stop(now + 0.46)
    } catch {
      // Ignore transient errors
    }
  }

  public dispose(): void {
    try {
      this.oscPrimary?.stop()
      this.oscDetuned?.stop()
      this.oscFifth?.stop()
      this.shimmerSource?.stop()
      void this.ctx?.close()
    } catch {
      // Ignore cleanup errors
    } finally {
      this.ctx = null
      this.masterGain = null
      this.padGain = null
      this.padFilter = null
      this.oscPrimary = null
      this.oscDetuned = null
      this.oscFifth = null
      this.shimmerSource = null
      this.shimmerGain = null
      this.noiseBuffer = null
    }
  }

  private ensureGraph(): void {
    if (this.ctx) return
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const masterGain = ctx.createGain()
    masterGain.gain.value = 0
    masterGain.connect(ctx.destination)

    const padFilter = ctx.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.value = 280
    padFilter.Q.value = 0.7

    const padGain = ctx.createGain()
    padGain.gain.value = 0

    const oscPrimary = ctx.createOscillator()
    oscPrimary.type = 'sine'
    oscPrimary.frequency.value = this.currentFreqHz

    const oscDetuned = ctx.createOscillator()
    oscDetuned.type = 'triangle'
    oscDetuned.frequency.value = this.currentFreqHz * 1.003

    const oscFifth = ctx.createOscillator()
    oscFifth.type = 'sine'
    oscFifth.frequency.value = this.currentFreqHz * 1.498

    const detunedGain = ctx.createGain()
    detunedGain.gain.value = 0.25

    const fifthGain = ctx.createGain()
    fifthGain.gain.value = 0.22

    oscPrimary.connect(padFilter)
    oscDetuned.connect(detunedGain)
    detunedGain.connect(padFilter)
    oscFifth.connect(fifthGain)
    fifthGain.connect(padFilter)
    padFilter.connect(padGain)
    padGain.connect(masterGain)

    oscPrimary.start()
    oscDetuned.start()
    oscFifth.start()

    // Soft filtered water-shimmer loop
    const sampleCount = Math.floor(ctx.sampleRate * 2.0)
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < sampleCount; i += 1) {
      const white = Math.random() * 2 - 1
      last = (last + 0.03 * white) / 1.03
      data[i] = last * 1.6
    }

    const shimmerSource = ctx.createBufferSource()
    shimmerSource.buffer = buffer
    shimmerSource.loop = true

    const shimmerFilter = ctx.createBiquadFilter()
    shimmerFilter.type = 'bandpass'
    shimmerFilter.frequency.value = 540
    shimmerFilter.Q.value = 0.9

    const shimmerGain = ctx.createGain()
    shimmerGain.gain.value = 0

    shimmerSource.connect(shimmerFilter)
    shimmerFilter.connect(shimmerGain)
    shimmerGain.connect(masterGain)
    shimmerSource.start()

    this.ctx = ctx
    this.masterGain = masterGain
    this.padFilter = padFilter
    this.padGain = padGain
    this.oscPrimary = oscPrimary
    this.oscDetuned = oscDetuned
    this.oscFifth = oscFifth
    this.shimmerSource = shimmerSource
    this.shimmerGain = shimmerGain
    this.noiseBuffer = buffer
  }
}
