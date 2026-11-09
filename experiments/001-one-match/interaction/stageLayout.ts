import type { BotanicalRegionId, Point } from '../types.ts'

export const PLATE = { x: 0.59, y: -0.105, size: 2.76, z: 0.134 }
export const ARTWORK_UNITS = 2048
export const STUDIES = {
  root: { pixel: [580, 1450], radius: 0.37 },
  leaf: { pixel: [850, 780], radius: 0.4 },
  bloom: { pixel: [1520, 740], radius: 0.39 },
} as const satisfies Record<BotanicalRegionId, { pixel: Point; radius: number }>
export const STUDY_IDS = ['root', 'leaf', 'bloom'] as const

// Canvas pixels run down from the top edge. Plane UVs run up from the bottom.
export function pixelToUv([x, y]: Point): Point {
  return [x / ARTWORK_UNITS, 1 - y / ARTWORK_UNITS]
}

export function uvToWorld([u, v]: Point): Point {
  return [PLATE.x + (u - 0.5) * PLATE.size, PLATE.y + (v - 0.5) * PLATE.size]
}

export function worldToUv(x: number, y: number): Point {
  return [(x - PLATE.x) / PLATE.size + 0.5, (y - PLATE.y) / PLATE.size + 0.5]
}

export const STUDY_CENTERS = {
  root: uvToWorld(pixelToUv(STUDIES.root.pixel)),
  leaf: uvToWorld(pixelToUv(STUDIES.leaf.pixel)),
  bloom: uvToWorld(pixelToUv(STUDIES.bloom.pixel)),
}

export const BOX = { width: 0.49, height: 0.69, angle: -0.14, strikerX: 0.182, strikerZ: 0.143, strikerHalfWidth: 0.051, strikerHalfLength: 0.285 }
export const CARRY_Z = 0.21
export const MATCH_LENGTH = 0.5
export const CAMERA_LEAN = 0.78
export const DRAWER = { y: -0.267, z: 0.017 }

export function drawerMatch(index: number) {
  return { x: -.115 + index * .105, y: -.041 - index * .015, angle: (index - 1) * .061 }
}

export function stageLayout(aspect: number) {
  if (aspect < 1.19) {
    return { x: PLATE.x, y: -0.26, height: Math.max(5.32, 3.38 / aspect), boxX: -0.42, boxY: -1.82 }
  }

  const height = Math.max(3.58, 4.82 / aspect)
  return { x: -0.28, y: -0.12, height, boxX: -1.72, boxY: -0.53 }
}

export type BoxPosition = Pick<ReturnType<typeof stageLayout>, 'boxX' | 'boxY'>

const boxCos = Math.cos(BOX.angle)
const boxSin = Math.sin(BOX.angle)

export function worldToBox(x: number, y: number, { boxX, boxY }: BoxPosition): Point {
  const dx = x - boxX
  const dy = y - boxY
  return [dx * boxCos + dy * boxSin, -dx * boxSin + dy * boxCos]
}

export function boxToWorld(x: number, y: number, { boxX, boxY }: BoxPosition): Point {
  return [boxX + x * boxCos - y * boxSin, boxY + x * boxSin + y * boxCos]
}

export function onMatchbox(x: number, y: number) {
  return Math.abs(x) <= 0.31 && y >= -0.64 && y <= 0.41
}
