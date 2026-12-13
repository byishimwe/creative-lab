import assert from 'node:assert/strict'
import test from 'node:test'
import { terrainHeight } from '../experiments/004-a-tree-through-time/environment/terrain.ts'
import {
  evaluateLeafState,
  getAutumnWarmth,
  getStageAt,
  getTrunkStature,
  TIMELINE_STAGES,
} from '../experiments/004-a-tree-through-time/timeline/constants.ts'
import {
  createFoliageDataset,
  getLeafSampleForTest,
} from '../experiments/004-a-tree-through-time/tree/foliageData.ts'
import { createMapleSkeleton } from '../experiments/004-a-tree-through-time/tree/treeSkeleton.ts'
import { createRng } from '../experiments/004-a-tree-through-time/utils/rng.ts'

test('seeded PRNG produces identical sequences across runs', () => {
  const a = createRng(40419)
  const b = createRng(40419)
  for (let i = 0; i < 50; i++) {
    assert.equal(a(), b())
  }
})

test('timeline stages cover [0, 1] continuously in narrative order', () => {
  assert.equal(TIMELINE_STAGES[0].start, 0)
  assert.equal(TIMELINE_STAGES[TIMELINE_STAGES.length - 1].end, 1)
  for (let i = 1; i < TIMELINE_STAGES.length; i++) {
    assert.equal(TIMELINE_STAGES[i].start, TIMELINE_STAGES[i - 1].end)
  }
  assert.equal(getStageAt(0.0).id, 'beginning')
  assert.equal(getStageAt(0.15).id, 'early-growth')
  assert.equal(getStageAt(0.32).id, 'expansion')
  assert.equal(getStageAt(0.52).id, 'maturity')
  assert.equal(getStageAt(0.66).id, 'autumn')
  assert.equal(getStageAt(0.84).id, 'leaf-fall')
  assert.equal(getStageAt(0.99).id, 'after-the-fall')
})

test('trunk stature and autumn warmth progress monotonically', () => {
  const s0 = getTrunkStature(0)
  const sMid = getTrunkStature(0.25)
  const sMat = getTrunkStature(0.55)
  assert.ok(s0.heightScale < sMid.heightScale && sMid.heightScale < sMat.heightScale)
  assert.ok(s0.radiusScale < sMid.radiusScale && sMid.radiusScale < sMat.radiusScale)
  assert.equal(sMat.heightScale, 1)
  assert.equal(sMat.radiusScale, 1)

  assert.equal(getAutumnWarmth(0.45), 0)
  assert.ok(getAutumnWarmth(0.72) > 0 && getAutumnWarmth(0.72) < 1)
  assert.equal(getAutumnWarmth(0.95), 1)
})

test('mature maple skeleton has monumental 1.5-1.7x canopy spread and hierarchical timing', () => {
  const skeleton = createMapleSkeleton()
  const ratio = skeleton.bounds.width / skeleton.bounds.height
  assert.ok(
    ratio >= 1.45 && ratio <= 1.75,
    `Expected canopy width/height ratio near 1.5-1.7, got ${ratio.toFixed(3)}`,
  )

  const minGrowByOrder = new Map()
  for (const branch of skeleton.branches) {
    if (branch.isRoot) continue
    const prev = minGrowByOrder.get(branch.order) ?? Infinity
    minGrowByOrder.set(branch.order, Math.min(prev, branch.growStart))
  }

  assert.ok(minGrowByOrder.get(0) < minGrowByOrder.get(1))
  assert.ok(minGrowByOrder.get(1) < minGrowByOrder.get(2))
  assert.ok(minGrowByOrder.get(2) <= minGrowByOrder.get(3))
  assert.ok(minGrowByOrder.get(3) <= minGrowByOrder.get(4))
})

test('foliage evaluation is deterministic, reversible, and grounded above terrain', () => {
  const skeleton = createMapleSkeleton()
  const dataset = createFoliageDataset(skeleton, 600)

  let settledCount = 0
  let remainingCount = 0

  for (let i = 0; i < dataset.count; i++) {
    const leaf = getLeafSampleForTest(dataset, i)

    // Landing position must sit on or above the terrain heightfield
    const groundY = terrainHeight(leaf.landPos[0], leaf.landPos[2])
    assert.ok(
      leaf.landPos[1] >= groundY,
      `Leaf ${i} landed below terrain (${leaf.landPos[1]} < ${groundY})`,
    )

    // Reversibility: evaluating at p=0.52 after visiting p=0.99 must match direct p=0.52
    const directMid = evaluateLeafState(leaf, 0.52)
    evaluateLeafState(leaf, 0.99)
    const reversedMid = evaluateLeafState(leaf, 0.52)

    assert.deepEqual(directMid, reversedMid)

    if (!leaf.isSapling) {
      const finalState = evaluateLeafState(leaf, 1.0)
      if (finalState.state === 'settled') settledCount += 1
      else if (finalState.state === 'attached') remainingCount += 1
    }
  }

  // Majority of canopy leaves settle on the ground while a small poetic fraction remains
  assert.ok(settledCount > 500, `Expected >500 settled leaves, got ${settledCount}`)
  assert.ok(remainingCount > 5 && remainingCount < 60, `Expected small remaining count, got ${remainingCount}`)
})
