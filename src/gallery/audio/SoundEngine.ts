const STORAGE_KEY = 'creative-lab:sanctuary-sound'

export class SoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private droneGain: GainNode | null = null
  private droneFilter: BiquadFilterNode | null = null
  private oscPrimary: OscillatorNode | null = null
  private oscDetuned: OscillatorNode | null = null
  private oscFifth: OscillatorNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private enabled = false
  private currentFreqHz = 65.41
  private lastHoverAt = 0

  constructor() {
    // Always begin muted on page load to honor browser autoplay policies cleanly.
    this.enabled = false
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public hasExplicitMutePreference(): boolean {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'muted'
    } catch {
      return false
    }
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.mute(true)
    } else {
      this.enableFromGesture(true)
    }
    return this.enabled
  }

  public enableFromGesture(persistPreference = true): void {
    try {
      this.ensureGraph()
      if (!this.ctx || !this.masterGain || !this.droneGain) return
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume()
      }
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setTargetAtTime(1, now, 0.08)
      this.droneGain.gain.cancelScheduledValues(now)
      this.droneGain.gain.setTargetAtTime(0.042, now, 0.45)
      this.enabled = true
      if (persistPreference) {
        try {
          window.localStorage.setItem(STORAGE_KEY, 'enabled')
        } catch {
          // Ignore storage quota / privacy mode blocks
        }
      }
    } catch {
      this.enabled = false
    }
  }

  public unlockIfNotMuted(): void {
    if (this.enabled || this.hasExplicitMutePreference()) return
    this.enableFromGesture(false)
  }

  public mute(persistPreference = true): void {
    this.enabled = false
    try {
      if (this.ctx && this.droneGain && this.masterGain) {
        const now = this.ctx.currentTime
        this.droneGain.gain.cancelScheduledValues(now)
        this.droneGain.gain.setTargetAtTime(0, now, 0.14)
        this.masterGain.gain.cancelScheduledValues(now)
        this.masterGain.gain.setTargetAtTime(0, now, 0.14)
      }
      if (persistPreference) {
        try {
          window.localStorage.setItem(STORAGE_KEY, 'muted')
        } catch {
          // Ignore storage blocks
        }
      }
    } catch {
      // Ignore Web Audio teardown edge cases
    }
  }

  public setStudyFrequency(hz: number): void {
    this.currentFreqHz = hz
    try {
      if (!this.ctx || !this.oscPrimary || !this.oscDetuned || !this.oscFifth) return
      const now = this.ctx.currentTime
      this.oscPrimary.frequency.cancelScheduledValues(now)
      this.oscDetuned.frequency.cancelScheduledValues(now)
      this.oscFifth.frequency.cancelScheduledValues(now)

      this.oscPrimary.frequency.setTargetAtTime(hz, now, 0.35)
      this.oscDetuned.frequency.setTargetAtTime(hz * 1.0042, now, 0.35)
      this.oscFifth.frequency.setTargetAtTime(hz * 1.498, now, 0.35)
      if (this.droneFilter) {
        const filterCutoff = Math.max(190, Math.min(280, hz * 3.2))
        this.droneFilter.frequency.setTargetAtTime(filterCutoff, now, 0.45)
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  public playHoverTick(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const nowMs = performance.now()
    if (nowMs - this.lastHoverAt < 75) return
    this.lastHoverAt = nowMs

    try {
      const now = this.ctx.currentTime
      const osc = this.ctx.createOscillator()
      const filter = this.ctx.createBiquadFilter()
      const gain = this.ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(1760, now)
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.042)

      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1600, now)
      filter.Q.setValueAtTime(4.5, now)

      // ~ -28dB ultra-soft resonance
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.036, now + 0.005)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)

      osc.start(now)
      osc.stop(now + 0.055)
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  public playAirSwell(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return
    try {
      const now = this.ctx.currentTime
      const src = this.ctx.createBufferSource()
      src.buffer = this.noiseBuffer

      const filter = this.ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(120, now)
      filter.frequency.exponentialRampToValueAtTime(340, now + 0.11)
      filter.frequency.exponentialRampToValueAtTime(95, now + 0.24)
      filter.Q.setValueAtTime(1.1, now)

      const gain = this.ctx.createGain()
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)

      src.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)

      src.start(now)
      src.stop(now + 0.27)
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  public playApertureCut(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return
    try {
      const now = this.ctx.currentTime

      // Crisp 180ms analog shutter noise sweep
      const noise = this.ctx.createBufferSource()
      noise.buffer = this.noiseBuffer

      const filter = this.ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1400, now)
      filter.frequency.exponentialRampToValueAtTime(190, now + 0.18)
      filter.Q.setValueAtTime(1.6, now)

      const noiseGain = this.ctx.createGain()
      noiseGain.gain.setValueAtTime(0.0001, now)
      noiseGain.gain.exponentialRampToValueAtTime(0.06, now + 0.015)
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.185)

      noise.connect(filter)
      filter.connect(noiseGain)
      noiseGain.connect(this.masterGain)

      noise.start(now)
      noise.stop(now + 0.2)

      // Subtle low optical thump
      const sub = this.ctx.createOscillator()
      const subGain = this.ctx.createGain()
      sub.type = 'sine'
      sub.frequency.setValueAtTime(115, now)
      sub.frequency.exponentialRampToValueAtTime(48, now + 0.14)

      subGain.gain.setValueAtTime(0.0001, now)
      subGain.gain.exponentialRampToValueAtTime(0.05, now + 0.012)
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)

      sub.connect(subGain)
      subGain.connect(this.masterGain)
      sub.start(now)
      sub.stop(now + 0.17)
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  public dispose(): void {
    try {
      this.oscPrimary?.stop()
      this.oscDetuned?.stop()
      this.oscFifth?.stop()
      void this.ctx?.close()
    } catch {
      // Ignore cleanup errors
    } finally {
      this.ctx = null
      this.masterGain = null
      this.droneGain = null
      this.droneFilter = null
      this.oscPrimary = null
      this.oscDetuned = null
      this.oscFifth = null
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

    const droneFilter = ctx.createBiquadFilter()
    droneFilter.type = 'lowpass'
    droneFilter.frequency.value = 235
    droneFilter.Q.value = 0.85

    const droneGain = ctx.createGain()
    droneGain.gain.value = 0

    const oscPrimary = ctx.createOscillator()
    oscPrimary.type = 'sine'
    oscPrimary.frequency.value = this.currentFreqHz

    const oscDetuned = ctx.createOscillator()
    oscDetuned.type = 'triangle'
    oscDetuned.frequency.value = this.currentFreqHz * 1.0042

    const oscFifth = ctx.createOscillator()
    oscFifth.type = 'sine'
    oscFifth.frequency.value = this.currentFreqHz * 1.498

    const fifthGain = ctx.createGain()
    fifthGain.gain.value = 0.28

    const detunedGain = ctx.createGain()
    detunedGain.gain.value = 0.42

    oscPrimary.connect(droneFilter)
    oscDetuned.connect(detunedGain)
    detunedGain.connect(droneFilter)
    oscFifth.connect(fifthGain)
    fifthGain.connect(droneFilter)

    droneFilter.connect(droneGain)
    droneGain.connect(masterGain)

    oscPrimary.start()
    oscDetuned.start()
    oscFifth.start()

    // Reusable 0.5s soft noise buffer for swells and shutter cuts
    const sampleCount = Math.floor(ctx.sampleRate * 0.5)
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.65
    }

    this.ctx = ctx
    this.masterGain = masterGain
    this.droneFilter = droneFilter
    this.droneGain = droneGain
    this.oscPrimary = oscPrimary
    this.oscDetuned = oscDetuned
    this.oscFifth = oscFifth
    this.noiseBuffer = buffer
  }
}
