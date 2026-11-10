import assert from 'node:assert/strict'
import test from 'node:test'
import { SIMULATION_CONFIG, TEXT_CONFIG } from '../experiments/002-aftertype/engine/constants.ts'
import { countGraphemes, deleteLastGrapheme, normalizeText, sampleTextTargets } from '../experiments/002-aftertype/engine/text.ts'
import { GestureRecognizer } from '../experiments/002-aftertype/engine/gestures.ts'
import { integrateForces } from '../experiments/002-aftertype/engine/forces.ts'
import { ParticleSystem } from '../experiments/002-aftertype/engine/particles.ts'

test('1. Text normalization without length limit (preserves emojis and accents, auto-scales)', () => {
  // Normalization
  assert.equal(normalizeText('Hello\nWorld'), 'Hello World')
  assert.equal(normalizeText('A   B\r\nC\tD'), 'A B C D')
  assert.equal(normalizeText('café'), 'café')

  // Grapheme count
  assert.equal(countGraphemes('HELLO'), 5)
  assert.equal(countGraphemes('café'), 4)
  assert.equal(countGraphemes('✨🎨'), 2)
  assert.equal(countGraphemes('👨‍👩‍👧‍👦'), 1) // Family emoji is 1 grapheme

  // Without limit (maxGraphemes = Infinity default), long text is preserved in full
  const longText = '1234567890123456789012345678901234567890'
  const normalizedInfinite = normalizeText(longText)
  assert.equal(normalizedInfinite, longText)
  assert.equal(countGraphemes(normalizedInfinite), 40)

  // Explicit limit parameter still supported if passed
  const normalizedLimited = normalizeText(longText, 24)
  assert.equal(countGraphemes(normalizedLimited), 24)
  assert.equal(normalizedLimited, '123456789012345678901234')

  // Complex multi-byte characters and accents preserved
  const accented = 'Élégance Pure et Simple Sans Limite!'
  assert.equal(normalizeText(accented), accented)
})

test('2. Direct typing from intro and default phrase replaces prompt, handles backspace, and protects buttons', () => {
  let isIntroActive = true
  let phrase = 'Words'

  function onGlobalKeyDown(key, targetTagName = 'BODY', altKey = false, ctrlKey = false, metaKey = false) {
    const isInteractive = ['BUTTON', 'A'].includes(targetTagName)
    if (isInteractive || altKey || ctrlKey || metaKey) return

    if (key === 'Backspace') {
      if ((isIntroActive && ['Words', 'Are Made', 'To Move'].includes(phrase)) || phrase === 'Type Anything') {
        phrase = ''
      } else {
        phrase = deleteLastGrapheme(phrase)
      }
      isIntroActive = false
      return
    }

    if (key.length === 1 && key.trim().length > 0) {
      if ((isIntroActive && ['Words', 'Are Made', 'To Move'].includes(phrase)) || phrase === 'Type Anything') {
        phrase = normalizeText(key)
      } else {
        phrase = normalizeText(phrase + key)
      }
      isIntroActive = false
    }
  }

  // Ignored shortcuts
  onGlobalKeyDown('r', 'BODY', false, true, false) // Ctrl+R
  assert.equal(isIntroActive, true)
  assert.equal(phrase, 'Words')

  onGlobalKeyDown('c', 'BODY', false, false, true) // Cmd+C
  assert.equal(isIntroActive, true)

  // Space on a focused button is NOT hijacked
  onGlobalKeyDown(' ', 'BUTTON')
  assert.equal(isIntroActive, true)
  assert.equal(phrase, 'Words')

  // When default 'Type Anything' is showing, typing a letter replaces it completely
  phrase = 'Type Anything'
  isIntroActive = false
  onGlobalKeyDown('H', 'BODY')
  assert.equal(phrase, 'H', 'Typing while "Type Anything" is displayed must replace it with the new letter')

  // Continued typing appends
  onGlobalKeyDown('E', 'BODY')
  onGlobalKeyDown('L', 'BODY')
  onGlobalKeyDown('L', 'BODY')
  onGlobalKeyDown('O', 'BODY')
  assert.equal(phrase, 'HELLO')

  // Backspace deletes
  onGlobalKeyDown('Backspace', 'BODY')
  assert.equal(phrase, 'HELL')

  // Backspacing directly from default 'Type Anything' clears it cleanly
  phrase = 'Type Anything'
  onGlobalKeyDown('Backspace', 'BODY')
  assert.equal(phrase, '', 'Backspacing while "Type Anything" is displayed must clear it to empty')
})

test('3. Choreographed intro sequence completes in <= 10 seconds: Words -> Are Made -> To Move -> Type Anything', () => {
  const seq = TEXT_CONFIG.introSequence
  assert.equal(seq[0].text, 'Words')
  assert.equal(seq[1].text, 'Are Made')
  assert.equal(seq[2].text, 'To Move')
  assert.equal(seq[3].text, 'Type Anything')

  // "To Move" lingers longer than the others
  assert.ok(seq[2].durationMs > seq[0].durationMs)
  assert.ok(seq[2].durationMs > seq[1].durationMs)

  // Total time to reach "Type Anything" must be <= 10 seconds
  const totalElapsedToFinalStep = seq[0].durationMs + seq[1].durationMs + seq[2].durationMs
  assert.ok(totalElapsedToFinalStep <= 10000, `Intro sequence must be <= 10s (actual: ${totalElapsedToFinalStep}ms)`)
  assert.equal(totalElapsedToFinalStep, 6200)
})

test('4. Grapheme cluster deletion and alpha fading on clear', () => {
  // Grapheme deletion helper
  assert.equal(deleteLastGrapheme('Type Anything'), 'Type Anythin')
  assert.equal(deleteLastGrapheme('Type Anythin'), 'Type Anythi')
  assert.equal(deleteLastGrapheme('A'), '')
  assert.equal(deleteLastGrapheme(''), '')
  assert.equal(deleteLastGrapheme('café'), 'caf')
  assert.equal(deleteLastGrapheme('👨‍👩‍👧‍👦'), '') // multi-codepoint grapheme cleanly deleted
  assert.equal(deleteLastGrapheme('Hello 🎨'), 'Hello ')
  const particles = new ParticleSystem(100)
  particles.activeCount = 100
  for (let i = 0; i < 100; i++) {
    particles.alphas[i] = 1.0
    particles.targets[i * 3 + 2] = 0
  }

  // Execute Clear
  particles.clear()
  assert.equal(particles.activeCount, 0)

  const gesture = new GestureRecognizer(1000, 800)

  // Simulate 15 steps (~0.25s)
  for (let step = 0; step < 15; step++) {
    integrateForces(particles, gesture.getState(), 1 / 60, 1000, 800, false)
  }

  // All particles must be completely transparent (alpha = 0)
  for (let i = 0; i < 100; i++) {
    assert.equal(particles.alphas[i], 0, `Particle ${i} should have faded to 0 alpha`)
  }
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

  gesture.tick(2300, 0.3) // 300ms elapsed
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

test('7. Swirl classification: clockwise and counterclockwise detection & time decay', () => {
  const gesture = new GestureRecognizer(1000, 800)
  gesture.onPointerDown(1, 500, 500, 1000)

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

  // Time-based decay test: after 0.5s of ticking, swirl intensity decays smoothly
  const initialIntensity = gesture.getState().swirlIntensity
  gesture.tick(t + 250, 0.25)
  assert.ok(gesture.getState().swirlIntensity < initialIntensity)
})

test('8. Flick velocity threshold, burst impulse, and cooldown', () => {
  const gesture = new GestureRecognizer(1000, 800)
  gesture.onPointerDown(1, 100, 100, 1000)

  // Slow drag -> no burst
  gesture.onPointerMove(1, 120, 100, 1100)
  assert.equal(gesture.getState().activeBurst, null)

  // Fast flick (dx = 800px over 50ms) -> triggers burst!
  gesture.onPointerMove(1, 920, 100, 1150)
  assert.ok(gesture.getState().activeBurst !== null)
  assert.equal(gesture.getState().activeBurst.x, 920)

  // Cooldown prevents immediate re-trigger
  gesture.onPointerMove(1, 950, 100, 1200)
  assert.equal(gesture.getState().activeBurst.startTime, 1150)
})

test('9. Substantial physical drag displacement and ribbon formation', () => {
  const particles = new ParticleSystem(10)
  particles.activeCount = 10

  for (let i = 0; i < 10; i++) {
    particles.targets[i * 3] = 0
    particles.targets[i * 3 + 1] = 0
    particles.targets[i * 3 + 2] = 0
    particles.positions[i * 3] = 0
    particles.positions[i * 3 + 1] = 0
    particles.positions[i * 3 + 2] = 0
    particles.alphas[i] = 1.0
  }

  const gesture = new GestureRecognizer(1000, 800)
  gesture.onPointerDown(1, -20, 0, 1000)

  // Drag through origin to pull particles in a ribbon
  for (let s = 1; s <= 12; s++) {
    gesture.onPointerMove(1, -20 + s * 10, 0, 1000 + s * 20)
    integrateForces(particles, gesture.getState(), 1 / 60, 1000, 800, false)
  }

  // Particle near origin must be pulled significantly (> 20px) away from target
  const displacedX = particles.positions[0]
  assert.ok(displacedX > 20, `Particle must be visibly pulled by drag ribbon, but was at ${displacedX}`)
})

test('10. Point return convergence after removing forces', () => {
  const particles = new ParticleSystem(10)
  particles.activeCount = 10

  for (let i = 0; i < 10; i++) {
    particles.targets[i * 3] = 0
    particles.targets[i * 3 + 1] = 0
    particles.targets[i * 3 + 2] = 0
    particles.positions[i * 3] = 80
    particles.positions[i * 3 + 1] = 80
    particles.positions[i * 3 + 2] = 0
    particles.alphas[i] = 1.0
  }

  const gesture = new GestureRecognizer(1000, 800)

  // Step simulation for 1.4s in idle state
  for (let step = 0; step < 84; step++) {
    integrateForces(particles, gesture.getState(), 1 / 60, 1000, 800, false)
  }

  // Particles must have returned near targets
  for (let i = 0; i < 10; i++) {
    const dist = Math.hypot(particles.positions[i * 3], particles.positions[i * 3 + 1])
    assert.ok(dist < 0.25, `Particle ${i} should be near target, but dist is ${dist}`)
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

  particlesFull.activeCount = 1
  particlesFull.targets[0] = 0
  particlesFull.targets[1] = 0
  particlesFull.targets[2] = 0
  particlesFull.positions[0] = 0
  particlesFull.positions[1] = 0
  particlesFull.positions[2] = 0
  particlesFull.alphas[0] = 1.0

  particlesReduced.activeCount = 1
  particlesReduced.targets[0] = 0
  particlesReduced.targets[1] = 0
  particlesReduced.targets[2] = 0
  particlesReduced.positions[0] = 0
  particlesReduced.positions[1] = 0
  particlesReduced.positions[2] = 0
  particlesReduced.alphas[0] = 1.0

  const gesture = new GestureRecognizer(1000, 800)
  gesture.onPointerMove(1, 20, 0, 1000) // Hover 20px away

  integrateForces(particlesFull, gesture.getState(), 1 / 60, 1000, 800, false)
  integrateForces(particlesReduced, gesture.getState(), 1 / 60, 1000, 800, true)

  // Reduced motion scales down active disturbance forces
  assert.ok(Math.abs(particlesReduced.velocities[0]) < Math.abs(particlesFull.velocities[0]))
})
