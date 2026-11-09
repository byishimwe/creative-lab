import assert from 'node:assert/strict'
import test from 'node:test'
import { OrthographicCamera, Vector3 } from 'three'
import {
  BURN_DURATION_SECONDS, DISCOVERY_SECONDS, ExperienceStore, scrapeDistance,
} from '../experiments/001-by-firelight/interaction/experienceStore.ts'
import {
  ARTWORK, BOX, CAMERA_HEIGHT, CAMERA_LEAN, CARRY_Z, THEATRE, LANDMARKS, LANDMARK_CENTERS, LANDMARK_IDS,
  LANDMARK_PHOTO, BOX_BOUNDS, PHOTO_BOX, THEATRE_BOUNDS, boxToWorld, exploreFraming, layerY,
  parkedMatchbox, photoPixel, photoPoint, pixelToUv, projectPhotoPoint, stageLayout, uvToWorld, worldToBox, worldToUv,
} from '../experiments/001-by-firelight/interaction/stageLayout.ts'
import { CameraComposition } from '../experiments/001-by-firelight/interaction/cameraComposition.ts'
import { screenToTableWorld } from '../experiments/001-by-firelight/interaction/pointerMapping.ts'
import { createDiscoveryField } from '../experiments/001-by-firelight/interaction/discoveryField.ts'
import { referenceLandmarkField } from '../experiments/001-by-firelight/interaction/referenceLandmarks.ts'

const away = [-8, -8]

const sx = BOX.strikerX
const sy = 0

test('reference landmarks line up with the held match and empty tabletop has no coverage', () => {
  for (const id of LANDMARK_IDS) {
    const position = LANDMARK_CENTERS[id]
    const pixel = photoPixel(...position, CARRY_Z)
    assert.ok(Math.hypot(pixel[0] - LANDMARK_PHOTO[id][0], pixel[1] - LANDMARK_PHOTO[id][1]) < 1e-8)
    assert.equal(referenceLandmarkField(id, ...position), 1)
    assert.equal(referenceLandmarkField(id, ...photoPoint([410, 338], CARRY_Z)), 0)
  }
})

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

test('a deliberate scrape can accumulate over many small pointer moves', () => {
  const store = ready()
  store.pickupMatch()
  assert.equal(store.beginGesture(1, sx, -.23), true)
  for (let step = 1; step <= 30; step++) store.moveGesture(1, sx, -.23 + step * .009)
  assert.equal(store.getState().phase, 'STRIKING')
  assert.equal(store.getState().matchesRemaining, 3)
  for (let step = 31; step <= 40; step++) store.moveGesture(1, sx, -.23 + step * .009)
  assert.equal(store.getState().phase, 'IGNITING')
  assert.equal(store.getState().matchesRemaining, 2)
})

for (const fps of [30, 60, 120]) {
  test(`real discoveries accumulate at ${fps} Hz, persist and resolve a natural finale`, () => {
    const store = ready()
    burn(store)
    let notifications = 0
    const stop = store.subscribe(() => { notifications++ })
    advance(store, 0.5, LANDMARK_CENTERS.flowers, fps)
    const partial = store.frame.discoveries.flowers
    assert.ok(Math.abs(partial - 0.5 / DISCOVERY_SECONDS) < 1e-9)
    assert.equal(store.getState().totalDiscoveriesCount, 0)
    assert.equal(notifications, 0)
    advance(store, 0.3, away, fps)
    assert.equal(store.frame.discoveries.flowers, partial)
    advance(store, 0.75, LANDMARK_CENTERS.flowers, fps)
    assert.deepEqual(store.frame.discoveries, { flowers: 1, bridge: 0, pavilion: 0 })
    assert.equal(store.getState().totalDiscoveriesCount, 1)
    advance(store, 0.28, LANDMARK_CENTERS.flowers, fps)
    assert.equal(notifications, 1)
    for (const id of ['bridge', 'pavilion']) advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS[id], fps)
    assert.equal(store.getState().totalDiscoveriesCount, 3)
    assert.equal(store.getState().allDiscovered, true)
    assert.equal(store.getState().ending, null)
    assert.equal(notifications, 3)
    advance(store, 0.9, away, fps)
    assert.equal(store.getState().phase, 'FINAL_REVEAL')
    assert.equal(store.getState().ending, 'complete')
    assert.equal(store.getState().finaleTitleVisible, false)
    assert.equal(store.getState().matchesRemaining, 2)
    advance(store, 6, LANDMARK_CENTERS.flowers, fps)
    assert.equal(store.getState().phase, 'COMPLETE')
    assert.equal(notifications, 6)
    stop()
  })
}

test('24 active seconds, discovery memory across matches, and an honest third-match recovery', () => {
  const store = ready()
  burn(store)
  advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS.flowers)
  advance(store, 0.43, LANDMARK_CENTERS.bridge)
  const partial = store.frame.discoveries.bridge
  advance(store, 23 - store.frame.elapsed)
  assert.ok(Math.abs(store.frame.burn - 23 / BURN_DURATION_SECONDS) < 1e-8)
  assert.equal(store.getState().phase, 'BURNING')
  advance(store, 1.02)
  assert.equal(store.getState().phase, 'EXTINGUISHING')
  advance(store, 1.5)
  assert.equal(store.getState().phase, 'READY_NEXT')
  assert.equal(store.frame.discoveries.flowers, 1)
  assert.equal(store.frame.discoveries.bridge, partial)
  burn(store)
  advance(store, BURN_DURATION_SECONDS + 1.5)
  burn(store)
  assert.equal(store.matchesInBox, 0)
  advance(store, BURN_DURATION_SECONDS + 1.5)
  assert.equal(store.getState().phase, 'FINAL_REVEAL')
  assert.equal(store.getState().ending, 'incomplete')
  assert.equal(store.getState().totalDiscoveriesCount, 1)
  assert.equal(store.getState().allDiscovered, false)
  advance(store, 3.5)
  assert.equal(store.getState().phase, 'COMPLETE')
})

for (const count of [0, 1, 2]) {
  test(`an incomplete ending preserves exactly ${count} earned landmarks and resets cleanly`, () => {
    const store = ready()
    for (let match = 0; match < 3; match++) {
      burn(store)
      if (match < count) advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS[LANDMARK_IDS[match]])
      advance(store, BURN_DURATION_SECONDS + 1.4)
    }
    assert.equal(store.getState().ending, 'incomplete')
    assert.equal(store.getState().matchesRemaining, 0)
    assert.equal(store.getState().totalDiscoveriesCount, count)
    assert.deepEqual(LANDMARK_IDS.map(id => store.frame.discoveries[id]), [0, 1, 2].map(i => Number(i < count)))
    assert.equal(store.pickupMatch(), false)
    assert.equal(store.ignite(), false)
    advance(store, 3)
    assert.equal(store.getState().phase, 'COMPLETE')
    assert.equal(store.getState().finaleTitleVisible, true)
    store.resetExperience()
    assert.equal(store.getState().ending, null)
    assert.equal(store.getState().finaleTitleVisible, false)
    assert.equal(store.matchesInBox, 3)
    assert.deepEqual(store.frame.discoveries, { flowers: 0, bridge: 0, pavilion: 0 })
  })
}

test('all three matches can contribute to the complete ending, even at the fuel boundary', () => {
  const store = ready()
  for (const id of LANDMARK_IDS) {
    burn(store)
    if (id === 'pavilion') advance(store, BURN_DURATION_SECONDS - DISCOVERY_SECONDS - store.frame.elapsed)
    advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS[id])
    if (id !== 'pavilion') advance(store, BURN_DURATION_SECONDS + 1.4)
  }
  assert.equal(store.getState().allDiscovered, true)
  advance(store, 0.9)
  assert.equal(store.getState().ending, 'complete')
  assert.equal(store.getState().matchesRemaining, 0)
  store.setReducedMotion(true)
  advance(store, .9)
  assert.equal(store.getState().phase, 'COMPLETE')
})

test('a second match can finish the theatre in reverse landmark order', () => {
  const store = ready()
  burn(store)
  advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS.pavilion)
  advance(store, BURN_DURATION_SECONDS + 1.4)
  burn(store)
  advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS.bridge)
  advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS.flowers)
  advance(store, 1)
  assert.equal(store.getState().ending, 'complete')
  assert.equal(store.getState().matchesRemaining, 1)
})

test('the coverage field follows cut paper and excludes empty space, fine noise and unrelated channels', () => {
  const side = 64
  const atlas = new Uint8Array(side * side * 4)
  atlas[(19 * side + 14) * 4] = 150
  atlas[(46 * side + 50) * 4 + 1] = 42
  atlas[(42 * side + 49) * 4 + 3] = 255
  const field = createDiscoveryField(atlas, side)
  const [paperX, paperY] = uvToWorld([14.5 / side, 1 - 19.5 / side])
  const ink = [paperX, paperY - layerY(0, LANDMARKS.flowers.z)]
  const nearby = [ink[0] + .16, ink[1]]
  assert.ok(field('flowers', ...ink) > .99)
  assert.ok(field('flowers', ...nearby) > 0 && field('flowers', ...nearby) < 1)
  assert.equal(field('bridge', ...uvToWorld([50.5 / side, 1 - 46.5 / side])), 0)
  assert.equal(field('pavilion', ...uvToWorld([49.5 / side, 1 - 42.5 / side])), 0)
  const store = ready()
  store.setDiscoveryField(field)
  burn(store)
  advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS.flowers)
  assert.equal(store.frame.discoveries.flowers, 0)
  advance(store, DISCOVERY_SECONDS / 2, ink)
  advance(store, DISCOVERY_SECONDS, nearby)
  assert.equal(store.frame.discoveries.flowers, 1)
  assert.equal(store.getState().totalDiscoveriesCount, 1)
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
  store.tick(370, ...LANDMARK_CENTERS.flowers)
  assert.equal(store.getState().phase, 'IGNITING')
  store.setSuspended(false)
  advance(store, 0.65)
  advance(store, 0.4, LANDMARK_CENTERS.flowers)
  const burn = store.frame.burn
  const flowers = store.frame.discoveries.flowers
  store.setSuspended(true)
  store.tick(370, ...LANDMARK_CENTERS.flowers)
  assert.equal(store.frame.burn, burn)
  assert.equal(store.frame.discoveries.flowers, flowers)
  store.setSuspended(false)
  advance(store, 0.86, LANDMARK_CENTERS.flowers)
  assert.equal(store.frame.discoveries.flowers, 1)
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
      for (const id of LANDMARK_IDS) advance(store, DISCOVERY_SECONDS, LANDMARK_CENTERS[id])
      if (phase !== 'BURNING') advance(store, 0.87)
      if (phase === 'COMPLETE') advance(store, 0.86)
    }
    assert.equal(store.getState().phase, phase)
    const run = store.getState().run
    store.resetExperience()
    assert.equal(store.getState().run, run + 1)
    assert.equal(store.getState().phase, 'ARRIVAL')
    assert.deepEqual(store.frame.discoveries, { flowers: 0, bridge: 0, pavilion: 0 })
    assert.equal(store.matchesInBox, 3)
    assert.equal(store.frame.burn, 0)
    assert.equal(store.getState().isMuted, true)
    assert.equal(store.getState().reducedMotion, true)
    advance(store, 8)
    assert.equal(store.getState().phase, 'READY')
  }
  assert.equal(store.getState().run, 5)
})

test('artwork pixels, stage UVs, world points, and offset canvas raycasting agree after resize', () => {
  assert.deepEqual(pixelToUv([0, 0]), [0, 1])
  assert.deepEqual(pixelToUv([ARTWORK.width, ARTWORK.height]), [1, 0])
  assert.deepEqual(uvToWorld([0.5, 0.5]), [THEATRE.x, THEATRE.y])

  for (const [width, height] of [[1440, 900], [1920, 1080], [1366, 768], [390, 844], [375, 667]]) {
    const aspect = width / height
    const stage = stageLayout(aspect)
    const local = worldToBox(...boxToWorld(sx, -0.22, stage), stage)
    assert.ok(Math.hypot(local[0] - sx, local[1] + 0.22) < 1e-12)
    const half = stage.height / 2
    const camera = new OrthographicCamera(-half * aspect, half * aspect, half, -half, 0.1, 30)
    camera.position.set(stage.x, stage.y - CAMERA_LEAN, CAMERA_HEIGHT)
    camera.lookAt(stage.x, stage.y, 0)
    camera.updateMatrixWorld()

    const rect = { left: 32, top: 64, width, height }
    const actual = new Vector3()
    for (const id of LANDMARK_IDS) {
      const uv = pixelToUv(LANDMARKS[id].pixel)
      const center = LANDMARK_CENTERS[id]
      const world = uvToWorld(uv)
      assert.ok(Math.abs(center[0] - world[0]) < 1e-12)
      assert.ok(Math.abs(layerY(center[1], LANDMARKS[id].z) - world[1]) < 1e-12)
      const back = worldToUv(...world)
      assert.ok(Math.hypot(back[0] - uv[0], back[1] - uv[1]) < 1e-12)

      const ndc = new Vector3(...center, CARRY_Z).project(camera)
      const px = rect.left + (ndc.x + 1) * rect.width / 2
      const py = rect.top + (1 - ndc.y) * rect.height / 2
      assert.equal(screenToTableWorld(px, py, rect, camera, CARRY_Z, actual), true)
      assert.ok(actual.distanceTo(new Vector3(...center, CARRY_Z)) < 1e-10)

      // A visitor aims at the visible cutout at its own depth below the flame.
      const ink = new Vector3(...world, LANDMARKS[id].z).project(camera)
      assert.ok(Math.abs(ink.x) < 1 && Math.abs(ink.y) < 1)
      assert.equal(screenToTableWorld(
        rect.left + (ink.x + 1) * rect.width / 2,
        rect.top + (1 - ink.y) * rect.height / 2,
        rect, camera, CARRY_Z, actual,
      ), true)
      assert.ok(Math.hypot(actual.x - center[0], actual.y - center[1]) < 1e-10)
    }
    assert.equal(screenToTableWorld(0, 0, { ...rect, width: 0 }, camera, CARRY_Z, actual), false)
  }
})

function compositionJourney(reducedMotion = false) {
  const store = new ExperienceStore()
  const camera = new CameraComposition()
  store.setReducedMotion(reducedMotion)
  const step = 1 / 60
  function advanceComposition(seconds, point = away) {
    for (let elapsed = 0; elapsed < seconds - 1e-10; elapsed += step) {
      camera.update(store.getState(), store.frame.elapsed, store.finaleProgress, step)
      store.tick(step, ...point, camera.wideSettled)
    }
  }
  advanceComposition(.4)
  return { store, camera, advanceComposition }
}

test('camera waits for a real strike and restores a pickable box between all three matches', () => {
  const { store, camera, advanceComposition: play } = compositionJourney()
  assert.equal(camera.wideSettled, true)
  assert.equal(store.pickupMatch(), true)
  store.beginGesture(1, sx, -.25)
  store.moveGesture(1, sx, -.24)
  store.cancelGesture()
  play(.6)
  assert.equal(store.getState().phase, 'HOLDING')
  assert.equal(camera.blend, 0)
  store.ignite()

  for (let match = 1; match <= 3; match++) {
    play(.45)
    assert.ok(camera.blend > 0 && camera.blend < 1)
    play(1.1, LANDMARK_CENTERS.flowers)
    assert.equal(camera.blend, 1)
    play(.7, LANDMARK_CENTERS.flowers)
    assert.equal(store.frame.discoveries.flowers, 1)
    play(.35, LANDMARK_CENTERS.bridge)
    const bridge = store.frame.discoveries.bridge
    play(BURN_DURATION_SECONDS - store.frame.elapsed + 1.5)
    assert.equal(store.pickupMatch(), false)
    assert.equal(store.frame.discoveries.bridge, bridge)
    if (match < 3) {
      assert.equal(store.getState().phase, 'EXTINGUISHING')
      assert.ok(camera.blend > 0 && camera.blend < 1)
      play(.5)
      assert.equal(store.getState().phase, 'READY_NEXT')
      assert.equal(camera.wideSettled, true)
      strike(store)
    } else {
      assert.equal(store.getState().phase, 'FINAL_REVEAL')
      assert.equal(store.getState().ending, 'incomplete')
      assert.equal(camera.blend, 1)
      play(4)
      assert.equal(store.getState().phase, 'COMPLETE')
      assert.equal(camera.wideSettled, true)
    }
  }
})

test('an early successful reveal holds close, settles wide, and replay cancels a partial reframe', () => {
  const { store, camera, advanceComposition: play } = compositionJourney()
  strike(store)
  play(.7)
  for (const id of LANDMARK_IDS) play(DISCOVERY_SECONDS + .04, LANDMARK_CENTERS[id])
  play(1)
  assert.equal(store.getState().ending, 'complete')
  assert.equal(store.getState().matchesRemaining, 2)
  assert.equal(camera.blend, 1)
  play(4)
  assert.equal(store.getState().phase, 'FINAL_REVEAL')
  assert.ok(camera.blend > 0 && camera.blend < 1)
  play(1.5)
  assert.equal(store.getState().phase, 'COMPLETE')
  assert.equal(camera.wideSettled, true)
  store.resetExperience()
  play(.4)
  strike(store)
  play(.5)
  assert.ok(camera.blend > 0 && camera.blend < 1)
  store.resetExperience()
  play(.4)
  assert.equal(camera.wideSettled, true)
  assert.equal(store.getState().phase, 'READY')
  assert.equal(store.matchesInBox, 3)
})

test('reduced motion snaps between compositions without skipping recovery', () => {
  const { store, camera, advanceComposition: play } = compositionJourney(true)
  strike(store)
  play(.3)
  assert.equal(camera.blend, 1)
  play(BURN_DURATION_SECONDS + 2)
  assert.equal(camera.wideSettled, true)
  assert.equal(store.getState().phase, 'READY_NEXT')
  assert.equal(store.matchesInBox, 2)
})

test('wide photo bounds share the cluster axis, and close and intermediate cameras map the same cutouts', () => {
  for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1024, 768], [390, 844], [375, 667]]) {
    const aspect = width / height
    const wide = stageLayout(aspect, height)
    const close = exploreFraming(aspect, wide.height)
    const theatreCenter = [(THEATRE_BOUNDS.left + THEATRE_BOUNDS.right) / 2, (THEATRE_BOUNDS.top + THEATRE_BOUNDS.bottom) / 2]
    const boxOffset = [photoPixel(wide.boxX, wide.boxY, 0), photoPixel(PHOTO_BOX.x, PHOTO_BOX.y, 0)]
    const boxCorner = (x, y) => projectPhotoPoint([x + boxOffset[0][0] - boxOffset[1][0], y + boxOffset[0][1] - boxOffset[1][1]], wide, aspect)
    const [left, top] = boxCorner(BOX_BOUNDS.left, BOX_BOUNDS.top)
    const [right, bottom] = boxCorner(BOX_BOUNDS.right, BOX_BOUNDS.bottom)
    assert.ok(left > 0 && top > 0 && right < 1 && bottom < 1)
    if (!wide.stacked) {
      assert.ok(Math.abs((left + right) / 2 - wide.clusterX) < 1e-10)
      assert.ok(Math.abs((wide.clusterTop + bottom) / 2 - projectPhotoPoint(theatreCenter, wide, aspect)[1]) < 1e-10)
    }
    const [cx, cy] = projectPhotoPoint(theatreCenter, close, aspect)
    assert.ok(Math.hypot(cx - .5, cy - .5) < 1e-10)
    assert.ok(close.height < wide.height)
    const parked = parkedMatchbox(wide, close, aspect)
    const [parkX, parkY] = photoPixel(parked.boxX, parked.boxY, 0)
    const [sourceX, sourceY] = boxOffset[1]
    const [shadowRight, sleeveTop] = projectPhotoPoint(
      [617 + parkX - sourceX, BOX_BOUNDS.top - 5 + parkY - sourceY], close, aspect,
    )
    if (wide.stacked) {
      assert.equal(parked.boxX, wide.boxX)
      assert.ok(parked.boxY < wide.boxY && sleeveTop > 1)
    } else {
      assert.equal(parked.boxY, wide.boxY)
      assert.ok(parked.boxX < wide.boxX && shadowRight < 0)
    }
    const rect = { left: 13, top: 27, width, height }
    const ray = new Vector3()
    const composition = new CameraComposition()
    for (const blend of [0, .4, 1]) {
      composition.blend = blend
      const frame = composition.framing(wide, close)
      const half = frame.height / 2
      const camera = new OrthographicCamera(-half * aspect, half * aspect, half, -half, .1, 30)
      camera.position.set(frame.x, frame.y - CAMERA_LEAN, CAMERA_HEIGHT)
      camera.lookAt(frame.x, frame.y, 0)
      camera.updateMatrixWorld()
      for (const id of LANDMARK_IDS) {
        const screen = projectPhotoPoint(LANDMARK_PHOTO[id], frame, aspect)
        assert.equal(screenToTableWorld(rect.left + width * screen[0], rect.top + height * screen[1], rect, camera, CARRY_Z, ray), true)
        assert.ok(ray.distanceTo(new Vector3(...LANDMARK_CENTERS[id], CARRY_Z)) < 1e-10)
      }
    }
  }
})
