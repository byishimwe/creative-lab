import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRng } from '../utils/rng.ts'

export interface BarkTextureSet {
  map: CanvasTexture
  roughnessMap: CanvasTexture
  bumpMap: CanvasTexture
  dispose: () => void
}

/**
 * Procedural 512x512 Japanese maple bark texture set:
 * deep umber & charcoal-brown tones, vertical fibrous ridges, shallow
 * irregular furrows, subtle grey-brown weathering/knots, and high matte roughness.
 */
export function createBarkTextures(): BarkTextureSet {
  const size = 512
  const rng = createRng(7731)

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

  // Warm weathered umber-grey base so bark ridges read clearly in daylight
  cCtx.fillStyle = '#4a3d35'
  cCtx.fillRect(0, 0, size, size)

  rCtx.fillStyle = 'rgb(228, 228, 228)'
  rCtx.fillRect(0, 0, size, size)

  bCtx.fillStyle = 'rgb(126, 126, 126)'
  bCtx.fillRect(0, 0, size, size)

  // Vertical fibrous bark ridges & shallow furrows
  for (let i = 0; i < 420; i++) {
    const x = rng() * size
    const y = rng() * size
    const len = 45 + rng() * 140
    const width = 1.2 + rng() * 4.2
    const isFurrow = rng() < 0.45

    cCtx.strokeStyle = isFurrow
      ? `rgba(34, 26, 22, ${0.32 + rng() * 0.3})`
      : `rgba(108, 92, 80, ${0.24 + rng() * 0.26})`
    cCtx.lineWidth = width
    cCtx.beginPath()
    cCtx.moveTo(x, y)
    cCtx.bezierCurveTo(
      x + (rng() - 0.5) * 8,
      y + len * 0.33,
      x + (rng() - 0.5) * 8,
      y + len * 0.66,
      x + (rng() - 0.5) * 5,
      y + len,
    )
    cCtx.stroke()

    const bumpTone = isFurrow ? Math.floor(60 + rng() * 35) : Math.floor(158 + rng() * 48)
    bCtx.strokeStyle = `rgba(${bumpTone}, ${bumpTone}, ${bumpTone}, 0.55)`
    bCtx.lineWidth = width
    bCtx.beginPath()
    bCtx.moveTo(x, y)
    bCtx.lineTo(x + (rng() - 0.5) * 5, y + len)
    bCtx.stroke()
  }

  // Subtle grey-brown weathered patches & small knots
  for (let i = 0; i < 85; i++) {
    const x = rng() * size
    const y = rng() * size
    const rx = 4 + rng() * 16
    const ry = 6 + rng() * 26
    const lichen = rng() < 0.45
    cCtx.fillStyle = lichen
      ? `rgba(104, 98, 86, ${0.12 + rng() * 0.14})`
      : `rgba(38, 30, 26, ${0.18 + rng() * 0.22})`
    cCtx.beginPath()
    cCtx.ellipse(x, y, rx, ry, (rng() - 0.5) * 0.3, 0, Math.PI * 2)
    cCtx.fill()

    const rTone = Math.floor(214 + rng() * 36)
    rCtx.fillStyle = `rgba(${rTone}, ${rTone}, ${rTone}, 0.4)`
    rCtx.beginPath()
    rCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    rCtx.fill()
  }

  const map = new CanvasTexture(colorCanvas)
  map.colorSpace = SRGBColorSpace
  map.wrapS = RepeatWrapping
  map.wrapT = RepeatWrapping
  map.repeat.set(2, 4)

  const roughnessMap = new CanvasTexture(roughCanvas)
  roughnessMap.wrapS = RepeatWrapping
  roughnessMap.wrapT = RepeatWrapping
  roughnessMap.repeat.set(2, 4)

  const bumpMap = new CanvasTexture(bumpCanvas)
  bumpMap.wrapS = RepeatWrapping
  bumpMap.wrapT = RepeatWrapping
  bumpMap.repeat.set(2, 4)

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
