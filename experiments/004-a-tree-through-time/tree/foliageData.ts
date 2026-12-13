import { InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Quaternion, Vector3 } from 'three'
import { terrainHeight, terrainNormal } from '../environment/terrain.ts'
import { TREE_SEED, type LeafEvaluationInput } from '../timeline/constants.ts'
import { createRng, lerp, rngRange } from '../utils/rng.ts'
import type { MapleSkeleton } from './treeSkeleton.ts'

export interface FoliageDataset {
  count: number
  attachPos: Float32Array
  attachRot: Float32Array
  landPos: Float32Array
  landRot: Float32Array
  timing: Float32Array // (growStart, autumnStart, detachTime, fallDuration)
  visual: Float32Array // (leafScale, colorSeed, driftPhase, saplingFlag)
}

/**
 * Generates deterministic per-instance attributes for all canopy, sapling,
 * and fallen leaves. Zero allocations at runtime.
 */
export function createFoliageDataset(
  skeleton: MapleSkeleton,
  count: number,
  seed = TREE_SEED + 101,
): FoliageDataset {
  const rng = createRng(seed)

  const attachPos = new Float32Array(count * 3)
  const attachRot = new Float32Array(count * 3)
  const landPos = new Float32Array(count * 3)
  const landRot = new Float32Array(count * 3)
  const timing = new Float32Array(count * 4)
  const visual = new Float32Array(count * 4)

  const saplingAnchors = skeleton.leafAnchors.filter((a) => a.isSapling)
  const canopyAnchors = skeleton.leafAnchors.filter((a) => !a.isSapling)

  const up = new Vector3(0, 1, 0)
  const tNorm = new Vector3()
  const quat = new Quaternion()

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const i4 = i * 4

    const isSapling = i < saplingAnchors.length
    const anchor = isSapling
      ? saplingAnchors[i]
      : canopyAnchors[Math.floor(rng() * canopyAnchors.length)]

    // Organic cluster spray around the twig anchor
    const sprayRadius = isSapling ? rngRange(rng, 0.02, 0.14) : rngRange(rng, 0.05, 0.48)
    const theta = rng() * Math.PI * 2
    const phi = Math.acos(rngRange(rng, -0.75, 0.85))
    const ax = anchor.position.x + Math.sin(phi) * Math.cos(theta) * sprayRadius
    const ay = anchor.position.y + Math.cos(phi) * sprayRadius * 0.65
    const az = anchor.position.z + Math.sin(phi) * Math.sin(theta) * sprayRadius

    attachPos[i3] = ax
    attachPos[i3 + 1] = ay
    attachPos[i3 + 2] = az

    // Natural leaf droop & orientation around twig
    const yaw = Math.atan2(anchor.direction.x, anchor.direction.z) + rngRange(rng, -1.35, 1.35)
    const pitch = rngRange(rng, -0.45, 0.62)
    const roll = rngRange(rng, -0.42, 0.42)
    attachRot[i3] = pitch
    attachRot[i3 + 1] = yaw
    attachRot[i3 + 2] = roll

    // -------------------------------------------------------------------------
    // Landing position: dense irregular scarlet carpet under canopy & roots,
    // with some leaves drifting toward the foreground (+z)
    // -------------------------------------------------------------------------
    const dropBias = rng()
    let lx: number
    let lz: number

    if (dropBias < 0.72) {
      // Settle near projected canopy position with organic lateral scatter
      lx = ax * rngRange(rng, 0.72, 1.12) + rngRange(rng, -1.25, 1.25)
      lz = az * rngRange(rng, 0.72, 1.12) + rngRange(rng, -1.1, 1.45)
    } else if (dropBias < 0.9) {
      // Dense ring around trunk & surface roots
      const rAngle = rng() * Math.PI * 2
      const rDist = Math.pow(rng(), 0.75) * 4.6 + 0.45
      lx = Math.cos(rAngle) * rDist
      lz = Math.sin(rAngle) * rDist + 0.35
    } else {
      // Foreground & clearing scatter
      const rAngle = rngRange(rng, -0.3, Math.PI + 0.3)
      const rDist = rngRange(rng, 3.2, 8.8)
      lx = Math.cos(rAngle) * rDist
      lz = Math.sin(rAngle) * rDist
    }

    // Keep leaves from stacking directly inside the trunk core
    const distFromCenter = Math.hypot(lx, lz)
    if (distFromCenter < 0.68) {
      const pushAngle = Math.atan2(lz, lx) || rng() * Math.PI * 2
      lx = Math.cos(pushAngle) * rngRange(rng, 0.7, 1.25)
      lz = Math.sin(pushAngle) * rngRange(rng, 0.7, 1.25)
    }

    const groundY = terrainHeight(lx, lz)
    // Slight layered thickness in the carpet (0.014 to 0.068 above ground)
    const carpetThickness = distFromCenter < 5.2 ? rngRange(rng, 0.016, 0.068) : rngRange(rng, 0.012, 0.036)
    landPos[i3] = lx
    landPos[i3 + 1] = groundY + carpetThickness
    landPos[i3 + 2] = lz

    // Align fallen leaf to terrain normal + random yaw + gentle curl
    const [nx, ny, nz] = terrainNormal(lx, lz)
    tNorm.set(nx, ny, nz)
    quat.setFromUnitVectors(up, tNorm)
    const slopeTiltX = Math.asin(Math.max(-0.6, Math.min(0.6, tNorm.z)))
    const slopeTiltZ = -Math.asin(Math.max(-0.6, Math.min(0.6, tNorm.x)))

    landRot[i3] = slopeTiltX + rngRange(rng, -0.18, 0.18)
    landRot[i3 + 1] = rng() * Math.PI * 2
    landRot[i3 + 2] = slopeTiltZ + rngRange(rng, -0.2, 0.2)

    // -------------------------------------------------------------------------
    // Timeline timings: growth, autumn shift, detachment, fall duration
    // -------------------------------------------------------------------------
    const growStart = isSapling ? 0.0 : Math.min(0.41, anchor.growStart + rngRange(rng, -0.02, 0.04))

    // Outer/upper canopy turns autumn slightly earlier; inner lower canopy follows
    const autumnStart = lerp(0.58, 0.66, 1.0 - anchor.canopyZone * 0.65) + rngRange(rng, -0.025, 0.025)

    // ~96% of canopy leaves detach between 0.73 and 0.90; ~4% remain on bare tree
    const staysOnTree = !isSapling && rng() < 0.042
    const detachTime = isSapling
      ? 1.5
      : staysOnTree
        ? 1.15
        : 0.73 + rng() * 0.175
    const fallDuration = rngRange(rng, 0.045, 0.095)

    timing[i4] = growStart
    timing[i4 + 1] = autumnStart
    timing[i4 + 2] = detachTime
    timing[i4 + 3] = fallDuration

    // Visual attributes
    const leafScale = isSapling ? rngRange(rng, 0.14, 0.22) : rngRange(rng, 0.26, 0.44)
    const colorSeed = rng()
    const driftPhase = rng() * Math.PI * 2

    visual[i4] = leafScale
    visual[i4 + 1] = colorSeed
    visual[i4 + 2] = driftPhase
    visual[i4 + 3] = isSapling ? 1.0 : 0.0
  }

  return {
    count,
    attachPos,
    attachRot,
    landPos,
    landRot,
    timing,
    visual,
  }
}

export function attachFoliageAttributes(
  geometry: InstancedBufferGeometry,
  dataset: FoliageDataset,
): void {
  geometry.setAttribute('aAttachPos', new InstancedBufferAttribute(dataset.attachPos, 3))
  geometry.setAttribute('aAttachRot', new InstancedBufferAttribute(dataset.attachRot, 3))
  geometry.setAttribute('aLandPos', new InstancedBufferAttribute(dataset.landPos, 3))
  geometry.setAttribute('aLandRot', new InstancedBufferAttribute(dataset.landRot, 3))
  geometry.setAttribute('aTiming', new InstancedBufferAttribute(dataset.timing, 4))
  geometry.setAttribute('aVisual', new InstancedBufferAttribute(dataset.visual, 4))
}

export function initializeIdentityInstances(mesh: {
  count: number
  setMatrixAt: (i: number, m: Matrix4) => void
  instanceMatrix: { needsUpdate: boolean }
}): void {
  const identity = new Matrix4()
  for (let i = 0; i < mesh.count; i++) {
    mesh.setMatrixAt(i, identity)
  }
  mesh.instanceMatrix.needsUpdate = true
}

export function getLeafSampleForTest(dataset: FoliageDataset, index: number): LeafEvaluationInput {
  const i3 = index * 3
  const i4 = index * 4
  return {
    attachPos: [dataset.attachPos[i3], dataset.attachPos[i3 + 1], dataset.attachPos[i3 + 2]],
    attachRot: [dataset.attachRot[i3], dataset.attachRot[i3 + 1], dataset.attachRot[i3 + 2]],
    landPos: [dataset.landPos[i3], dataset.landPos[i3 + 1], dataset.landPos[i3 + 2]],
    landRot: [dataset.landRot[i3], dataset.landRot[i3 + 1], dataset.landRot[i3 + 2]],
    growStart: dataset.timing[i4],
    autumnStart: dataset.timing[i4 + 1],
    detachTime: dataset.timing[i4 + 2],
    fallDuration: dataset.timing[i4 + 3],
    leafScale: dataset.visual[i4],
    colorSeed: dataset.visual[i4 + 1],
    driftPhase: dataset.visual[i4 + 2],
    isSapling: dataset.visual[i4 + 3] > 0.5,
  }
}
