import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  SRGBColorSpace,
} from 'three'

/**
 * Builds a recognizable 7-lobe palmate Japanese maple leaf BufferGeometry
 * (~32 triangles) with natural V-fold midrib and gentle organic cup curvature,
 * plus a matching 512x512 procedural alpha+vein CanvasTexture.
 *
 * Pivot is at the base of the petiole (0, 0, 0), leaf extends along +Z.
 */
export function createMapleLeafGeometry(): BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  // 7 palmate lobe angles (radians from +Z axis) and relative lobe lengths
  const lobes = [
    { angle: -1.62, len: 0.42, width: 0.11 }, // lower-left basal lobe
    { angle: -1.06, len: 0.68, width: 0.14 }, // mid-left lobe
    { angle: -0.5, len: 0.88, width: 0.16 }, // upper-left lobe
    { angle: 0.0, len: 1.0, width: 0.17 }, // central apex lobe
    { angle: 0.5, len: 0.88, width: 0.16 }, // upper-right lobe
    { angle: 1.06, len: 0.68, width: 0.14 }, // mid-right lobe
    { angle: 1.62, len: 0.42, width: 0.11 }, // lower-right basal lobe
  ]

  // Central palmate hub vertex (slightly cupped downward)
  const hubX = 0
  const hubY = 0.015
  const hubZ = 0.18
  positions.push(hubX, hubY, hubZ)
  normals.push(0, 1, 0)
  uvs.push(0.5, 0.22)

  // Build each lobe as a 2-segment diamond/blade with gentle upward cup & V-fold
  for (let i = 0; i < lobes.length; i++) {
    const lobe = lobes[i]
    const sinA = Math.sin(lobe.angle)
    const cosA = Math.cos(lobe.angle)
    const perpX = cosA
    const perpZ = -sinA

    const midDist = lobe.len * 0.52
    const tipDist = lobe.len

    const cupMid = 0.032
    const cupTip = 0.018 + (i % 2 === 0 ? 0.014 : -0.01)

    const midX = sinA * midDist
    const midZ = hubZ + cosA * midDist * 0.84
    const tipX = sinA * tipDist
    const tipZ = hubZ + cosA * tipDist * 0.84

    const leftX = midX - perpX * lobe.width
    const leftZ = midZ - perpZ * lobe.width
    const rightX = midX + perpX * lobe.width
    const rightZ = midZ + perpZ * lobe.width

    const baseIdx = positions.length / 3

    // Left shoulder (0), Right shoulder (1), Tip (2)
    positions.push(leftX, cupMid, leftZ)
    normals.push(-perpX * 0.18, 0.98, -perpZ * 0.18)
    uvs.push(0.5 + leftX * 0.42, 0.22 + (leftZ - hubZ) * 0.65)

    positions.push(rightX, cupMid, rightZ)
    normals.push(perpX * 0.18, 0.98, perpZ * 0.18)
    uvs.push(0.5 + rightX * 0.42, 0.22 + (rightZ - hubZ) * 0.65)

    positions.push(tipX, cupTip, tipZ)
    normals.push(0, 1, 0)
    uvs.push(0.5 + tipX * 0.42, 0.22 + (tipZ - hubZ) * 0.65)

    // Hub -> Left -> Tip, Hub -> Tip -> Right
    indices.push(0, baseIdx, baseIdx + 2)
    indices.push(0, baseIdx + 2, baseIdx + 1)

    // Connect adjacent lobes with a shallow sinus web
    if (i > 0) {
      const prevRightIdx = baseIdx - 2
      const sinusX = (leftX + positions[prevRightIdx * 3]) * 0.5 * 0.65
      const sinusZ = (leftZ + positions[prevRightIdx * 3 + 2]) * 0.5 * 0.65 + hubZ * 0.35
      const sinusIdx = positions.length / 3
      positions.push(sinusX, 0.02, sinusZ)
      normals.push(0, 1, 0)
      uvs.push(0.5 + sinusX * 0.42, 0.22 + (sinusZ - hubZ) * 0.65)
      indices.push(0, prevRightIdx, sinusIdx)
      indices.push(0, sinusIdx, baseIdx)
    }
  }

  // Slender petiole stem from (0,0,0) to hub
  const stemBase = positions.length / 3
  positions.push(-0.016, 0, 0, 0.016, 0, 0)
  normals.push(0, 1, 0, 0, 1, 0)
  uvs.push(0.49, 0.02, 0.51, 0.02)
  indices.push(stemBase, stemBase + 1, 0)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  return geometry
}

/**
 * Procedural 512x512 Japanese maple leaf texture with crisp palmate veins
 * and subtle tonal variation (white-tinted base so per-instance vertex/shader
 * colors drive the green-to-scarlet seasonal palette).
 */
export function createMapleLeafTexture(): CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  // Soft warm-white leaf blade base (multiplied by per-instance color in shader)
  ctx.fillStyle = '#ecebe6'
  ctx.fillRect(0, 0, size, size)

  // Subtle edge shading toward lobe tips
  const radialGrad = ctx.createRadialGradient(size * 0.5, size * 0.26, 20, size * 0.5, size * 0.48, size * 0.52)
  radialGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)')
  radialGrad.addColorStop(0.75, 'rgba(235, 232, 224, 0.0)')
  radialGrad.addColorStop(1, 'rgba(180, 168, 158, 0.22)')
  ctx.fillStyle = radialGrad
  ctx.fillRect(0, 0, size, size)

  // Radiating primary & secondary palmate veins
  const hubX = size * 0.5
  const hubY = size * 0.22
  const veinAngles = [-1.62, -1.06, -0.5, 0.0, 0.5, 1.06, 1.62]
  const veinLens = [0.22, 0.36, 0.48, 0.56, 0.48, 0.36, 0.22]

  ctx.strokeStyle = 'rgba(165, 158, 145, 0.42)'
  ctx.lineCap = 'round'

  for (let i = 0; i < veinAngles.length; i++) {
    const a = veinAngles[i]
    const len = veinLens[i] * size
    const ex = hubX + Math.sin(a) * len
    const ey = hubY + Math.cos(a) * len

    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.moveTo(hubX, hubY)
    ctx.lineTo(ex, ey)
    ctx.stroke()

    // Fine lateral veinlets
    ctx.lineWidth = 1.0
    for (let s = 0.35; s <= 0.8; s += 0.22) {
      const vx = hubX + Math.sin(a) * len * s
      const vy = hubY + Math.cos(a) * len * s
      const sideLen = len * 0.14
      for (const side of [-1, 1]) {
        const sa = a + side * 0.65
        ctx.beginPath()
        ctx.moveTo(vx, vy)
        ctx.lineTo(vx + Math.sin(sa) * sideLen, vy + Math.cos(sa) * sideLen)
        ctx.stroke()
      }
    }
  }

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}
