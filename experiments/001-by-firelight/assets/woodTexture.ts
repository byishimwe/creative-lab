import * as THREE from 'three'

/**
 * Procedural Dark Aged Oak Table Surface
 * Deep tobacco umber, organic wood grain fibers, fine pores, soft specular variation.
 */

export interface WoodTextures {
  diffuseMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
}

export function generateWoodTexture(): WoodTextures {
  const width = 1024
  const height = 1024

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = width
  roughCanvas.height = height
  const roughCtx = roughCanvas.getContext('2d')!

  // Base deep tobacco umber
  ctx.fillStyle = '#423025'
  ctx.fillRect(0, 0, width, height)

  // Grain lines (longitudinal fiber waves)
  const lineCount = 380
  for (let i = 0; i < lineCount; i++) {
    const y = (i / lineCount) * height + (Math.random() - 0.5) * 6
    const alpha = 0.04 + Math.random() * 0.08
    const isDark = Math.random() < 0.65

    ctx.strokeStyle = isDark ? `rgba(28, 17, 12, ${alpha * 1.5})` : `rgba(127, 94, 64, ${alpha})`
    ctx.lineWidth = 1 + Math.random() * 3

    ctx.beginPath()
    ctx.moveTo(0, y)

    // Gentle wave distortion across width
    const freq = 0.003 + Math.random() * 0.002
    const amp = 8 + Math.random() * 14
    for (let x = 0; x <= width; x += 32) {
      const cy = y + Math.sin(x * freq + i * 0.1) * amp
      ctx.lineTo(x, cy)
    }
    ctx.stroke()
  }

  // Wood pore specks
  const imgData = ctx.getImageData(0, 0, width, height)
  const d = imgData.data
  const rData = roughCtx.createImageData(width, height)
  const rd = rData.data

  for (let i = 0; i < d.length; i += 4) {
    const noise = (Math.random() - 0.5) * 8
    d[i] = Math.max(0, Math.min(255, d[i] + noise))
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + noise * 0.8))
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + noise * 0.6))

    // Roughness map: high roughness (~0.85), pores have higher roughness
    const roughVal = Math.floor(179 + d[i] * .7 + (Math.random() - .5) * 18)
    rd[i] = roughVal
    rd[i + 1] = roughVal
    rd[i + 2] = roughVal
    rd[i + 3] = 255
  }
  ctx.putImageData(imgData, 0, 0)
  roughCtx.putImageData(rData, 0, 0)

  const diffuseMap = new THREE.CanvasTexture(canvas)
  diffuseMap.wrapS = THREE.RepeatWrapping
  diffuseMap.wrapT = THREE.RepeatWrapping
  diffuseMap.repeat.set(3.5, 5)

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.wrapS = THREE.RepeatWrapping
  roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(3.5, 5)

  return { diffuseMap, roughnessMap }
}
