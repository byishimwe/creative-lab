import type { LandmarkId } from '../types.ts'
import { CARRY_Z, photoPixel } from './stageLayout.ts'

// Each oval follows a cluster of visible details in the supplied composition.
const features = {
  flowers: [[770, 606, 91, 88], [864, 583, 55, 58]],
  bridge: [[958, 504, 44, 76], [1002, 558, 112, 46]],
  pavilion: [[1138, 405, 62, 92], [1230, 464, 58, 76], [1319, 427, 52, 96]],
} as const satisfies Record<LandmarkId, readonly (readonly [number, number, number, number])[]>

export function referenceLandmarkField(id: LandmarkId, x: number, y: number) {
  const [px, py] = photoPixel(x, y, CARRY_Z)
  let result = 0
  for (const [cx, cy, rx, ry] of features[id]) {
    const distance = Math.hypot((px - cx) / rx, (py - cy) / ry)
    result = Math.max(result, Math.min(1, Math.max(0, (1.2 - distance) / .52)))
  }
  return result
}
