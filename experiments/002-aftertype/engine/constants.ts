export const PALETTE = {
  background: '#090A0A',
  primary: '#F3F1EA',
  secondary: '#A4A5A0',
  muted: '#676A68',
  accent: '#D8C9AD',
} as const

export const SIMULATION_CONFIG = {
  desktopParticleCount: 14000,
  mobileParticleCount: 6500,
  minParticleCount: 4000,
  maxParticleCount: 16000,

  // Dynamics: Balanced for dramatic, expressive distortion and satisfying ~0.8s recovery
  springStiffness: 52.0,
  damping: 9.8,

  // Hover: Smooth, perceptible wake through letters
  hoverRadiusRatio: 0.16,
  hoverForce: 3200.0,

  // Drag: Pulls flowing ribbons tens of pixels away
  dragRadiusRatio: 0.22,
  dragForce: 3800.0,
  dragShear: 0.36,

  // Hold: Tight, swirling gravitational cluster
  holdDelayMs: 280,
  holdRadiusRatio: 0.22,
  holdAttraction: 3400.0,
  holdOrbitForce: 850.0,

  // Vortex: Strong, unmistakable clockwise/counterclockwise whorl
  vortexRadiusRatio: 0.28,
  vortexStrength: 4800.0,
  vortexHeadingWindowMs: 400,

  // Flick: Crisp, localized velocity shockwave
  flickVelocityThreshold: 0.85,
  flickBurstImpulse: 620.0,
  burstDurationMs: 280,
  burstCooldownMs: 320,

  // Point rendering aesthetics
  basePointSize: 3.2,
  maxPointSize: 5.6,

  maxDeltaTime: 1 / 30,
  returnConvergenceEpsilon: 0.15,
} as const

export const TEXT_CONFIG = {
  maxGraphemes: Infinity,
  introSequence: [
    { text: 'Words', isIntro: true, durationMs: 1800 },
    { text: 'Are Made', isIntro: true, durationMs: 1800 },
    { text: 'To Move', isIntro: true, durationMs: 2600 },
    { text: 'Type Anything', isIntro: false, durationMs: 0 },
  ],
  introPhrase: 'Words',
  samplePhrase: 'Type Anything',
  introFontFamily: "'Instrument Serif', serif",
  activeFontFamily: "'Instrument Sans', sans-serif",
  activeFontWeight: 700,
} as const
