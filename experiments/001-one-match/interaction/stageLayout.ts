import type { LandmarkId, Point } from '../types.ts'

export const CAMERA_LEAN = 1.12
export const CAMERA_HEIGHT = 7
export const CARRY_Z = .654
export const PHOTO_VIEW = { width: 1672, height: 941, x: -.28, y: -.12, worldHeight: 3.58 }
export const PHOTO_WIDTH = PHOTO_VIEW.worldHeight * PHOTO_VIEW.width / PHOTO_VIEW.height
const incline = Math.atan(CAMERA_LEAN / CAMERA_HEIGHT)

// Reference coordinates map through the same orthographic projection as the held match.
export function photoPoint([x, y]: Point, z: number): Point {
  return [
    PHOTO_VIEW.x + (x / PHOTO_VIEW.width - .5) * PHOTO_WIDTH,
    PHOTO_VIEW.y + ((.5 - y / PHOTO_VIEW.height) * PHOTO_VIEW.worldHeight - z * Math.sin(incline)) / Math.cos(incline),
  ]
}

export function photoPixel(x: number, y: number, z: number): Point {
  return [
    PHOTO_VIEW.width * (.5 + (x - PHOTO_VIEW.x) / PHOTO_WIDTH),
    PHOTO_VIEW.height * (.5 - ((y - PHOTO_VIEW.y) * Math.cos(incline) + z * Math.sin(incline)) / PHOTO_VIEW.worldHeight),
  ]
}

const [theatreX, theatreY] = photoPoint([1038, 437], .46)
export const THEATRE = { x: theatreX, y: theatreY, width: 3.28, height: 2.44, lip: .14, front: .565 }
export const ARTWORK = { width: 1200, height: 960 }
export const DEPTH = { backing: .08, grove: .16, pavilion: .24, bridge: .32, trees: .39, flowers: .47, curtains: .532 }
export const LANDMARK_PHOTO = { flowers: [770, 606], bridge: [960, 528], pavilion: [1151, 401] } as const

function landmarkPixel(point: Point, z: number): Point {
  const [u, v] = worldToUv(...photoPoint(point, z))
  return [u * ARTWORK.width, (1 - v) * ARTWORK.height]
}

export const LANDMARKS = {
  flowers: { pixel: landmarkPixel(LANDMARK_PHOTO.flowers, DEPTH.flowers), z: DEPTH.flowers, radius: .38 },
  bridge: { pixel: landmarkPixel(LANDMARK_PHOTO.bridge, DEPTH.bridge), z: DEPTH.bridge, radius: .39 },
  pavilion: { pixel: landmarkPixel(LANDMARK_PHOTO.pavilion, DEPTH.pavilion), z: DEPTH.pavilion, radius: .43 },
} as const satisfies Record<LandmarkId, { pixel: Point; z: number; radius: number }>
export const LANDMARK_IDS = ['flowers', 'bridge', 'pavilion'] as const

// Canvas pixels run down from the top edge. Plane UVs run up from the bottom.
export function pixelToUv([x, y]: Point): Point {
  return [x / ARTWORK.width, 1 - y / ARTWORK.height]
}

export function uvToWorld([u, v]: Point): Point {
  return [THEATRE.x + (u - .5) * THEATRE.width, THEATRE.y + (v - .5) * THEATRE.height]
}

export function worldToUv(x: number, y: number): Point {
  return [(x - THEATRE.x) / THEATRE.width + .5, (y - THEATRE.y) / THEATRE.height + .5]
}

export function layerY(y: number, z: number) {
  return y + (CARRY_Z - z) * CAMERA_LEAN / CAMERA_HEIGHT
}

function carryPoint(id: LandmarkId): Point {
  const { pixel, z } = LANDMARKS[id]
  const [x, y] = uvToWorld(pixelToUv(pixel))
  return [x, y - (CARRY_Z - z) * CAMERA_LEAN / CAMERA_HEIGHT]
}

export const LANDMARK_CENTERS = {
  flowers: carryPoint('flowers'),
  bridge: carryPoint('bridge'),
  pavilion: carryPoint('pavilion'),
}

export const BOX = { width: .55, height: .76, angle: -.15, strikerX: .202, strikerZ: .143, strikerHalfWidth: .057, strikerHalfLength: .319 }
const [stripX, stripY] = photoPoint([462, 557], BOX.strikerZ)
export const PHOTO_BOX = {
  x: stripX - Math.cos(BOX.angle) * BOX.strikerX,
  y: stripY - Math.sin(BOX.angle) * BOX.strikerX,
}
export const MATCH_LENGTH = 0.5
export const DRAWER = { y: -0.267, z: 0.017 }

export function drawerMatch(index: number) {
  return { x: -.115 + index * .105, y: -.041 - index * .015, angle: (index - 1) * .061 }
}

export function stageLayout(aspect: number) {
  if (aspect < 1.19) {
    return { x: THEATRE.x, y: -.28, height: Math.max(5.45, 3.98 / aspect), boxX: THEATRE.x - 1.24, boxY: -2.13 }
  }

  const height = Math.max(PHOTO_VIEW.worldHeight, PHOTO_WIDTH / aspect)
  return { x: PHOTO_VIEW.x, y: PHOTO_VIEW.y, height, boxX: PHOTO_BOX.x, boxY: PHOTO_BOX.y }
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
