import { CatmullRomCurve3, Vector3 } from 'three'
import { terrainHeight } from '../environment/terrain.ts'
import { TREE_SEED } from '../timeline/constants.ts'
import { createRng, lerp, rngRange } from '../utils/rng.ts'

export type BranchOrder = 0 | 1 | 2 | 3 | 4

export interface BranchSegment {
  id: number
  order: BranchOrder
  isRoot: boolean
  curve: CatmullRomCurve3
  baseRadius: number
  tipRadius: number
  parentOrigin: Vector3
  growStart: number
  growEnd: number
  tubularSegments: number
  radialSegments: number
}

export interface LeafAnchor {
  position: Vector3
  direction: Vector3
  growStart: number
  isSapling: boolean
  canopyZone: number // 0..1 spatial variation for autumn progression
}

export interface MapleSkeleton {
  branches: BranchSegment[]
  leafAnchors: LeafAnchor[]
  bounds: {
    minX: number
    maxX: number
    minY: number
    maxY: number
    minZ: number
    maxZ: number
    width: number
    height: number
  }
}

/**
 * Generates the monumental Japanese maple skeleton:
 * - Mature height ~8.4 units, canopy spread ~13.6 units (~1.62x height).
 * - Order 0: Curved, fluted central trunk + 7 surface buttress roots hugging terrain.
 * - Order 1: 4 hand-authored asymmetric primary leaders.
 * - Order 2: ~20 structural secondary limbs.
 * - Order 3: ~75 layered tertiary branches.
 * - Order 4: ~260 fine terminal twigs supporting foliage clusters.
 */
export function createMapleSkeleton(seed = TREE_SEED): MapleSkeleton {
  const rng = createRng(seed)
  const branches: BranchSegment[] = []
  const leafAnchors: LeafAnchor[] = []
  let nextId = 0

  const trunkBaseY = terrainHeight(0, 0) - 0.28

  // ---------------------------------------------------------------------------
  // Order 0: Monumental Trunk (gentle organic S-curve, thick weathered base)
  // ---------------------------------------------------------------------------
  const trunkCurve = new CatmullRomCurve3([
    new Vector3(0.0, trunkBaseY, 0.0),
    new Vector3(-0.08, 0.45, 0.04),
    new Vector3(-0.18, 1.35, 0.08),
    new Vector3(-0.1, 2.25, 0.02),
    new Vector3(0.02, 3.15, -0.05),
  ])

  branches.push({
    id: nextId++,
    order: 0,
    isRoot: false,
    curve: trunkCurve,
    baseRadius: 0.8,
    tipRadius: 0.4,
    parentOrigin: new Vector3(0, trunkBaseY, 0),
    growStart: 0.0,
    growEnd: 0.28,
    tubularSegments: 22,
    radialSegments: 14,
  })

  // Sapling early leaves along the upper young trunk (visible p = 0.00..0.18)
  for (let i = 0; i < 32; i++) {
    const t = 0.34 + (i / 31) * 0.64
    const pt = trunkCurve.getPoint(t)
    const angle = i * 2.39996 + rngRange(rng, -0.3, 0.3)
    const radial = 0.08 + rng() * 0.22
    const dir = new Vector3(Math.cos(angle), 0.35 + rng() * 0.4, Math.sin(angle)).normalize()
    leafAnchors.push({
      position: pt.clone().add(new Vector3(Math.cos(angle) * radial, 0, Math.sin(angle) * radial)),
      direction: dir,
      growStart: 0.0,
      isSapling: true,
      canopyZone: 0.5,
    })
  }

  // ---------------------------------------------------------------------------
  // Order 0: 7 Surface Buttress Roots (including 2 prominent foreground roots)
  // ---------------------------------------------------------------------------
  const rootConfigs = [
    { angle: 1.18, length: 4.1, baseR: 0.36, tipR: 0.045 }, // foreground right-front
    { angle: 2.02, length: 3.85, baseR: 0.34, tipR: 0.045 }, // foreground left-front
    { angle: 0.28, length: 3.1, baseR: 0.28, tipR: 0.04 },
    { angle: 2.95, length: 3.3, baseR: 0.3, tipR: 0.04 },
    { angle: 3.85, length: 2.85, baseR: 0.27, tipR: 0.04 },
    { angle: 4.75, length: 2.95, baseR: 0.28, tipR: 0.04 },
    { angle: 5.55, length: 3.0, baseR: 0.26, tipR: 0.04 },
  ]

  for (const cfg of rootConfigs) {
    // Anchor root origin inside trunk core so it never detaches during growth
    const rootOrigin = new Vector3(0.0, terrainHeight(0, 0) + 0.44, 0.0)
    const pts: Vector3[] = [rootOrigin]
    const steps = 5
    for (let s = 1; s <= steps; s++) {
      const f = s / steps
      const dist = lerp(0.28, cfg.length, f)
      const wobble = Math.sin(f * Math.PI * 1.4 + cfg.angle * 2) * 0.26
      const a = cfg.angle + wobble * 0.22
      const rx = Math.cos(a) * dist
      const rz = Math.sin(a) * dist
      const groundY = terrainHeight(rx, rz)
      // Emerge above soil near trunk, then taper smoothly into the earth
      const arch = f < 0.45 ? lerp(0.42, 0.14, f / 0.45) : lerp(0.14, -0.07, (f - 0.45) / 0.55)
      pts.push(new Vector3(rx, groundY + arch, rz))
    }

    branches.push({
      id: nextId++,
      order: 0,
      isRoot: true,
      curve: new CatmullRomCurve3(pts),
      baseRadius: cfg.baseR,
      tipRadius: cfg.tipR,
      parentOrigin: rootOrigin.clone(),
      growStart: 0.03 + rng() * 0.03,
      growEnd: 0.19 + rng() * 0.04,
      tubularSegments: 14,
      radialSegments: 9,
    })
  }

  // ---------------------------------------------------------------------------
  // Order 1: 4 Hand-Authored Asymmetric Primary Leaders
  // ---------------------------------------------------------------------------
  interface LeaderSpec {
    attachT: number
    points: Vector3[]
    baseRadius: number
    tipRadius: number
    growStart: number
    growEnd: number
    secondaryCount: number
  }

  const leaderSpecs: LeaderSpec[] = [
    // 1. Hero left-sweeping leader — wide, low, expressive
    {
      attachT: 0.74,
      points: [
        trunkCurve.getPoint(0.74),
        new Vector3(-1.2, 3.15, 0.28),
        new Vector3(-2.8, 4.15, 0.5),
        new Vector3(-4.2, 4.85, 0.35),
        new Vector3(-5.25, 5.2, 0.12),
      ],
      baseRadius: 0.29,
      tipRadius: 0.1,
      growStart: 0.08,
      growEnd: 0.21,
      secondaryCount: 6,
    },
    // 2. Upper crown leader — rises prominently to ~8.1
    {
      attachT: 0.98,
      points: [
        trunkCurve.getPoint(0.98),
        new Vector3(0.32, 4.25, -0.15),
        new Vector3(0.85, 5.55, -0.35),
        new Vector3(1.15, 6.95, -0.45),
        new Vector3(0.95, 7.95, -0.3),
      ],
      baseRadius: 0.27,
      tipRadius: 0.095,
      growStart: 0.09,
      growEnd: 0.22,
      secondaryCount: 6,
    },
    // 3. Right-spreading leader — broad counterbalance
    {
      attachT: 0.86,
      points: [
        trunkCurve.getPoint(0.86),
        new Vector3(1.25, 3.55, 0.22),
        new Vector3(2.7, 4.45, 0.42),
        new Vector3(4.0, 5.2, 0.38),
        new Vector3(4.95, 5.75, 0.22),
      ],
      baseRadius: 0.28,
      tipRadius: 0.095,
      growStart: 0.1,
      growEnd: 0.22,
      secondaryCount: 6,
    },
    // 4. Mid-back depth leader — creates 3D canopy volume behind trunk
    {
      attachT: 0.91,
      points: [
        trunkCurve.getPoint(0.91),
        new Vector3(-0.75, 3.9, -1.1),
        new Vector3(-1.65, 4.95, -2.2),
        new Vector3(-2.35, 5.9, -3.05),
        new Vector3(-2.75, 6.6, -3.55),
      ],
      baseRadius: 0.24,
      tipRadius: 0.085,
      growStart: 0.11,
      growEnd: 0.22,
      secondaryCount: 5,
    },
  ]

  const secondaryBranches: BranchSegment[] = []

  for (let lIdx = 0; lIdx < leaderSpecs.length; lIdx++) {
    const spec = leaderSpecs[lIdx]
    const leaderCurve = new CatmullRomCurve3(spec.points)
    const leaderOrigin = spec.points[0].clone()

    branches.push({
      id: nextId++,
      order: 1,
      isRoot: false,
      curve: leaderCurve,
      baseRadius: spec.baseRadius,
      tipRadius: spec.tipRadius,
      parentOrigin: leaderOrigin,
      growStart: spec.growStart,
      growEnd: spec.growEnd,
      tubularSegments: 18,
      radialSegments: 10,
    })

    // -------------------------------------------------------------------------
    // Order 2: Structural Secondary Limbs (~23 total)
    // -------------------------------------------------------------------------
    for (let sIdx = 0; sIdx < spec.secondaryCount; sIdx++) {
      const t = 0.22 + (sIdx / Math.max(1, spec.secondaryCount - 1)) * 0.72
      const origin = leaderCurve.getPoint(t)
      const tangent = leaderCurve.getTangent(t).normalize()

      const sideSign = sIdx % 2 === 0 ? 1 : -1
      const yawOffset = sideSign * rngRange(rng, 0.55, 1.05) + rngRange(rng, -0.18, 0.18)
      const baseYaw = Math.atan2(tangent.z, tangent.x) + yawOffset
      const horizDir = new Vector3(Math.cos(baseYaw), 0, Math.sin(baseYaw))

      const limbLen = rngRange(rng, 1.65, 2.55) * (1.05 - t * 0.22)
      const lift = lIdx === 1 ? rngRange(rng, 0.42, 0.92) : rngRange(rng, 0.16, 0.68)

      const p1 = origin
        .clone()
        .addScaledVector(tangent, limbLen * 0.25)
        .addScaledVector(horizDir, limbLen * 0.22)
        .add(new Vector3(0, lift * 0.45, 0))
      const p2 = origin
        .clone()
        .addScaledVector(horizDir, limbLen * 0.66)
        .add(new Vector3(0, lift * 0.85, 0))
      const p3 = origin
        .clone()
        .addScaledVector(horizDir, limbLen)
        .add(new Vector3(0, lift * 0.72 + rngRange(rng, -0.15, 0.15), 0))

      const secCurve = new CatmullRomCurve3([origin.clone(), p1, p2, p3])
      const secBaseR = lerp(spec.baseRadius * 0.62, spec.tipRadius * 0.82, t)
      const secTipR = secBaseR * 0.4

      const seg: BranchSegment = {
        id: nextId++,
        order: 2,
        isRoot: false,
        curve: secCurve,
        baseRadius: secBaseR,
        tipRadius: secTipR,
        parentOrigin: origin.clone(),
        growStart: 0.22 + t * 0.03,
        growEnd: 0.3 + t * 0.03,
        tubularSegments: 12,
        radialSegments: 8,
      }
      branches.push(seg)
      secondaryBranches.push(seg)
    }
  }

  // ---------------------------------------------------------------------------
  // Order 3: Tertiary Branches (~95) & Order 4: Fine Terminal Twigs (~340)
  // ---------------------------------------------------------------------------
  const tertiaryBranches: BranchSegment[] = []

  for (const sec of secondaryBranches) {
    const tertCount = rng() < 0.7 ? 4 : 5
    for (let tIdx = 0; tIdx < tertCount; tIdx++) {
      const u = 0.2 + (tIdx / Math.max(1, tertCount - 1)) * 0.76
      const origin = sec.curve.getPoint(u)
      const tangent = sec.curve.getTangent(u).normalize()
      const side = tIdx % 2 === 0 ? 1 : -1
      const yaw = Math.atan2(tangent.z, tangent.x) + side * rngRange(rng, 0.42, 0.98)
      const dir = new Vector3(Math.cos(yaw), rngRange(rng, 0.02, 0.34), Math.sin(yaw)).normalize()
      const len = rngRange(rng, 0.95, 1.7)

      const mid = origin
        .clone()
        .addScaledVector(dir, len * 0.52)
        .add(new Vector3(0, rngRange(rng, 0.04, 0.18), 0))
      const tip = origin
        .clone()
        .addScaledVector(dir, len)
        .add(new Vector3(0, rngRange(rng, -0.1, 0.12), 0))

      const tertCurve = new CatmullRomCurve3([origin.clone(), mid, tip])
      const baseR = lerp(sec.baseRadius * 0.65, sec.tipRadius * 0.85, u)
      const tipR = Math.max(0.016, baseR * 0.42)

      const tert: BranchSegment = {
        id: nextId++,
        order: 3,
        isRoot: false,
        curve: tertCurve,
        baseRadius: baseR,
        tipRadius: tipR,
        parentOrigin: origin.clone(),
        growStart: sec.growEnd + u * 0.02,
        growEnd: sec.growEnd + 0.06 + u * 0.02,
        tubularSegments: 8,
        radialSegments: 6,
      }
      branches.push(tert)
      tertiaryBranches.push(tert)
    }
  }

  // Order 4: Fine terminal twigs + leaf anchor clusters
  for (const tert of tertiaryBranches) {
    const twigCount = rng() < 0.65 ? 4 : 3
    for (let wIdx = 0; wIdx < twigCount; wIdx++) {
      const u = 0.22 + (wIdx / Math.max(1, twigCount - 1)) * 0.76
      const origin = tert.curve.getPoint(u)
      const tangent = tert.curve.getTangent(u).normalize()
      const side = wIdx % 2 === 0 ? 1 : -1
      const yaw = Math.atan2(tangent.z, tangent.x) + side * rngRange(rng, 0.35, 1.05)
      const pitch = rngRange(rng, -0.14, 0.28)
      const dir = new Vector3(Math.cos(yaw), pitch, Math.sin(yaw)).normalize()
      const len = rngRange(rng, 0.45, 0.92)

      const mid = origin.clone().addScaledVector(dir, len * 0.55)
      const tip = origin
        .clone()
        .addScaledVector(dir, len)
        .add(new Vector3(0, rngRange(rng, -0.08, 0.06), 0))

      const twigCurve = new CatmullRomCurve3([origin.clone(), mid, tip])
      const baseR = lerp(tert.baseRadius * 0.65, tert.tipRadius * 0.9, u)
      const tipR = 0.007

      const twig: BranchSegment = {
        id: nextId++,
        order: 4,
        isRoot: false,
        curve: twigCurve,
        baseRadius: baseR,
        tipRadius: tipR,
        parentOrigin: origin.clone(),
        growStart: tert.growEnd + u * 0.015,
        growEnd: Math.min(0.45, tert.growEnd + 0.05 + u * 0.015),
        tubularSegments: 5,
        radialSegments: 5,
      }
      branches.push(twig)

      // Add 4 leaf anchor sites along the outer 75% of each terminal twig
      const anchorCount = 4
      for (let a = 0; a < anchorCount; a++) {
        const lt = 0.28 + (a / (anchorCount - 1)) * 0.72
        const pos = twigCurve.getPoint(lt)
        const twigDir = twigCurve.getTangent(lt).normalize()
        const distNorm = Math.min(1, Math.hypot(pos.x, pos.z) / 7.2)
        const heightNorm = Math.min(1, Math.max(0, (pos.y - 3.0) / 5.5))
        const canopyZone = 0.55 * distNorm + 0.45 * heightNorm

        leafAnchors.push({
          position: pos,
          direction: twigDir,
          growStart: 0.23 + lt * 0.11,
          isSapling: false,
          canopyZone,
        })
      }
    }
  }

  // Compute exact world-space bounding box of mature skeleton
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity

  for (const b of branches) {
    if (b.isRoot) continue
    const samples = 8
    for (let i = 0; i <= samples; i++) {
      const p = b.curve.getPoint(i / samples)
      if (p.x < minX) minX = p.x
      if (p.x > maxX) maxX = p.x
      if (p.y < minY) minY = p.y
      if (p.y > maxY) maxY = p.y
      if (p.z < minZ) minZ = p.z
      if (p.z > maxZ) maxZ = p.z
    }
  }

  return {
    branches,
    leafAnchors,
    bounds: {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      width: maxX - minX,
      height: maxY - minY,
    },
  }
}
