// Short, synthesized material sounds. The context is opened by a user gesture.
class SoundEngine {
  private context: AudioContext | null = null
  private output: GainNode | null = null
  private noise: AudioBuffer | null = null
  private muted = false
  private lastScrape = -Infinity
  private voices = new Set<AudioScheduledSourceNode>()
  private crackle: ReturnType<typeof setInterval> | null = null

  unlock() {
    if (this.muted) return
    try {
      if (!this.context) {
        const Context = window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Context) return
        this.context = new Context()
        this.output = this.context.createGain()
        this.output.connect(this.context.destination)
        this.noise = this.context.createBuffer(1, Math.ceil(this.context.sampleRate * 0.5), this.context.sampleRate)
        const samples = this.noise.getChannelData(0)
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      }
      if (this.context.state !== 'running') void this.context.resume().catch(() => {})
    } catch {
      // Visual interaction is independent of audio availability.
    }
  }

  private voice(source: AudioScheduledSourceNode, filter: AudioNode, level: number, length: number, attack: number, delay = 0) {
    if (!this.context || !this.output) return
    if (this.voices.size >= 16) {
      const oldest = this.voices.values().next().value
      if (oldest) {
        oldest.stop()
        this.voices.delete(oldest)
      }
    }
    const start = this.context.currentTime + delay
    const gain = this.context.createGain()
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.linearRampToValueAtTime(level, start + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    source.connect(filter)
    if (source !== filter) filter.connect(gain)
    gain.connect(this.output)
    source.onended = () => {
      this.voices.delete(source)
      source.disconnect()
      if (source !== filter) filter.disconnect()
      gain.disconnect()
    }
    this.voices.add(source)
    source.start(start)
    source.stop(start + length + 0.01)
  }

  private tone(from: number, to: number, gain: number, length: number, delay = 0, type: OscillatorType = 'sine') {
    if (!this.context || !this.output || this.muted || document.hidden) return
    const start = this.context.currentTime + delay
    const osc = this.context.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(from, start)
    osc.frequency.exponentialRampToValueAtTime(to, start + length)
    const filter = this.context.createBiquadFilter()
    filter.frequency.value = 2400
    this.voice(osc, filter, gain, length, 0.008, delay)
  }

  private brush(from: number, to: number, gain: number, length: number, attack: number, delay = 0) {
    if (!this.context || !this.output || !this.noise || this.muted || document.hidden) return
    const start = this.context.currentTime + delay
    const noise = this.context.createBufferSource()
    noise.buffer = this.noise
    const filter = this.context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 0.95
    filter.frequency.setValueAtTime(from, start)
    filter.frequency.exponentialRampToValueAtTime(to, start + length)
    this.voice(noise, filter, gain, length, attack, delay)
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (muted) this.silence()
    else this.unlock()
  }

  playPickup() {
    this.tone(220, 83, 0.1, 0.095, 0, 'triangle')
    this.brush(2600, 590, 0.085, 0.085, 0.008)
  }

  playStrikeFriction(strength: number) {
    if (!this.context || this.context.currentTime - this.lastScrape < 0.07) return
    this.lastScrape = this.context.currentTime
    this.brush(1950 + strength * 1300, 890, 0.12 + strength * 0.09, 0.099, 0.009)
  }

  playIgnition() {
    this.brush(3700, 370, 0.21, 0.27, 0.016)
    this.tone(112, 46, 0.09, 0.22, 0.025)
    this.startCrackle()
  }

  startCrackle() {
    if (!this.context || this.muted || this.crackle || document.hidden) return
    this.crackle = setInterval(() => {
      if (Math.random() < 0.46) this.brush(1100 + Math.random() * 2300, 590, 0.025, 0.037, 0.003)
    }, 183)
  }

  private stopCrackle() {
    if (this.crackle) clearInterval(this.crackle)
    this.crackle = null
  }

  playDiscoveryChime() {
    this.tone(396, 395, 0.043, 0.64)
    this.tone(594, 594, 0.021, 0.76, 0.063)
  }

  playExtinction() {
    this.stopCrackle()
    this.brush(1150, 300, 0.08, 0.22, 0.018)
  }

  playFinale(complete: boolean) {
    this.stopCrackle()
    if (!complete) {
      this.tone(196, 191, .031, .74, .2)
      return
    }
    this.tone(196, 196, 0.055, 0.96, 0.17)
    this.tone(294, 294, 0.042, 0.95, 0.28)
    this.tone(440, 440, 0.026, 0.8, 0.42)
  }

  silence() {
    this.stopCrackle()
    this.lastScrape = -Infinity
    for (const voice of this.voices) voice.stop()
    this.voices.clear()
  }
}

export const soundEngine = new SoundEngine()
