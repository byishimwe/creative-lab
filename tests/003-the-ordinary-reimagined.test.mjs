import assert from 'node:assert/strict'
import test from 'node:test'
import { distortionEngine, GRID_COLS, GRID_ROWS } from '../experiments/003-the-ordinary-reimagined/distortionEngine.ts'

test('distortionEngine ignores scroll when disabled and accumulates monotonically when enabled', () => {
  distortionEngine.reset()
  distortionEngine.setEnabled(false)
  distortionEngine.recordScrollProgress(0.4)
  assert.equal(distortionEngine.globalInstability, 0)

  distortionEngine.setEnabled(true)
  distortionEngine.recordScrollProgress(0.25)
  const afterForward = distortionEngine.globalInstability
  assert.ok(afterForward > 0, 'forward scroll should deposit instability')

  // Reverse scrolling must never silently heal or reduce accumulated distortion
  distortionEngine.recordScrollProgress(0.05)
  assert.equal(distortionEngine.globalInstability, afterForward)

  // Ticking should never reduce accumulated cell instability
  const sampleBefore = distortionEngine.sample(0.72, 0.52).local
  distortionEngine.tick(0.016)
  const sampleAfter = distortionEngine.sample(0.72, 0.52).local
  assert.ok(sampleAfter >= sampleBefore, 'accumulated disturbance must persist')
  assert.equal(distortionEngine.cells.length, GRID_COLS * GRID_ROWS)
})

test('distortionEngine triggers onBreak callback when scroll threshold is reached', () => {
  distortionEngine.reset()
  let broken = false
  distortionEngine.onBreak(() => {
    broken = true
  })
  distortionEngine.setEnabled(true)

  for (let i = 1; i <= 20 && !broken; i++) {
    distortionEngine.recordScrollProgress(i / 20)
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
