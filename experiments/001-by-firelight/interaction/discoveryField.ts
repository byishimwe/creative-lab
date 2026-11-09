import type { LandmarkId } from '../types.ts'
import { LANDMARKS, LANDMARK_IDS, THEATRE, layerY } from './stageLayout.ts'

const SIZE = 64
const CELL_X = THEATRE.width / SIZE
const CELL_Y = THEATRE.height / SIZE
const REACH = Math.ceil(.23 / Math.min(CELL_X, CELL_Y))

export type DiscoveryField = ReturnType<typeof createDiscoveryField>

// Spread paper coverage into a short-range field. The atlas has its origin at the top left.
export function createDiscoveryField(atlas: Uint8Array, resolution: number) {
  const seeds = new Uint8Array(SIZE * SIZE)
  const field = new Uint8Array(seeds.length * LANDMARK_IDS.length)
  for (let y = 0; y < resolution; y++) {
    const row = Math.floor(y * SIZE / resolution) * SIZE
    for (let x = 0; x < resolution; x++) {
      const src = (y * resolution + x) * 4
      const cell = row + Math.floor(x * SIZE / resolution)
      for (let channel = 0; channel < 3; channel++) {
        if (atlas[src + channel] >= 76) seeds[cell] |= 1 << channel
      }
    }
  }
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const seed = seeds[y * SIZE + x]
      if (!seed) continue
      for (let dy = -REACH; dy <= REACH; dy++) {
        for (let dx = -REACH; dx <= REACH; dx++) {
          if (x + dx < 0 || x + dx >= SIZE || y + dy < 0 || y + dy >= SIZE) continue
          const distance = Math.hypot(dx * CELL_X, dy * CELL_Y)
          const strength = Math.round(255 * Math.max(0, Math.min(1, (.23 - distance) / .11)))
          const cell = ((y + dy) * SIZE + x + dx) * 3
          for (let channel = 0; channel < 3; channel++) {
            if (seed & (1 << channel)) field[cell + channel] = Math.max(field[cell + channel], strength)
          }
        }
      }
    }
  }

  return (id: LandmarkId, x: number, y: number) => {
    const col = (x - THEATRE.x) / CELL_X + SIZE / 2 - .5
    const row = (THEATRE.y - layerY(y, LANDMARKS[id].z)) / CELL_Y + SIZE / 2 - .5
    const x0 = Math.floor(col)
    const y0 = Math.floor(row)
    if (x0 < 0 || y0 < 0 || x0 >= SIZE - 1 || y0 >= SIZE - 1) return 0
    const channel = LANDMARK_IDS.indexOf(id)
    const at = (y0 * SIZE + x0) * 3 + channel
    const sx = col - x0
    const sy = row - y0
    const top = field[at] * (1 - sx) + field[at + 3] * sx
    const bottom = field[at + SIZE * 3] * (1 - sx) + field[at + SIZE * 3 + 3] * sx
    return (top * (1 - sy) + bottom * sy) / 255
  }
}
