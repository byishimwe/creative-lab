/**
 * Audio Engine for ONE MATCH
 * 100% synthesized with Web Audio API.
 * Zero external audio files, zero 404s, fully responsive to interactions.
 */

class SoundEngine {
  private ctx: AudioContext | null = null
  private isMuted: boolean = false
  private crackleInterval: ReturnType<typeof setInterval> | null = null

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  setMuted(muted: boolean) {
    this.isMuted = muted
    if (muted) {
      this.stopCrackle()
    }
  }

  // 1. Match Pickup (soft wood click)
  playPickup() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(140, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.08)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(350, ctx.currentTime)

    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.09)
  }

  // 2. Strike Friction (dry textured friction sound)
  playStrikeFriction(intensity = 0.5) {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    // Noise buffer
    const bufferSize = ctx.sampleRate * 0.12
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.7))
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1800 + intensity * 600, ctx.currentTime)
    filter.Q.setValueAtTime(2.5, ctx.currentTime)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.12 * Math.min(1, intensity + 0.2), ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    noise.start()
  }

  // 3. Ignition Catch (satisfying warm burst)
  playIgnition() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime

    // Low thump (flame expansion)
    const subOsc = ctx.createOscillator()
    const subGain = ctx.createGain()
    subOsc.type = 'sine'
    subOsc.frequency.setValueAtTime(110, now)
    subOsc.frequency.exponentialRampToValueAtTime(32, now + 0.35)
    subGain.gain.setValueAtTime(0.22, now)
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35)

    subOsc.connect(subGain)
    subGain.connect(ctx.destination)
    subOsc.start(now)
    subOsc.stop(now + 0.36)

    // Air rush / flare
    const bufferSize = Math.floor(ctx.sampleRate * 0.4)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(400, now)
    filter.frequency.exponentialRampToValueAtTime(1200, now + 0.15)
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.4)
    filter.Q.setValueAtTime(1.8, now)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.01, now)
    noiseGain.gain.linearRampToValueAtTime(0.18, now + 0.08)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(ctx.destination)

    noise.start(now)

    // Start subtle crackle loop
    this.startCrackle()
  }

  // 4. Subtle Flame Crackle Loop
  startCrackle() {
    this.stopCrackle()
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    this.crackleInterval = setInterval(() => {
      if (this.isMuted || !this.ctx) return
      // Random sporadic micro-pops
      if (Math.random() < 0.28) {
        this.triggerMicroCrackle()
      }
    }, 180)
  }

  private triggerMicroCrackle() {
    const ctx = this.getContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    osc.type = 'sine'
    const freq = 600 + Math.random() * 1400
    osc.frequency.setValueAtTime(freq, now)

    filter.type = 'highpass'
    filter.frequency.setValueAtTime(800, now)

    gain.gain.setValueAtTime(0.012 + Math.random() * 0.018, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.05)
  }

  stopCrackle() {
    if (this.crackleInterval) {
      clearInterval(this.crackleInterval)
      this.crackleInterval = null
    }
  }

  // 5. Discovery Chime (warm, subtle harmonic resonance)
  playDiscoveryChime() {
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    // Chord frequencies: D4, F#4, A4, E5 (warm, mysterious antique chord)
    const freqs = [293.66, 369.99, 440.0, 659.25]

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)

      const startGain = 0.035 / (idx * 0.5 + 1)
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(startGain, now + 0.08 + idx * 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8 + idx * 0.2)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 2.2)
    })
  }

  // 6. Extinction Puff
  playExtinction() {
    this.stopCrackle()
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    const bufferSize = Math.floor(ctx.sampleRate * 0.25)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4))
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1400, now)
    filter.frequency.exponentialRampToValueAtTime(250, now + 0.25)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    noise.start(now)
  }

  // 7. Finale Ambient Swell
  playFinaleSwell() {
    this.stopCrackle()
    if (this.isMuted) return
    const ctx = this.getContext()
    if (!ctx) return

    const now = ctx.currentTime
    // Warm harmonic pad: low D2 drone, A3, D4, F#4, C#5
    const freqs = [73.42, 220.0, 293.66, 369.99, 554.37]

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = idx === 0 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq, now)

      const targetGain = idx === 0 ? 0.08 : 0.03
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(targetGain, now + 1.2 + idx * 0.2)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 6.0)
    })
  }

  dispose() {
    this.stopCrackle()
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {})
      this.ctx = null
    }
  }
}

export const soundEngine = new SoundEngine()
