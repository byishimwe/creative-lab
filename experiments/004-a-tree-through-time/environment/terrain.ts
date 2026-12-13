import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRng } from '../utils/rng.ts'

/**
 * Deterministic terrain heightfield for the Japanese maple clearing.
 * - Gentle organic mound beneath the trunk (r < 4.5) so roots anchor naturally.
 * - Subtle clearing undulations and a slight foreground slope toward the viewer.
 * - Soft rolling distant perimeter hills (r > 16) for atmospheric depth.
 */
export function terrainHeight(x: number, z: number): number {
  const r2 = x * x + z * z
  const r = Math.sqrt(r2)

  // Gentle rise under the monumental tree
  const mound = 0.24 * Math.exp(-r2 / 14.0)

  // Organic clearing undulation
  const undulation =
    0.09 * Math.sin(x * 0.23 + 0.4) * Math.cos(z * 0.19 - 0.3) +
    0.05 * Math.sin((x + z) * 0.41) +
    0.03 * Math.cos(x * 0.72 - z * 0.58)

  // Slight foreground dip (+z) so the root flare and leaf carpet read clearly
  const foregroundSlope = -0.025 * Math.max(0, z - 2.0) * Math.exp(-r2 / 90.0)

  // Distant soft hills framing the clearing
  const outerT = Math.max(0, r - 15.0)
  const distantHills =
    outerT > 0
      ? Math.min(4.2, outerT * 0.14) *
        (0.65 + 0.35 * Math.sin(Math.atan2(z, x) * 3.0 + 0.8))
      : 0

  return mound + undulation + foregroundSlope + distantHills
}

export function terrainNormal(x: number, z: number): [number, number, number] {
  const eps = 0.08
  const hL = terrainHeight(x - eps, z)
  const hR = terrainHeight(x + eps, z)
  const hD = terrainHeight(x, z - eps)
  const hU = terrainHeight(x, z + eps)
  const nx = hL - hR
  const ny = 2 * eps
  const nz = hD - hU
  const len = Math.hypot(nx, ny, nz) || 1
  return [nx / len, ny / len, nz / len]
}

export interface GroundTextureSet {
  map: CanvasTexture
  roughnessMap: CanvasTexture
  bumpMap: CanvasTexture
  dispose: () => void
}

/**
 * Procedural 512x512 ground texture set: natural moss, muted meadow grass,
 * and rich humus soil detail with high matte roughness.
 */
export function createGroundTextures(): GroundTextureSet {
  const size = 512
  const rng = createRng(90210)

  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = size
  colorCanvas.height = size
  const cCtx = colorCanvas.getContext('2d')!

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = size
  roughCanvas.height = size
  const rCtx = roughCanvas.getContext('2d')!

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')!

  // Base muted moss-earth tone
  cCtx.fillStyle = '#4c5335'
  cCtx.fillRect(0, 0, size, size)

  rCtx.fillStyle = 'rgb(232, 232, 232)'
  rCtx.fillRect(0, 0, size, size)

  bCtx.fillStyle = 'rgb(128, 128, 128)'
  bCtx.fillRect(0, 0, size, size)

  // Soft organic soil & moss patches
  for (let i = 0; i < 650; i++) {
    const x = rng() * size
    const y = rng() * size
    const rad = 10 + rng() * 38
    const kind = rng()

    let fill: string
    if (kind < 0.38) {
      fill = `rgba(62, 54, 41, ${0.12 + rng() * 0.16})` // rich soil
    } else if (kind < 0.74) {
      fill = `rgba(74, 86, 48, ${0.14 + rng() * 0.18})` // moss green
    } else {
      fill = `rgba(98, 95, 58, ${0.1 + rng() * 0.14})` // dry meadow olive
    }

    cCtx.fillStyle = fill
    cCtx.beginPath()
    cCtx.arc(x, y, rad, 0, Math.PI * 2)
    cCtx.fill()

    const bumpVal = Math.floor(110 + rng() * 40)
    bCtx.fillStyle = `rgba(${bumpVal}, ${bumpVal}, ${bumpVal}, 0.25)`
    bCtx.beginPath()
    bCtx.arc(x, y, rad * 0.75, 0, Math.PI * 2)
    bCtx.fill()
  }

  // Fine organic speckles & blades
  for (let i = 0; i < 4200; i++) {
    const x = rng() * size
    const y = rng() * size
    const w = 1 + rng() * 2.5
    const h = 1 + rng() * 3.5
    const shade = rng()
    if (shade < 0.5) {
      cCtx.fillStyle = `rgba(42, 46, 30, ${0.18 + rng() * 0.2})`
    } else {
      cCtx.fillStyle = `rgba(112, 108, 66, ${0.14 + rng() * 0.18})`
    }
    cCtx.fillRect(x, y, w, h)

    const rVal = Math.floor(210 + rng() * 42)
    rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`
    rCtx.fillRect(x, y, w + 1, h + 1)
  }

  const map = new CanvasTexture(colorCanvas)
  map.colorSpace = SRGBColorSpace
  map.wrapS = RepeatWrapping
  map.wrapT = RepeatWrapping
  map.repeat.set(14, 14)

  const roughnessMap = new CanvasTexture(roughCanvas)
  roughnessMap.wrapS = RepeatWrapping
  roughnessMap.wrapT = RepeatWrapping
  roughnessMap.repeat.set(14, 14)

  const bumpMap = new CanvasTexture(bumpCanvas)
  bumpMap.wrapS = RepeatWrapping
  bumpMap.wrapT = RepeatWrapping
  bumpMap.repeat.set(14, 14)

  return {
    map,
    roughnessMap,
    bumpMap,
    dispose: () => {
      map.dispose()
      roughnessMap.dispose()
      bumpMap.dispose()
    },
  }
}
