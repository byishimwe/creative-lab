import assert from 'node:assert/strict'
import test from 'node:test'
import { distortionEngine, GRID_COLS, GRID_ROWS } from '../experiments/003-the-ordinary-reimagined/distortionEngine.ts'

test('distortionEngine ignores movement when disabled and accumulates persistently when enabled', () => {
  distortionEngine.reset()
  distortionEngine.setEnabled(false)
  distortionEngine.recordPointer(0.2, 0.3)
  distortionEngine.recordPointer(0.8, 0.7)
  assert.equal(distortionEngine.globalInstability, 0)

  distortionEngine.setEnabled(true)
  distortionEngine.recordPointer(0.2, 0.3)
  distortionEngine.recordPointer(0.5, 0.5)
  const afterFirstMove = distortionEngine.globalInstability
  assert.ok(afterFirstMove > 0, 'movement should deposit instability')

  // Stationary / micro-jitter should not add instability
  distortionEngine.recordPointer(0.5005, 0.5005)
  assert.equal(distortionEngine.globalInstability, afterFirstMove)

  // Moving away and ticking should never reduce accumulated cell instability
  const sampleBefore = distortionEngine.sample(0.5, 0.5).local
  distortionEngine.tick(0.016)
  const sampleAfter = distortionEngine.sample(0.5, 0.5).local
  assert.ok(sampleAfter >= sampleBefore, 'accumulated disturbance must persist')
  assert.equal(distortionEngine.cells.length, GRID_COLS * GRID_ROWS)
})

test('distortionEngine triggers onBreak callback when threshold is reached', () => {
  distortionEngine.reset()
  let broken = false
  distortionEngine.onBreak(() => {
    broken = true
  })
  distortionEngine.setEnabled(true)

  for (let i = 0; i < 60 && !broken; i++) {
    const x = 0.1 + ((i * 0.37) % 0.8)
    const y = 0.1 + ((i * 0.53) % 0.8)
    distortionEngine.recordPointer(x, y)
  }

  assert.equal(broken, true)
  assert.equal(distortionEngine.breakingTriggered, true)
  assert.equal(distortionEngine.globalInstability, 1)
  distortionEngine.onBreak(null)
})

test('distortionEngine.forceMax sets breakingTriggered and maxes globalInstability', () => {
  distortionEngine.reset()
  distortionEngine.forceMax()
  assert.equal(distortionEngine.globalInstability, 1)
  assert.equal(distortionEngine.smoothedInstability, 1)
  assert.equal(distortionEngine.breakingTriggered, true)
})
