import * as THREE from 'three'

/**
 * Procedural Vintage Matchbox Textures
 * Top label with Swedish archive typography & striker strip with rough friction pattern.
 */

export interface MatchboxTextures {
  labelMap: THREE.CanvasTexture
  strikerMap: THREE.CanvasTexture
  cardboardMap: THREE.CanvasTexture
}

export function generateMatchboxTextures(): MatchboxTextures {
  // 1. Label (512 x 768)
  const lWidth = 512
  const lHeight = 768
  const lCanvas = document.createElement('canvas')
  lCanvas.width = lWidth
  lCanvas.height = lHeight
  const lCtx = lCanvas.getContext('2d')!

  // Aged cream-amber paper
  lCtx.fillStyle = '#bda88a'
  lCtx.fillRect(0, 0, lWidth, lHeight)

  // Paper grain
  const lImg = lCtx.getImageData(0, 0, lWidth, lHeight)
  for (let i = 0; i < lImg.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 16
    lImg.data[i] = Math.max(0, Math.min(255, lImg.data[i] + n))
    lImg.data[i + 1] = Math.max(0, Math.min(255, lImg.data[i + 1] + n * 0.9))
    lImg.data[i + 2] = Math.max(0, Math.min(255, lImg.data[i + 2] + n * 0.7))
  }
  lCtx.putImageData(lImg, 0, 0)

  // Vintage Border
  lCtx.strokeStyle = '#221a13'
  lCtx.lineWidth = 6
  lCtx.strokeRect(28, 28, lWidth - 56, lHeight - 56)

  lCtx.lineWidth = 1.5
  lCtx.strokeRect(36, 36, lWidth - 72, lHeight - 72)

  // Typography
  lCtx.fillStyle = '#221a13'
  lCtx.textAlign = 'center'

  lCtx.font = 'bold 22px "Times New Roman", serif'
  lCtx.fillText('★  SVENSKA TÄNDSTICKOR  ★', lWidth / 2, 90)

  lCtx.font = '900 48px "Times New Roman", serif'
  lCtx.fillText('ONE MATCH', lWidth / 2, 160)

  lCtx.font = 'italic 18px "Times New Roman", serif'
  lCtx.fillText('The Vulcan Safety Match · Imp. 1886', lWidth / 2, 195)

  // Central Emblem: Stylized Sunburst & Torch/Match
  const eCx = lWidth / 2
  const eCy = 360
  lCtx.beginPath()
  lCtx.arc(eCx, eCy, 110, 0, Math.PI * 2)
  lCtx.lineWidth = 3
  lCtx.stroke()

  // Sunburst rays
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
    lCtx.beginPath()
    lCtx.moveTo(eCx + Math.cos(a) * 85, eCy + Math.sin(a) * 85)
    lCtx.lineTo(eCx + Math.cos(a) * 105, eCy + Math.sin(a) * 105)
    lCtx.lineWidth = 2
    lCtx.stroke()
  }

  // Flame silhouette emblem
  lCtx.beginPath()
  lCtx.moveTo(eCx, eCy - 65)
  lCtx.bezierCurveTo(eCx + 40, eCy - 20, eCx + 35, eCy + 40, eCx, eCy + 60)
  lCtx.bezierCurveTo(eCx - 35, eCy + 40, eCx - 40, eCy - 20, eCx, eCy - 65)
  lCtx.fillStyle = '#221a13'
  lCtx.fill()

  // Inner flame negative space
  lCtx.beginPath()
  lCtx.moveTo(eCx, eCy - 30)
  lCtx.bezierCurveTo(eCx + 18, eCy - 5, eCx + 15, eCy + 25, eCx, eCy + 40)
  lCtx.bezierCurveTo(eCx - 15, eCy + 25, eCx - 18, eCy - 5, eCx, eCy - 30)
  lCtx.fillStyle = '#bda88a'
  lCtx.fill()

  // Matchstick in emblem
  lCtx.fillStyle = '#221a13'
  lCtx.fillRect(eCx - 5, eCy + 45, 10, 50)

  // Footer text
  lCtx.font = 'bold 24px "Times New Roman", serif'
  lCtx.fillText('THREE LIGHTS ONLY', lWidth / 2, 570)

  lCtx.font = '15px "Times New Roman", serif'
  lCtx.fillText('STRIKE ALONG THE ROUGH EDGE', lWidth / 2, 605)
  lCtx.fillText('PARAFFIN IMPREGNATED · DAMP PROOF', lWidth / 2, 630)

  lCtx.font = '11px monospace'
  lCtx.fillText('No. 001 — ARCHIVE BOTANICA', lWidth / 2, 690)

  // 2. Striker Strip (256 x 1024)
  const sWidth = 256
  const sHeight = 1024
  const sCanvas = document.createElement('canvas')
  sCanvas.width = sWidth
  sCanvas.height = sHeight
  const sCtx = sCanvas.getContext('2d')!

  // Deep red-brown phosphorus base
  sCtx.fillStyle = '#804531'
  sCtx.fillRect(0, 0, sWidth, sHeight)

  // Friction diamond crosshatch pattern
  sCtx.strokeStyle = 'rgba(15, 8, 4, 0.7)'
  sCtx.lineWidth = 1.8
  const step = 8
  for (let y = -sWidth; y < sHeight + sWidth; y += step) {
    sCtx.beginPath()
    sCtx.moveTo(0, y)
    sCtx.lineTo(sWidth, y + sWidth)
    sCtx.stroke()

    sCtx.beginPath()
    sCtx.moveTo(sWidth, y)
    sCtx.lineTo(0, y + sWidth)
    sCtx.stroke()
  }

  // Rough grain and friction particles
  const sImg = sCtx.getImageData(0, 0, sWidth, sHeight)
  for (let i = 0; i < sImg.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 45
    sImg.data[i] = Math.max(0, Math.min(255, sImg.data[i] + n))
    sImg.data[i + 1] = Math.max(0, Math.min(255, sImg.data[i + 1] + n * 0.7))
    sImg.data[i + 2] = Math.max(0, Math.min(255, sImg.data[i + 2] + n * 0.5))
  }
  sCtx.putImageData(sImg, 0, 0)

  // 3. Plain Cardboard (drawer & sides)
  const cCanvas = document.createElement('canvas')
  cCanvas.width = 256
  cCanvas.height = 256
  const cCtx = cCanvas.getContext('2d')!
  cCtx.fillStyle = '#7a664e'
  cCtx.fillRect(0, 0, 256, 256)
  const cImg = cCtx.getImageData(0, 0, 256, 256)
  for (let i = 0; i < cImg.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 20
    cImg.data[i] = Math.max(0, Math.min(255, cImg.data[i] + n))
    cImg.data[i + 1] = Math.max(0, Math.min(255, cImg.data[i + 1] + n * 0.85))
    cImg.data[i + 2] = Math.max(0, Math.min(255, cImg.data[i + 2] + n * 0.7))
  }
  cCtx.putImageData(cImg, 0, 0)

  const labelMap = new THREE.CanvasTexture(lCanvas)
  labelMap.colorSpace = THREE.SRGBColorSpace
  const strikerMap = new THREE.CanvasTexture(sCanvas)
  strikerMap.generateMipmaps = true
  const cardboardMap = new THREE.CanvasTexture(cCanvas)
  cardboardMap.colorSpace = THREE.SRGBColorSpace

  return { labelMap, strikerMap, cardboardMap }
}
