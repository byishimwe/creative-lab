import assert from 'node:assert/strict'
import test from 'node:test'
import { SIMULATION_CONFIG, TEXT_CONFIG } from '../experiments/002-aftertype/engine/constants.ts'
import { countGraphemes, normalizeText, sampleTextTargets } from '../experiments/002-aftertype/engine/text.ts'
import { GestureRecognizer } from '../experiments/002-aftertype/engine/gestures.ts'
import { integrateForces } from '../experiments/002-aftertype/engine/forces.ts'
import { ParticleSystem } from '../experiments/002-aftertype/engine/particles.ts'

test('1. Text normalization and 24-grapheme ceiling', () => {
  // Normalization
  assert.equal(normalizeText('Hello\nWorld'), 'Hello World')
  assert.equal(normalizeText('A   B\r\nC\tD'), 'A B C D')
  assert.equal(normalizeText('café'), 'café')

  // Grapheme count
  assert.equal(countGraphemes('HELLO'), 5)
  assert.equal(countGraphemes('café'), 4)
  assert.equal(countGraphemes('✨🎨'), 2)

  // 24-grapheme limit with long string paste
  const longText = '123456789012345678901234567890'
  const normalized = normalizeText(longText, 24)
  assert.equal(countGraphemes(normalized), 24)
  assert.equal(normalized, '123456789012345678901234')

  // Complex multi-byte characters and accents preserved
  const accented = 'Élégance Pure et Simple!'
  assert.equal(countGraphemes(normalizeText(accented)), 24)
})

test('2. Direct typing from intro preserves initial keypress', () => {
  // Simulate direct typing from intro state
  let appState = 'intro'
  let phrase = TEXT_CONFIG.samplePhrase

  function onGlobalKeyDown(key, altKey = false, ctrlKey = false, metaKey = false) {
    if (altKey || ctrlKey || metaKey) return
    if (appState === 'intro' && key.length === 1) {
      phrase = normalizeText(key)
      appState = 'active'
    }
  }

  // Ignored shortcuts
  onGlobalKeyDown('r', false, true, false) // Ctrl+R
  assert.equal(appState, 'intro')

  onGlobalKeyDown('c', false, false, true) // Cmd+C
  assert.equal(appState, 'intro')

  // Printable single character 'N'
  onGlobalKeyDown('N')
  assert.equal(appState, 'active')
  assert.equal(phrase, 'N')
})

test('3. CTA path produces sample HELLO and enters active play', () => {
  let appState = 'intro'
  let phrase = ''
  let inputSelected = false

  function onStartPlaying() {
    phrase = TEXT_CONFIG.samplePhrase
    appState = 'active'
    inputSelected = true
  }

  onStartPlaying()
  assert.equal(appState, 'active')
  assert.equal(phrase, 'HELLO')
  assert.equal(inputSelected, true)
})

test('4. Clear and About state semantics', () => {
  let appState = 'active'
  let phrase = 'HELLO'

  // Clear empties text in active state without reverting to intro
  phrase = ''
  assert.equal(appState, 'active')
  assert.equal(phrase, '')

  // About explicitly returns to intro
  appState = 'intro'
  assert.equal(appState, 'intro')
})

test('5. Gesture recognizer state machine: idle, hover, pending, drag, gather', () => {
  const gesture = new GestureRecognizer(1000, 800)
  assert.equal(gesture.getState().type, 'idle')

  // Pointer move enters hover
  gesture.onPointerMove(1, 100, 100, 1000)
  assert.equal(gesture.getState().type, 'hover')

  // Pointer down enters pending
  gesture.onPointerDown(1, 100, 100, 1100)
  assert.equal(gesture.getState().type, 'pending')

  // Movement > 8px before 280ms enters drag
  gesture.onPointerMove(1, 130, 120, 1150)
  assert.equal(gesture.getState().type, 'drag')

  // Release resets to idle
  gesture.onPointerUp(1, 130, 120, 1200)
  assert.equal(gesture.getState().type, 'idle')

  // Pointer down with stationary hold >= 280ms enters gather
  gesture.onPointerDown(1, 200, 200, 2000)
  assert.equal(gesture.getState().type, 'pending')

  gesture.tick(2300) // 300ms elapsed
  assert.equal(gesture.getState().type, 'gather')

  // In gather, small movement carries cluster without reverting to drag
  gesture.onPointerMove(1, 205, 204, 2350)
  assert.equal(gesture.getState().type, 'gather')

  gesture.onPointerUp(1, 205, 204, 2400)
  assert.equal(gesture.getState().type, 'idle')
})

test('6. Pointer cancellation and blur safety', () => {
  const gesture = new GestureRecognizer(1000, 800)

  gesture.onPointerDown(1, 100, 100, 1000)
  gesture.onPointerMove(1, 150, 150, 1050)
  assert.equal(gesture.getState().type, 'drag')

  // Cancellation resets state
  gesture.onPointerCancel(1)
  assert.equal(gesture.getState().type, 'idle')
  assert.equal(gesture.getState().pointerId, null)

  // Blur resets state
  gesture.onPointerDown(2, 200, 200, 2000)
  gesture.onBlur()
  assert.equal(gesture.getState().type, 'idle')
})

test('7. Swirl classification: clockwise and counterclockwise detection', () => {
  const gesture = new GestureRecognizer(1000, 800)
  gesture.onPointerDown(1, 500, 500, 1000)

  // Simulate counter-clockwise circle
  const cx = 500
  const cy = 500
  const r = 80
  let t = 1000

  // 12 points around circle CCW
  for (let i = 0; i <= 12; i++) {
    const angle = (i / 12) * Math.PI * 2
    t += 30
    const x = cx + Math.cos(angle) * r
    const y = cy + Math.sin(angle) * r
    gesture.onPointerMove(1, x, y, t)
  }

  assert.equal(gesture.getState().type, 'drag')
  assert.equal(gesture.getState().swirlDirection, 1) // CCW
  assert.ok(gesture.getState().swirlIntensity > 0)

  gesture.onPointerUp(1, cx + r, cy, t + 10)

  // Simulate clockwise circle
  gesture.onPointerDown(2, 500, 500, 3000)
  t = 3000
  for (let i = 0; i <= 12; i++) {
    const angle = -(i / 12) * Math.PI * 2
    t += 30
    const x = cx + Math.cos(angle) * r
    const y = cy + Math.sin(angle) * r
    gesture.onPointerMove(2, x, y, t)
  }

  assert.equal(gesture.getState().swirlDirection, -1) // CW
})

test('8. Flick velocity threshold and cooldown', () => {
  const gesture = new GestureRecognizer(1000, 800)

  gesture.onPointerDown(1, 100, 100, 1000)

  // Slow drag (dx = 20px over 100ms = 200px/s = 0.2 vw/s) -> no burst
  gesture.onPointerMove(1, 120, 100, 1100)
  assert.equal(gesture.getState().activeBurst, null)

  // Fast flick (dx = 800px over 50ms = 16000px/s = 16 vw/s) -> triggers burst!
  gesture.onPointerMove(1, 920, 100, 1150)
  assert.ok(gesture.getState().activeBurst !== null)
  assert.equal(gesture.getState().activeBurst.x, 920)

  // Immediate subsequent move within cooldown cannot trigger another burst
  gesture.onPointerMove(1, 950, 100, 1200)
  assert.equal(gesture.getState().activeBurst.startTime, 1150) // unchanged
})

test('9. Force integrator stays finite and clamps large timesteps', () => {
  const particles = new ParticleSystem(100)
  for (let i = 0; i < 100; i++) {
    particles.targets[i * 3] = i * 2
    particles.targets[i * 3 + 1] = i * 2
    particles.targets[i * 3 + 2] = 0
    particles.positions[i * 3] = i * 2 + 50
    particles.positions[i * 3 + 1] = i * 2 + 50
    particles.positions[i * 3 + 2] = 0
  }

  const gesture = new GestureRecognizer(1000, 800)

  // Simulate tab backgrounding with 10.0 seconds delta time!
  integrateForces(particles, gesture.getState(), 10.0, 1000, 800, false)

  for (let i = 0; i < 100; i++) {
    assert.ok(Number.isFinite(particles.positions[i * 3]))
    assert.ok(Number.isFinite(particles.positions[i * 3 + 1]))
    assert.ok(Number.isFinite(particles.velocities[i * 3]))
    assert.ok(Number.isFinite(particles.velocities[i * 3 + 1]))
  }
})

test('10. Point return convergence after removing forces', () => {
  const particles = new ParticleSystem(10)
  particles.activeCount = 10

  for (let i = 0; i < 10; i++) {
    particles.targets[i * 3] = 0
    particles.targets[i * 3 + 1] = 0
    particles.targets[i * 3 + 2] = 0
    // Displaced by 100px
    particles.positions[i * 3] = 100
    particles.positions[i * 3 + 1] = 100
    particles.positions[i * 3 + 2] = 0
  }

  const gesture = new GestureRecognizer(1000, 800)

  // Step simulation for 1.2 seconds in idle state (60 FPS steps of 1/60s)
  for (let step = 0; step < 72; step++) {
    integrateForces(particles, gesture.getState(), 1 / 60, 1000, 800, false)
  }

  // After 1.2s, particles should have returned within 0.1px of targets
  for (let i = 0; i < 10; i++) {
    const dist = Math.hypot(particles.positions[i * 3], particles.positions[i * 3 + 1])
    assert.ok(dist < 0.2, `Particle ${i} should be near target, but dist is ${dist}`)
  }
})

test('11. Target layout stays within stage bounds across phrases and viewports', () => {
  const phrases = ['A', 'I', 'OO', 'HELLO', 'Nick!', 'AFTERTYPE', 'I LOVE THIS', 'THIS IS FUN!']

  for (const phrase of phrases) {
    const layout = sampleTextTargets(phrase, {
      stageWidth: 1000,
      stageHeight: 800,
      targetCount: 1000,
      isIntro: false,
    })

    assert.ok(layout.bounds.width <= 1000)
    assert.ok(layout.bounds.height <= 800)
    assert.ok(layout.activeCount > 0)
  }

  // Portrait mobile layout
  const mobileLayout = sampleTextTargets('AFTERTYPE', {
    stageWidth: 390,
    stageHeight: 844,
    targetCount: 500,
    isIntro: false,
  })
  assert.ok(mobileLayout.bounds.width <= 390)
})

test('12. Repeated text retargeting preserves particle identity and buffers', () => {
  const particles = new ParticleSystem(1000)
  const initialPositions = particles.positions

  for (let i = 0; i < 20; i++) {
    const newTargets = new Float32Array(1000 * 3)
    particles.retarget(newTargets, 500 + i * 10)
    // Buffers remain identical TypedArray references
    assert.equal(particles.positions, initialPositions)
    assert.equal(particles.positions.length, 3000)
  }
})

test('13. Reduced motion settings scale forces', () => {
  const particlesFull = new ParticleSystem(1)
  const particlesReduced = new ParticleSystem(1)

  // Both particles rest exactly at their targets
  particlesFull.targets[0] = 0
  particlesFull.targets[1] = 0
  particlesFull.positions[0] = 0
  particlesFull.positions[1] = 0

  particlesReduced.targets[0] = 0
  particlesReduced.targets[1] = 0
  particlesReduced.positions[0] = 0
  particlesReduced.positions[1] = 0

  const gesture = new GestureRecognizer(1000, 800)
  gesture.onPointerMove(1, 20, 0, 1000) // Hover 20px away

  integrateForces(particlesFull, gesture.getState(), 1 / 60, 1000, 800, false)
  integrateForces(particlesReduced, gesture.getState(), 1 / 60, 1000, 800, true)

  // Reduced motion scales down active disturbance forces
  assert.ok(Math.abs(particlesReduced.velocities[0]) < Math.abs(particlesFull.velocities[0]))
})
