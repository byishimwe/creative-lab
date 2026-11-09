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
// Outer silhouette bounds in the reference, including the case handle and drawer.
export const THEATRE_BOUNDS = { left: 561, top: 56, right: 1514, bottom: 804 }
export const BOX_BOUNDS = { left: 299, top: 445, right: 495, bottom: 752 }
const photoUnit = PHOTO_VIEW.worldHeight / PHOTO_VIEW.height
const center = ({ left, top, right, bottom }: typeof THEATRE_BOUNDS): Point => [(left + right) / 2, (top + bottom) / 2]
const theatreCenter = center(THEATRE_BOUNDS)
const boxCenter = center(BOX_BOUNDS)

export interface CameraFraming { x: number; y: number; height: number }

export function projectPhotoPoint([x, y]: Point, framing: CameraFraming, aspect: number): Point {
  return [
    .5 + ((x - PHOTO_VIEW.width / 2) * photoUnit - (framing.x - PHOTO_VIEW.x)) / (framing.height * aspect),
    .5 + ((y - PHOTO_VIEW.height / 2) * photoUnit + (framing.y - PHOTO_VIEW.y) * Math.cos(incline)) / framing.height,
  ]
}

export function exploreFraming(aspect: number, wideHeight: number): CameraFraming {
  const [x, y] = photoPoint(theatreCenter, 0)
  return {
    x, y,
    height: Math.max(wideHeight / 1.18,
      (THEATRE_BOUNDS.right - THEATRE_BOUNDS.left) * photoUnit / (.94 * aspect),
      (THEATRE_BOUNDS.bottom - THEATRE_BOUNDS.top) * photoUnit / .91),
  }
}
export const MATCH_LENGTH = 0.5
export const DRAWER = { y: -0.267, z: 0.017 }

export function drawerMatch(index: number) {
  return { x: -.115 + index * .105, y: -.041 - index * .015, angle: (index - 1) * .061 }
}

export function stageLayout(aspect: number, viewportHeight = 0) {
  const stacked = aspect < 1.19
  const height = stacked ? Math.max(5.45, 3.98 / aspect) : Math.max(PHOTO_VIEW.worldHeight, PHOTO_WIDTH / aspect)
  const [centerX, centerY] = photoPoint(theatreCenter, 0)
  const wide = stacked
    ? { x: centerX, y: centerY - .10 * height / Math.cos(incline), height }
    : { x: PHOTO_VIEW.x, y: PHOTO_VIEW.y, height }
  const [, theatreY] = projectPhotoPoint(theatreCenter, wide, aspect)
  const [theatreLeft] = projectPhotoPoint([THEATRE_BOUNDS.left, 0], wide, aspect)
  const [boxScreenX, boxScreenY] = projectPhotoPoint(boxCenter, wide, aspect)
  const halfBoxHeight = (BOX_BOUNDS.bottom - BOX_BOUNDS.top) * photoUnit / (2 * height)
  const clusterX = (.044 + theatreLeft) / 2
  const targetBoxX = stacked ? .835 : clusterX
  const [, theatreBottom] = projectPhotoPoint([0, THEATRE_BOUNDS.bottom], wide, aspect)
  const targetBoxY = stacked
    ? theatreBottom + Math.max(24 / (viewportHeight || 667), .095 - halfBoxHeight * .52) + halfBoxHeight
    : theatreY + .105
  return {
    ...wide, stacked, clusterX,
    clusterTop: 2 * theatreY - targetBoxY - halfBoxHeight,
    boxTop: targetBoxY - halfBoxHeight,
    boxCenterY: targetBoxY,
    boxX: PHOTO_BOX.x + (targetBoxX - boxScreenX) * height * aspect,
    boxY: PHOTO_BOX.y - (targetBoxY - boxScreenY) * height / Math.cos(incline),
  }
}

export type BoxPosition = Pick<ReturnType<typeof stageLayout>, 'boxX' | 'boxY'>

export function parkedMatchbox(wide: ReturnType<typeof stageLayout>, close: CameraFraming, aspect: number): BoxPosition {
  // Clear the cast shadow on desktop and the sleeve's top edge on portrait screens.
  const [shadowRight, sleeveTop] = photoPoint([BOX_BOUNDS.right + 124, BOX_BOUNDS.top - 16], 0)
  return wide.stacked
    ? { boxX: wide.boxX, boxY: Math.min(wide.boxY, close.y - close.height / (2 * Math.cos(incline)) - (sleeveTop - PHOTO_BOX.y)) }
    : { boxX: Math.min(wide.boxX, close.x - close.height * aspect / 2 - (shadowRight - PHOTO_BOX.x)), boxY: wide.boxY }
}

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
