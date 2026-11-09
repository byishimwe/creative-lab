import * as THREE from 'three'

/**
 * Botanical Specimen Plate Generator
 * Creates an authentic 19th-century copperplate botanical engraving texture.
 * Resolution: 2048x2048 for crisp microscopic linework.
 */

export interface BotanicalTextures {
  diffuseMap: THREE.CanvasTexture
  discoveryMaskMap: THREE.CanvasTexture
  copperGlowMap: THREE.CanvasTexture
}

export function generateBotanicalPlate(): BotanicalTextures {
  const size = 2048
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = size
  maskCanvas.height = size
  const maskCtx = maskCanvas.getContext('2d')!

  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = size
  glowCanvas.height = size
  const glowCtx = glowCanvas.getContext('2d')!

  // 1. Aged Paper Background
  ctx.fillStyle = '#100e0b'
  ctx.fillRect(0, 0, size, size)

  // Paper fiber & vintage texture
  const imgData = ctx.getImageData(0, 0, size, size)
  const d = imgData.data
  for (let i = 0; i < d.length; i += 4) {
    const grain = (Math.random() - 0.5) * 8
    d[i] = Math.max(0, Math.min(255, d[i] + grain))
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + grain * 0.9))
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + grain * 0.7))
  }
  ctx.putImageData(imgData, 0, 0)

  // Mask and Glow clear
  maskCtx.fillStyle = '#000000'
  maskCtx.fillRect(0, 0, size, size)

  glowCtx.fillStyle = '#000000'
  glowCtx.fillRect(0, 0, size, size)

  // Double border plate
  const margin = 100
  ctx.strokeStyle = 'rgba(215, 195, 160, 0.45)'
  ctx.lineWidth = 4
  ctx.strokeRect(margin, margin, size - margin * 2, size - margin * 2)

  ctx.strokeStyle = 'rgba(215, 195, 160, 0.2)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(margin + 16, margin + 16, size - (margin + 16) * 2, size - (margin + 16) * 2)

  // Corner flourishes
  const drawCorner = (x: number, y: number, angle: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.strokeStyle = 'rgba(215, 195, 160, 0.35)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(28, 28, 16, Math.PI, Math.PI * 1.5)
    ctx.stroke()
    ctx.restore()
  }
  drawCorner(margin + 16, margin + 16, 0)
  drawCorner(size - margin - 16, margin + 16, Math.PI / 2)
  drawCorner(size - margin - 16, size - margin - 16, Math.PI)
  drawCorner(margin + 16, size - margin - 16, -Math.PI / 2)

  // Header Typography
  ctx.fillStyle = 'rgba(225, 205, 170, 0.55)'
  ctx.font = '300 24px "Times New Roman", serif'
  ctx.textAlign = 'center'
  ctx.fillText('HERBARIUM NOCTIS · TABULA I', size / 2, margin + 55)

  ctx.font = 'italic 16px "Times New Roman", serif'
  ctx.fillStyle = 'rgba(200, 180, 150, 0.35)'
  ctx.fillText('Iconographia Speciminum Rariorum — Anno MDCCCLXXXVI', size / 2, margin + 82)

  // Plate scale ticks at bottom
  ctx.strokeStyle = 'rgba(215, 195, 160, 0.25)'
  ctx.lineWidth = 1
  const scaleY = size - margin - 40
  const scaleStart = size / 2 - 200
  const scaleEnd = size / 2 + 200
  ctx.beginPath()
  ctx.moveTo(scaleStart, scaleY)
  ctx.lineTo(scaleEnd, scaleY)
  for (let sx = scaleStart; sx <= scaleEnd; sx += 40) {
    ctx.moveTo(sx, scaleY - 6)
    ctx.lineTo(sx, scaleY + 6)
  }
  ctx.stroke()

  ctx.font = '12px "Times New Roman", serif'
  ctx.fillText('0', scaleStart, scaleY + 22)
  ctx.fillText('10 cm', scaleEnd, scaleY + 22)
  ctx.fillText('Scala naturalis', size / 2, scaleY + 22)

  // --- 1. ROOT STUDY (Lower Left: center [580, 1450]) ---
  const rootCx = 580
  const rootCy = 1450
  drawRootStudy(ctx, maskCtx, glowCtx, rootCx, rootCy)

  // --- 2. LEAF STUDY (Mid-Left: center [850, 780]) ---
  const leafCx = 850
  const leafCy = 780
  drawLeafStudy(ctx, maskCtx, glowCtx, leafCx, leafCy)

  // --- 3. BLOOM STUDY (Upper-Right: center [1520, 740]) ---
  const bloomCx = 1520
  const bloomCy = 740
  drawBloomStudy(ctx, maskCtx, glowCtx, bloomCx, bloomCy)

  // --- 4. CONNECTING CAPILLARY VINES (Finale Unification) ---
  drawConnectingVines(ctx, glowCtx, rootCx, rootCy, leafCx, leafCy, bloomCx, bloomCy)

  const diffuseMap = new THREE.CanvasTexture(canvas)
  diffuseMap.generateMipmaps = true
  diffuseMap.minFilter = THREE.LinearMipmapLinearFilter
  diffuseMap.wrapS = THREE.ClampToEdgeWrapping
  diffuseMap.wrapT = THREE.ClampToEdgeWrapping

  const discoveryMaskMap = new THREE.CanvasTexture(maskCanvas)
  discoveryMaskMap.generateMipmaps = true
  discoveryMaskMap.minFilter = THREE.LinearMipmapLinearFilter

  const copperGlowMap = new THREE.CanvasTexture(glowCanvas)
  copperGlowMap.generateMipmaps = true
  copperGlowMap.minFilter = THREE.LinearMipmapLinearFilter

  return { diffuseMap, discoveryMaskMap, copperGlowMap }
}

function drawRootStudy(
  ctx: CanvasRenderingContext2D,
  maskCtx: CanvasRenderingContext2D,
  glowCtx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  // Mask zone in Red channel (R=1 for Root)
  maskCtx.save()
  const grad = maskCtx.createRadialGradient(cx, cy, 30, cx, cy, 360)
  grad.addColorStop(0, 'rgba(255, 0, 0, 1)')
  grad.addColorStop(0.7, 'rgba(255, 0, 0, 0.95)')
  grad.addColorStop(1, 'rgba(255, 0, 0, 0)')
  maskCtx.fillStyle = grad
  maskCtx.beginPath()
  maskCtx.arc(cx, cy, 360, 0, Math.PI * 2)
  maskCtx.fill()
  maskCtx.restore()

  // Diffuse & Glow rendering
  const inkColor = 'rgba(235, 215, 180, 0.88)'
  const glowColor = 'rgba(245, 175, 75, 0.92)'
  const fineInk = 'rgba(215, 190, 150, 0.6)'

  // Central bulbous root node
  const renderRoot = (target: CanvasRenderingContext2D, color: string, glow: boolean) => {
    target.save()
    target.strokeStyle = color
    target.fillStyle = glow ? 'rgba(240, 160, 50, 0.15)' : 'rgba(20, 16, 12, 0.5)'
    target.lineWidth = glow ? 2 : 2.5

    // Primary tuber
    target.beginPath()
    target.ellipse(cx, cy - 60, 65, 110, -0.15, 0, Math.PI * 2)
    target.fill()
    target.stroke()

    // Secondary tuber
    target.beginPath()
    target.ellipse(cx + 50, cy - 20, 48, 85, 0.35, 0, Math.PI * 2)
    target.fill()
    target.stroke()

    // Cross-hatching shading on tubers
    target.lineWidth = 1
    for (let y = cy - 140; y < cy + 30; y += 8) {
      target.beginPath()
      target.moveTo(cx - 45, y)
      target.lineTo(cx + 35, y + 15)
      target.stroke()
    }

    // Spreading tendril roots (fractal branching)
    const branches = [
      { sx: cx - 20, sy: cy + 40, angle: Math.PI * 0.45, len: 260, depth: 3 },
      { sx: cx + 10, sy: cy + 50, angle: Math.PI * 0.52, len: 320, depth: 3 },
      { sx: cx + 55, sy: cy + 45, angle: Math.PI * 0.65, len: 280, depth: 3 },
      { sx: cx - 55, sy: cy + 10, angle: Math.PI * 0.32, len: 220, depth: 3 },
      { sx: cx + 75, sy: cy + 15, angle: Math.PI * 0.75, len: 240, depth: 3 },
    ]

    function drawBranch(x: number, y: number, angle: number, length: number, d: number) {
      if (d <= 0 || length < 10) return
      const endX = x + Math.cos(angle) * length + (Math.sin(angle * 3) * 15)
      const endY = y + Math.sin(angle) * length

      target.lineWidth = Math.max(0.7, d * 1.1)
      target.beginPath()
      target.moveTo(x, y)
      // Curved organic curve
      const cpx = (x + endX) / 2 + Math.cos(angle + Math.PI / 2) * (length * 0.22)
      const cpy = (y + endY) / 2 + Math.sin(angle + Math.PI / 2) * (length * 0.22)
      target.quadraticCurveTo(cpx, cpy, endX, endY)
      target.stroke()

      // Branchlets
      drawBranch(endX, endY, angle - 0.38 + (Math.random() * 0.1), length * 0.65, d - 1)
      drawBranch(endX, endY, angle + 0.35 - (Math.random() * 0.1), length * 0.62, d - 1)
    }

    branches.forEach(b => drawBranch(b.sx, b.sy, b.angle, b.len, b.depth))

    // Seed pods & root nodules
    for (let i = 0; i < 18; i++) {
      const rx = cx - 120 + Math.random() * 240
      const ry = cy + 40 + Math.random() * 260
      target.beginPath()
      target.arc(rx, ry, 2.5 + Math.random() * 3.5, 0, Math.PI * 2)
      target.fill()
      target.stroke()
    }

    target.restore()
  }

  renderRoot(ctx, inkColor, false)
  renderRoot(glowCtx, glowColor, true)

  // Scientific annotations
  ctx.font = 'italic 16px "Times New Roman", serif'
  ctx.fillStyle = fineInk
  ctx.fillText('Fig. 1. — Radix Profunda & Tubera Subterranea', cx, cy + 340)

  ctx.font = '12px "Times New Roman", serif'
  ctx.fillText('[a] Nodulus primarius  ·  [b] Radiculae capillares  ·  [c] Cortex suberosus', cx, cy + 365)
}

function drawLeafStudy(
  ctx: CanvasRenderingContext2D,
  maskCtx: CanvasRenderingContext2D,
  glowCtx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  // Mask zone in Green channel (G=1 for Leaf)
  maskCtx.save()
  const grad = maskCtx.createRadialGradient(cx, cy, 30, cx, cy, 360)
  grad.addColorStop(0, 'rgba(0, 255, 0, 1)')
  grad.addColorStop(0.7, 'rgba(0, 255, 0, 0.95)')
  grad.addColorStop(1, 'rgba(0, 255, 0, 0)')
  maskCtx.fillStyle = grad
  maskCtx.beginPath()
  maskCtx.arc(cx, cy, 360, 0, Math.PI * 2)
  maskCtx.fill()
  maskCtx.restore()

  const inkColor = 'rgba(235, 215, 180, 0.88)'
  const glowColor = 'rgba(245, 185, 80, 0.92)'
  const fineInk = 'rgba(215, 190, 150, 0.6)'

  const renderLeaf = (target: CanvasRenderingContext2D, color: string, glow: boolean) => {
    target.save()
    target.strokeStyle = color
    target.fillStyle = glow ? 'rgba(240, 170, 60, 0.12)' : 'rgba(20, 16, 12, 0.45)'

    // Central Stem
    target.lineWidth = glow ? 2.5 : 3.5
    target.beginPath()
    target.moveTo(cx - 30, cy + 260)
    target.bezierCurveTo(cx - 20, cy + 120, cx + 10, cy - 50, cx - 15, cy - 230)
    target.stroke()

    // Multiple clustered leaves
    const leaves = [
      { x: cx - 20, y: cy - 200, angle: -0.6, scale: 0.95 },
      { x: cx + 10, y: cy - 110, angle: 0.55, scale: 1.15 },
      { x: cx - 35, y: cy - 20, angle: -0.65, scale: 1.25 },
      { x: cx + 5, y: cy + 80, angle: 0.68, scale: 1.2 },
      { x: cx - 25, y: cy + 160, angle: -0.58, scale: 1.0 },
    ]

    leaves.forEach(leaf => {
      target.save()
      target.translate(leaf.x, leaf.y)
      target.rotate(leaf.angle)
      target.scale(leaf.scale, leaf.scale)

      // Leaf blade with serrated margin
      target.lineWidth = 1.8
      target.beginPath()
      target.moveTo(0, 0)

      // Upper curve
      target.bezierCurveTo(45, -70, 95, -60, 170, -10)
      // Lower curve back
      target.bezierCurveTo(110, 40, 45, 50, 0, 0)
      target.fill()
      target.stroke()

      // Serrated edge ticks
      target.lineWidth = 1.0
      for (let t = 0.15; t < 0.9; t += 0.08) {
        const lx = 170 * t
        const ly = -45 * Math.sin(t * Math.PI)
        target.beginPath()
        target.moveTo(lx, ly)
        target.lineTo(lx - 6, ly - 8)
        target.stroke()
      }

      // Midrib vein
      target.lineWidth = 1.6
      target.beginPath()
      target.moveTo(0, 0)
      target.quadraticCurveTo(80, -10, 170, -10)
      target.stroke()

      // Lateral veins and crosshatch
      target.lineWidth = 0.9
      for (let v = 25; v < 155; v += 18) {
        // Vein to upper margin
        target.beginPath()
        target.moveTo(v, -8)
        target.quadraticCurveTo(v + 15, -28, v + 25, -40)
        target.stroke()

        // Vein to lower margin
        target.beginPath()
        target.moveTo(v, -8)
        target.quadraticCurveTo(v + 12, 12, v + 22, 22)
        target.stroke()

        // Fine vascular hatching
        for (let h = 0; h < 3; h++) {
          target.beginPath()
          target.moveTo(v + 5 + h * 4, -12 - h * 5)
          target.lineTo(v + 11 + h * 4, -10 - h * 5)
          target.stroke()
        }
      }

      target.restore()
    })

    target.restore()
  }

  renderLeaf(ctx, inkColor, false)
  renderLeaf(glowCtx, glowColor, true)

  ctx.font = 'italic 16px "Times New Roman", serif'
  ctx.fillStyle = fineInk
  ctx.fillText('Fig. 2. — Folium Nervosum & Venatio Reticulata', cx, cy + 330)

  ctx.font = '12px "Times New Roman", serif'
  ctx.fillText('[d] Nervus primarius  ·  [e] Margo serrata  ·  [f] Stoma nocturna', cx, cy + 355)
}

function drawBloomStudy(
  ctx: CanvasRenderingContext2D,
  maskCtx: CanvasRenderingContext2D,
  glowCtx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  // Mask zone in Blue channel (B=1 for Bloom)
  maskCtx.save()
  const grad = maskCtx.createRadialGradient(cx, cy, 30, cx, cy, 380)
  grad.addColorStop(0, 'rgba(0, 0, 255, 1)')
  grad.addColorStop(0.7, 'rgba(0, 0, 255, 0.95)')
  grad.addColorStop(1, 'rgba(0, 0, 255, 0)')
  maskCtx.fillStyle = grad
  maskCtx.beginPath()
  maskCtx.arc(cx, cy, 380, 0, Math.PI * 2)
  maskCtx.fill()
  maskCtx.restore()

  const inkColor = 'rgba(235, 215, 180, 0.88)'
  const glowColor = 'rgba(245, 190, 85, 0.95)'
  const fineInk = 'rgba(215, 190, 150, 0.6)'

  const renderBloom = (target: CanvasRenderingContext2D, color: string, glow: boolean) => {
    target.save()
    target.strokeStyle = color
    target.fillStyle = glow ? 'rgba(245, 180, 70, 0.15)' : 'rgba(20, 16, 12, 0.45)'

    // Pedicel stem
    target.lineWidth = glow ? 2.5 : 3.2
    target.beginPath()
    target.moveTo(cx - 15, cy + 280)
    target.bezierCurveTo(cx - 20, cy + 180, cx - 10, cy + 80, cx, cy + 20)
    target.stroke()

    // Calyx sepals
    target.lineWidth = 1.8
    for (let s = -2; s <= 2; s++) {
      target.beginPath()
      target.moveTo(cx + s * 14, cy + 25)
      target.quadraticCurveTo(cx + s * 30, cy + 60, cx + s * 45, cy + 85)
      target.stroke()
    }

    // Outer Petals (layered, delicate silhouette)
    const petalCount = 12
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2
      const pLen = 130 + (i % 3) * 25
      const pWidth = 48

      target.save()
      target.translate(cx, cy)
      target.rotate(angle)

      target.lineWidth = 1.6
      target.beginPath()
      target.moveTo(0, 10)
      target.bezierCurveTo(-pWidth, -pLen * 0.4, -pWidth * 0.7, -pLen * 0.9, 0, -pLen)
      target.bezierCurveTo(pWidth * 0.7, -pLen * 0.9, pWidth, -pLen * 0.4, 0, 10)
      target.fill()
      target.stroke()

      // Petal longitudinal contour veins
      target.lineWidth = 0.8
      for (let v = -2; v <= 2; v++) {
        target.beginPath()
        target.moveTo(0, 12)
        target.quadraticCurveTo(v * 14, -pLen * 0.5, v * 8, -pLen * 0.95)
        target.stroke()
      }

      target.restore()
    }

    // Inner Petals (partially unfurled center)
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + 0.35
      const pLen = 85
      const pWidth = 32

      target.save()
      target.translate(cx, cy)
      target.rotate(angle)

      target.lineWidth = 1.4
      target.beginPath()
      target.moveTo(0, 0)
      target.bezierCurveTo(-pWidth, -pLen * 0.4, -pWidth * 0.6, -pLen * 0.85, 0, -pLen)
      target.bezierCurveTo(pWidth * 0.6, -pLen * 0.85, pWidth, -pLen * 0.4, 0, 0)
      target.stroke()
      target.restore()
    }

    // Prominent Stamens & Anthers radiating outward
    const stamenCount = 20
    for (let i = 0; i < stamenCount; i++) {
      const angle = (i / stamenCount) * Math.PI * 2 + Math.PI / 16
      const sLen = 95 + (i % 4) * 16

      target.save()
      target.translate(cx, cy)
      target.rotate(angle)

      target.lineWidth = 1.1
      target.beginPath()
      target.moveTo(0, 0)
      const cpx = Math.sin(i) * 18
      target.quadraticCurveTo(cpx, -sLen * 0.6, 0, -sLen)
      target.stroke()

      // Anther head
      target.lineWidth = 1.4
      target.beginPath()
      target.ellipse(0, -sLen - 3, 3.5, 6, 0.4, 0, Math.PI * 2)
      target.fill()
      target.stroke()

      target.restore()
    }

    // Central Pistil receptacle
    target.beginPath()
    target.arc(cx, cy, 16, 0, Math.PI * 2)
    target.fill()
    target.stroke()

    // Stigma radiating lobes
    target.lineWidth = 1.6
    for (let l = 0; l < 6; l++) {
      const lAngle = (l / 6) * Math.PI * 2
      target.beginPath()
      target.moveTo(cx, cy)
      target.lineTo(cx + Math.cos(lAngle) * 22, cy + Math.sin(lAngle) * 22)
      target.stroke()
    }

    target.restore()
  }

  renderBloom(ctx, inkColor, false)
  renderBloom(glowCtx, glowColor, true)

  ctx.font = 'italic 16px "Times New Roman", serif'
  ctx.fillStyle = fineInk
  ctx.fillText('Fig. 3. — Flos Nocturnus in Anthesi Solitaria', cx, cy + 340)

  ctx.font = '12px "Times New Roman", serif'
  ctx.fillText('[g] Petala membranacea  ·  [h] Stamina filamentosa  ·  [i] Pistillum centrale', cx, cy + 365)
}

function drawConnectingVines(
  ctx: CanvasRenderingContext2D,
  glowCtx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  lx: number,
  ly: number,
  bx: number,
  by: number
) {
  // Connect ROOT to LEAF and LEAF to BLOOM with graceful archival botanical stem linework
  const renderVines = (target: CanvasRenderingContext2D, color: string) => {
    target.save()
    target.strokeStyle = color
    target.lineWidth = 1.8

    // Root to Leaf connector
    target.beginPath()
    target.moveTo(rx + 20, ry - 140)
    target.bezierCurveTo(rx + 80, ry - 380, lx - 140, ly + 400, lx - 20, ly + 250)
    target.stroke()

    // Leaf to Bloom connector
    target.beginPath()
    target.moveTo(lx + 40, ly - 220)
    target.bezierCurveTo(lx + 220, ly - 340, bx - 320, by + 180, bx - 15, by + 260)
    target.stroke()

    // Fine spiral tendrils along connecting vines
    const tendril = (x: number, y: number, rad: number, dir: number) => {
      target.lineWidth = 1.1
      target.beginPath()
      for (let a = 0; a < Math.PI * 3.5; a += 0.2) {
        const r = rad * (1 - a / (Math.PI * 4))
        const tx = x + Math.cos(a * dir) * r
        const ty = y + Math.sin(a * dir) * r + a * 3
        if (a === 0) target.moveTo(tx, ty)
        else target.lineTo(tx, ty)
      }
      target.stroke()
    }

    tendril((rx + lx) / 2 + 10, (ry + ly) / 2, 22, 1)
    tendril((lx + bx) / 2 - 40, (ly + by) / 2 - 20, 26, -1)

    target.restore()
  }

  renderVines(ctx, 'rgba(215, 190, 150, 0.45)')
  renderVines(glowCtx, 'rgba(240, 175, 75, 0.75)')
}
