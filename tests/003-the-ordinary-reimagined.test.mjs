import assert from 'node:assert/strict'
import test from 'node:test'
import {
  distortionEngine,
  getPaperFacetTransforms,
  getPaperSheetTransform,
} from '../experiments/003-the-ordinary-reimagined/distortionEngine.ts'

test('distortionEngine tracks bidirectional crumple and unfold progress with viscous damping', () => {
  distortionEngine.reset()
  assert.equal(distortionEngine.crumpleProgress, 0)
  assert.equal(distortionEngine.unfoldProgress, 0)

  distortionEngine.setCrumpleProgress(0.6)
  assert.equal(distortionEngine.crumpleProgress, 0.6)
  distortionEngine.tick(0.016)
  assert.ok(distortionEngine.smoothedCrumple > 0 && distortionEngine.smoothedCrumple <= 0.6)

  // Reverse scrolling cleanly reduces crumpleProgress
  distortionEngine.setCrumpleProgress(0.2)
  assert.equal(distortionEngine.crumpleProgress, 0.2)

  distortionEngine.setUnfoldProgress(0.75)
  assert.equal(distortionEngine.unfoldProgress, 0.75)
  distortionEngine.tick(0.016)
  assert.ok(distortionEngine.smoothedUnfold > 0)

  distortionEngine.reset()
  assert.equal(distortionEngine.smoothedCrumple, 0)
  assert.equal(distortionEngine.smoothedUnfold, 0)
})

test('getPaperSheetTransform compresses from 1.0 to 0.16 with polygonal clip-path', () => {
  const flat = getPaperSheetTransform(0)
  assert.equal(flat.scale, 1)
  assert.ok(flat.clipPath.startsWith('polygon('))

  const crumpled = getPaperSheetTransform(1)
  assert.ok(Math.abs(crumpled.scale - 0.16) < 0.001)
  assert.notEqual(crumpled.clipPath, flat.clipPath)
})

test('getPaperFacetTransforms returns 7 deterministic folded paper shards', () => {
  const hidden = getPaperFacetTransforms(0)
  assert.equal(hidden.length, 7)
  assert.equal(hidden[0].opacity, 0)

  const active = getPaperFacetTransforms(1)
  assert.equal(active.length, 7)
  assert.ok(active[0].opacity > 0.8)
  assert.ok(active[0].clipPath.startsWith('polygon('))
})
