export const PALETTE = {
  background: '#090A0A',
  primary: '#F3F1EA',
  secondary: '#A4A5A0',
  muted: '#676A68',
  accent: '#D8C9AD',
} as const

export const SIMULATION_CONFIG = {
  desktopParticleCount: 14000,
  mobileParticleCount: 6000,
  minParticleCount: 4000,
  maxParticleCount: 16000,

  springStiffness: 160.0,
  damping: 13.5,

  hoverRadiusRatio: 0.11,
  hoverForce: 340.0,

  dragRadiusRatio: 0.16,
  dragForce: 520.0,
  dragShear: 0.22,

  holdDelayMs: 280,
  holdRadiusRatio: 0.18,
  holdAttraction: 580.0,
  holdOrbitForce: 190.0,

  vortexRadiusRatio: 0.22,
  vortexStrength: 720.0,
  vortexHeadingWindowMs: 400,

  flickVelocityThreshold: 0.85,
  flickBurstForce: 1150.0,
  burstDurationMs: 260,
  burstCooldownMs: 320,

  maxDeltaTime: 1 / 30,
  returnConvergenceEpsilon: 0.001,
} as const

export const TEXT_CONFIG = {
  maxGraphemes: 24,
  introPhrase: 'Words are made to move.',
  samplePhrase: 'HELLO',
  introFontFamily: "'Instrument Serif', serif",
  activeFontFamily: "'Instrument Sans', sans-serif",
} as const
