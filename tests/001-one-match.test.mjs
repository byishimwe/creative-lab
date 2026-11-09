import assert from 'node:assert/strict'
import test from 'node:test'
import { OrthographicCamera, Vector3 } from 'three'
import {
  BURN_DURATION_SECONDS, DISCOVERY_SECONDS, ExperienceStore, scrapeDistance,
} from '../experiments/001-one-match/interaction/experienceStore.ts'
import {
  ARTWORK_UNITS, BOX, CAMERA_LEAN, CARRY_Z, PLATE, STUDIES, STUDY_CENTERS, STUDY_IDS,
  boxToWorld, pixelToUv, stageLayout, uvToWorld, worldToBox, worldToUv,
} from '../experiments/001-one-match/interaction/stageLayout.ts'
import { screenToTableWorld } from '../experiments/001-one-match/interaction/pointerMapping.ts'

const away = [-8, -8]

const sx = BOX.strikerX
const sy = 0

function advance(store, seconds, point = away, fps = 60) {
  const step = 1 / fps
  for (let elapsed = 0; elapsed < seconds - 1e-10; elapsed += step) {
    store.tick(Math.min(step, seconds - elapsed), ...point)
  }
}

function ready(store = new ExperienceStore()) {
  advance(store, 0.4)
  assert.equal(store.getState().phase, 'READY')
  return store
}

function strike(store) {
  assert.equal(store.pickupMatch(), true)
  assert.equal(store.beginGesture(1, sx, sy - 0.27), true)
  assert.ok(store.moveGesture(1, sx, sy + 0.26) > 0)
  assert.equal(store.getState().phase, 'IGNITING')
}

function burn(store) {
  strike(store)
  advance(store, 0.65)
  assert.equal(store.getState().phase, 'BURNING')
}

test('three original matches, one reserved at pickup, one consumed at ignition', () => {
  const store = new ExperienceStore()
  assert.equal(store.matchesInBox, 3)
  assert.equal(store.pickupMatch(), false)
  ready(store)
  assert.equal(store.pickupMatch(), true)
  assert.equal(store.matchesInBox, 2)
  assert.equal(store.getState().matchesRemaining, 3)
  assert.equal(store.pickupMatch(), false)
  assert.equal(store.ignite(), true)
  assert.equal(store.ignite(), false)
  assert.equal(store.matchesInBox, 2)
  advance(store, BURN_DURATION_SECONDS + 2.2)
  assert.equal(store.getState().phase, 'READY_NEXT')
  assert.equal(store.matchesInBox, 2)
  burn(store)
  assert.equal(store.matchesInBox, 1)
  advance(store, BURN_DURATION_SECONDS + 1.5)
  assert.equal(store.pickupMatch(), true)
  assert.equal(store.matchesInBox, 0)
  assert.equal(store.ignite(), true)
  assert.equal(store.getState().matchesRemaining, 0)
  store.resetExperience()
  assert.equal(store.matchesInBox, 3)
})

test('an unpressed move, a second pointer, cross-strip motion, reversal, and a short scrape cannot ignite', () => {
  const store = ready()
  store.pickupMatch()
  assert.equal(store.moveGesture(1, sx, sy), 0)
  assert.equal(store.beginGesture(1, sx, sy - 0.2), true)
  assert.equal(store.beginGesture(2, sx, sy - 0.2), false)
  assert.equal(store.moveGesture(2, sx, sy + 0.26), 0)
  assert.equal(store.moveGesture(1, sx + 0.27, sy - 0.2), 0)
  store.cancelGesture(1)
  store.beginGesture(1, sx, sy - 0.16)
  store.moveGesture(1, sx, sy + 0.06)
  assert.equal(store.getState().phase, 'STRIKING')
  store.moveGesture(1, sx, sy - 0.16)
  store.moveGesture(1, sx, sy + 0.06)
  assert.equal(store.getState().phase, 'STRIKING')
  store.cancelGesture(2)
  assert.equal(store.getState().phase, 'STRIKING')
  store.cancelGesture(1)
  assert.equal(store.getState().phase, 'HOLDING')
  assert.equal(store.frame.strike, 0)
  assert.equal(store.getState().matchesRemaining, 3)
  assert.equal(store.moveGesture(1, sx, sy + 0.26), 0)
  assert.equal(store.beginGesture(1, sx, sy - 0.47), true)
  assert.ok(store.moveGesture(1, sx, sy + 0.49) > 0)
  assert.equal(store.getState().phase, 'IGNITING')
  assert.equal(store.getState().matchesRemaining, 2)
  assert.equal(store.moveGesture(1, sx, sy - 0.27), 0)
  assert.equal(store.ignite(), false)
})

test('a swipe can traverse the actual strip in either direction', () => {
  assert.ok(scrapeDistance(0, -0.4, 0, 0.4) > 0.5)
  assert.ok(scrapeDistance(0, 0.4, 0, -0.4) < -0.5)
  assert.equal(scrapeDistance(0.24, -0.4, 0.24, 0.4), 0)
})

for (const fps of [30, 60, 120]) {
  test(`real discoveries accumulate at ${fps} Hz, persist and resolve a natural finale`, () => {
    const store = ready()
    burn(store)
    let notifications = 0
    const stop = store.subscribe(() => { notifications++ })
    advance(store, 0.5, STUDY_CENTERS.root, fps)
    const partial = store.frame.discoveries.root
    assert.ok(Math.abs(partial - 0.5 / DISCOVERY_SECONDS) < 1e-9)
    assert.equal(store.getState().totalDiscoveriesCount, 0)
    assert.equal(notifications, 0)
    advance(store, 0.3, away, fps)
    assert.equal(store.frame.discoveries.root, partial)
    advance(store, 0.75, STUDY_CENTERS.root, fps)
    assert.deepEqual(store.frame.discoveries, { root: 1, leaf: 0, bloom: 0 })
    assert.equal(store.getState().totalDiscoveriesCount, 1)
    advance(store, 0.28, STUDY_CENTERS.root, fps)
    assert.equal(notifications, 1)
    for (const id of ['leaf', 'bloom']) advance(store, DISCOVERY_SECONDS, STUDY_CENTERS[id], fps)
    assert.equal(store.getState().totalDiscoveriesCount, 3)
    assert.equal(store.getState().allDiscovered, true)
    assert.equal(store.frame.recovered, false)
    assert.equal(notifications, 3)
    advance(store, 0.9, away, fps)
    assert.equal(store.getState().phase, 'FINAL_REVEAL')
    assert.equal(store.getState().matchesRemaining, 2)
    advance(store, 6, STUDY_CENTERS.root, fps)
    assert.equal(store.getState().phase, 'COMPLETE')
    assert.equal(notifications, 5)
    stop()
  })
}

test('24 active seconds, discovery memory across matches, and an honest third-match recovery', () => {
  const store = ready()
  burn(store)
  advance(store, DISCOVERY_SECONDS, STUDY_CENTERS.root)
  advance(store, 0.43, STUDY_CENTERS.leaf)
  const partial = store.frame.discoveries.leaf
  advance(store, 23 - store.frame.elapsed)
  assert.ok(Math.abs(store.frame.burn - 23 / BURN_DURATION_SECONDS) < 1e-8)
  assert.equal(store.getState().phase, 'BURNING')
  advance(store, 1.02)
  assert.equal(store.getState().phase, 'EXTINGUISHING')
  advance(store, 1.5)
  assert.equal(store.getState().phase, 'READY_NEXT')
  assert.equal(store.frame.discoveries.root, 1)
  assert.equal(store.frame.discoveries.leaf, partial)
  burn(store)
  advance(store, BURN_DURATION_SECONDS + 1.5)
  burn(store)
  assert.equal(store.matchesInBox, 0)
  advance(store, BURN_DURATION_SECONDS + 1.5)
  assert.equal(store.getState().phase, 'FINAL_REVEAL')
  assert.equal(store.frame.recovered, true)
  assert.equal(store.getState().totalDiscoveriesCount, 1)
  assert.equal(store.getState().allDiscovered, false)
  advance(store, 3.5)
  assert.equal(store.getState().phase, 'COMPLETE')
})

test('a hidden tab pauses ignition, burn and discovery and cancels a live strike', () => {
  const store = ready()
  store.pickupMatch()
  store.beginGesture(6, sx, sy - 0.26)
  store.moveGesture(6, sx, sy - 0.1)
  assert.equal(store.getState().phase, 'STRIKING')
  store.setSuspended(true)
  assert.equal(store.getState().phase, 'HOLDING')
  assert.equal(store.moveGesture(6, sx, sy + 0.3), 0)
  store.setSuspended(false)
  store.ignite()
  store.setSuspended(true)
  store.tick(370, ...STUDY_CENTERS.root)
  assert.equal(store.getState().phase, 'IGNITING')
  store.setSuspended(false)
  advance(store, 0.65)
  advance(store, 0.4, STUDY_CENTERS.root)
  const burn = store.frame.burn
  const root = store.frame.discoveries.root
  store.setSuspended(true)
  store.tick(370, ...STUDY_CENTERS.root)
  assert.equal(store.frame.burn, burn)
  assert.equal(store.frame.discoveries.root, root)
  store.setSuspended(false)
  advance(store, 0.86, STUDY_CENTERS.root)
  assert.equal(store.frame.discoveries.root, 1)
  assert.equal(store.getState().phase, 'BURNING')
})

test('replay invalidates ignition, expiration, pending resolution, active finale and completion', () => {
  const store = ready()
  store.toggleMute()
  store.setReducedMotion(true)

  for (const phase of ['IGNITING', 'EXTINGUISHING', 'BURNING', 'FINAL_REVEAL', 'COMPLETE']) {
    strike(store)
    if (phase !== 'IGNITING') advance(store, 0.65)
    if (phase === 'EXTINGUISHING') advance(store, BURN_DURATION_SECONDS + 0.1)
    if (phase === 'BURNING' || phase === 'FINAL_REVEAL' || phase === 'COMPLETE') {
      for (const id of STUDY_IDS) advance(store, DISCOVERY_SECONDS, STUDY_CENTERS[id])
      if (phase !== 'BURNING') advance(store, 0.87)
      if (phase === 'COMPLETE') advance(store, 0.56)
    }
    assert.equal(store.getState().phase, phase)
    const run = store.getState().run
    store.resetExperience()
    assert.equal(store.getState().run, run + 1)
    assert.equal(store.getState().phase, 'ARRIVAL')
    assert.deepEqual(store.frame.discoveries, { root: 0, leaf: 0, bloom: 0 })
    assert.equal(store.matchesInBox, 3)
    assert.equal(store.frame.burn, 0)
    assert.equal(store.getState().isMuted, true)
    assert.equal(store.getState().reducedMotion, true)
    advance(store, 8)
    assert.equal(store.getState().phase, 'READY')
  }
  assert.equal(store.getState().run, 5)
})

test('artwork pixels, plate UVs, world points, and offset canvas raycasting agree after resize', () => {
  assert.deepEqual(pixelToUv([0, 0]), [0, 1])
  assert.deepEqual(pixelToUv([ARTWORK_UNITS, ARTWORK_UNITS]), [1, 0])
  assert.deepEqual(uvToWorld([0.5, 0.5]), [PLATE.x, PLATE.y])

  for (const [width, height] of [[1440, 900], [1920, 1080], [390, 844]]) {
    const aspect = width / height
    const stage = stageLayout(aspect)
    const local = worldToBox(...boxToWorld(sx, -0.22, stage), stage)
    assert.ok(Math.hypot(local[0] - sx, local[1] + 0.22) < 1e-12)
    const half = stage.height / 2
    const camera = new OrthographicCamera(-half * aspect, half * aspect, half, -half, 0.1, 30)
    camera.position.set(stage.x, stage.y - CAMERA_LEAN, 7)
    camera.lookAt(stage.x, stage.y, 0)
    camera.updateMatrixWorld()

    const rect = { left: 32, top: 64, width, height }
    const actual = new Vector3()
    for (const id of STUDY_IDS) {
      const uv = pixelToUv(STUDIES[id].pixel)
      const center = STUDY_CENTERS[id]
      assert.deepEqual(center, uvToWorld(uv))
      const back = worldToUv(...center)
      assert.ok(Math.hypot(back[0] - uv[0], back[1] - uv[1]) < 1e-12)

      const ndc = new Vector3(...center, CARRY_Z).project(camera)
      const px = rect.left + (ndc.x + 1) * rect.width / 2
      const py = rect.top + (1 - ndc.y) * rect.height / 2
      assert.equal(screenToTableWorld(px, py, rect, camera, CARRY_Z, actual), true)
      assert.ok(actual.distanceTo(new Vector3(...center, CARRY_Z)) < 1e-10)

      // A visitor aims at the visible paper, below the plane the flame travels on.
      const ink = new Vector3(...center, PLATE.z).project(camera)
      assert.ok(Math.abs(ink.x) < 1 && Math.abs(ink.y) < 1)
      assert.equal(screenToTableWorld(
        rect.left + (ink.x + 1) * rect.width / 2,
        rect.top + (1 - ink.y) * rect.height / 2,
        rect, camera, CARRY_Z, actual,
      ), true)
      assert.ok(Math.hypot(actual.x - center[0], actual.y - center[1]) < STUDIES[id].radius * .1)
    }
    assert.equal(screenToTableWorld(0, 0, { ...rect, width: 0 }, camera, CARRY_Z, actual), false)
  }
})
