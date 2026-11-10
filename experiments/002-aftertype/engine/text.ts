import { TEXT_CONFIG } from './constants.ts'

export function countGraphemes(input: string): number {
  if (!input) return 0
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    let count = 0
    for (const _ of segmenter.segment(input)) {
      count += 1
    }
    return count
  }
  return Array.from(input).length
}

export function deleteLastGrapheme(input: string): string {
  if (!input) return ''
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    const segments: string[] = []
    for (const { segment } of segmenter.segment(input)) {
      segments.push(segment)
    }
    if (segments.length <= 1) return ''
    return segments.slice(0, -1).join('')
  }
  const chars = Array.from(input)
  if (chars.length <= 1) return ''
  return chars.slice(0, -1).join('')
}

export function normalizeText(raw: string, maxGraphemes: number = TEXT_CONFIG.maxGraphemes): string {
  if (!raw) return ''
  // Replace all control chars and newlines with space
  const normalized = raw.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ')
  if (maxGraphemes !== Infinity && Number.isFinite(maxGraphemes)) {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      const segments: string[] = []
      for (const { segment } of segmenter.segment(normalized)) {
        segments.push(segment)
        if (segments.length >= maxGraphemes) break
      }
      return segments.join('')
    }
    return Array.from(normalized).slice(0, maxGraphemes).join('')
  }
  return normalized
}

export interface TextTargetLayout {
  targets: Float32Array
  activeCount: number
  bounds: { width: number; height: number; minX: number; maxX: number; minY: number; maxY: number }
  fontSize: number
  lines: string[]
}

export interface SampleOptions {
  stageWidth: number
  stageHeight: number
  targetCount: number
  isIntro?: boolean
  fontFamily?: string
  fontWeight?: string | number
  pixelRatio?: number
}

// Reusable offscreen canvas across calls to prevent heap churn
let sharedCanvas: HTMLCanvasElement | OffscreenCanvas | null = null
let sharedCtx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null = null

function getSharedCanvas(width: number, height: number): [HTMLCanvasElement | OffscreenCanvas | null, CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null] {
  if (typeof OffscreenCanvas !== 'undefined') {
    if (!sharedCanvas || sharedCanvas.width !== width || sharedCanvas.height !== height) {
      sharedCanvas = new OffscreenCanvas(width, height)
      sharedCtx = sharedCanvas.getContext('2d', { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D | null
    }
    return [sharedCanvas, sharedCtx]
  } else if (typeof document !== 'undefined') {
    if (!sharedCanvas || sharedCanvas.width !== width || sharedCanvas.height !== height) {
      sharedCanvas = document.createElement('canvas')
      sharedCanvas.width = width
      sharedCanvas.height = height
      sharedCtx = (sharedCanvas as HTMLCanvasElement).getContext('2d', { willReadFrequently: true })
    }
    return [sharedCanvas, sharedCtx]
  }
  return [null, null]
}

export function sampleTextTargets(text: string, options: SampleOptions): TextTargetLayout {
  const {
    stageWidth,
    stageHeight,
    targetCount,
    isIntro = false,
    fontFamily = isIntro ? TEXT_CONFIG.introFontFamily : TEXT_CONFIG.activeFontFamily,
    fontWeight = isIntro ? 'normal' : TEXT_CONFIG.activeFontWeight,
    pixelRatio = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1,
  } = options

  const targets = new Float32Array(targetCount * 3)

  if (!text || text.trim().length === 0) {
    return {
      targets,
      activeCount: 0,
      bounds: { width: 0, height: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 },
      fontSize: 0,
      lines: [],
    }
  }

  // Break text into lines dynamically so that text can wrap naturally across multiple lines if needed
  const maxWidthAllowed = stageWidth * (isIntro ? 0.76 : 0.84)
  const maxHeightAllowed = stageHeight * (isIntro ? 0.40 : 0.65)

  const cWidth = Math.max(200, Math.floor(stageWidth * pixelRatio))
  const cHeight = Math.max(200, Math.floor(stageHeight * pixelRatio))

  const [canvas, ctx] = getSharedCanvas(cWidth, cHeight)

  if (!ctx || !canvas) {
    // Fallback for non-canvas environments (e.g. pure node test)
    return generateDeterministicFallbackTargets(text, targetCount, stageWidth, stageHeight)
  }

  // Helper to wrap text into lines for a given font size
  function wrapText(fontSize: number): { lines: string[]; maxLineWidth: number; totalHeight: number } {
    if (!ctx) return { lines: [text], maxLineWidth: 0, totalHeight: 0 }
    ctx.font = `${fontWeight} ${fontSize * pixelRatio}px ${fontFamily}`
    const maxLinePx = maxWidthAllowed * pixelRatio
    const words = text.split(' ')
    const wrapped: string[] = []
    let currentLine = ''

    for (let i = 0; i < words.length; i++) {
      const word = words[i]
      const testLine = currentLine ? `${currentLine} ${word}` : word
      const metrics = ctx.measureText(testLine)
      if (metrics.width > maxLinePx && currentLine) {
        wrapped.push(currentLine)
        currentLine = word
      } else {
        currentLine = testLine
      }
    }
    if (currentLine) {
      wrapped.push(currentLine)
    }

    let maxW = 0
    for (const l of wrapped) {
      const w = ctx.measureText(l).width
      if (w > maxW) maxW = w
    }
    const totalH = wrapped.length * fontSize * (isIntro ? 1.20 : 1.12) * pixelRatio
    return { lines: wrapped, maxLineWidth: maxW, totalHeight: totalH }
  }

  // Binary search for optimal font size that fits both horizontally and vertically
  let low = 8
  let high = Math.min(stageWidth * 0.32, stageHeight * 0.48)
  let bestFontSize = low
  let bestLines: string[] = [text]

  for (let iter = 0; iter < 12; iter++) {
    const mid = (low + high) / 2
    const { lines: wrappedLines, maxLineWidth, totalHeight } = wrapText(mid)

    if (maxLineWidth <= maxWidthAllowed * pixelRatio && totalHeight <= maxHeightAllowed * pixelRatio) {
      bestFontSize = mid
      bestLines = wrappedLines
      low = mid
    } else {
      high = mid
    }
  }

  const lines = bestLines
  const chosenFontSize = Math.max(6, Math.floor(bestFontSize))
  const scaledFontSize = chosenFontSize * pixelRatio
  const lineHeight = scaledFontSize * (isIntro ? 1.20 : 1.12)

  ctx.clearRect(0, 0, cWidth, cHeight)
  ctx.fillStyle = '#FFFFFF'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `${fontWeight} ${scaledFontSize}px ${fontFamily}`

  const totalBlockHeight = lines.length * lineHeight
  const startY = cHeight / 2 - totalBlockHeight / 2 + lineHeight / 2

  for (let i = 0; i < lines.length; i++) {
    const lineY = startY + i * lineHeight
    ctx.fillText(lines[i], cWidth / 2, lineY)
  }

  // Calculate precise, measured pixel-accurate glyph bounds using actualBoundingBox metrics
  const safetyMargin = Math.max(4, Math.ceil(pixelRatio * 4))
  let left = Infinity
  let right = -Infinity
  let top = Infinity
  let bottom = -Infinity
  let metricsSupported = true

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const lineY = startY + i * lineHeight
    const m = ctx.measureText(line)
    const values = [
      m.actualBoundingBoxLeft,
      m.actualBoundingBoxRight,
      m.actualBoundingBoxAscent,
      m.actualBoundingBoxDescent,
    ]
    if (!values.every(Number.isFinite)) {
      metricsSupported = false
      break
    }
    left = Math.min(left, cWidth / 2 - m.actualBoundingBoxLeft)
    right = Math.max(right, cWidth / 2 + m.actualBoundingBoxRight)
    top = Math.min(top, lineY - m.actualBoundingBoxAscent)
    bottom = Math.max(bottom, lineY + m.actualBoundingBoxDescent)
  }

  let scanMinX: number
  let scanMaxX: number
  let scanMinY: number
  let scanMaxY: number

  if (metricsSupported && Number.isFinite(left) && Number.isFinite(right) && Number.isFinite(top) && Number.isFinite(bottom)) {
    scanMinX = Math.max(0, Math.floor(left - safetyMargin))
    scanMaxX = Math.min(cWidth, Math.ceil(right + safetyMargin))
    scanMinY = Math.max(0, Math.floor(top - safetyMargin))
    scanMaxY = Math.min(cHeight, Math.ceil(bottom + safetyMargin))
  } else {
    // Reliable fallback for browsers without actualBoundingBox metrics: scan full canvas or generous extent
    scanMinX = 0
    scanMaxX = cWidth
    scanMinY = 0
    scanMaxY = cHeight
  }

  const scanW = scanMaxX - scanMinX
  const scanH = scanMaxY - scanMinY

  if (scanW <= 0 || scanH <= 0) {
    return generateDeterministicFallbackTargets(text, targetCount, stageWidth, stageHeight)
  }

  const imgData = ctx.getImageData(scanMinX, scanMinY, scanW, scanH)
  const data = imgData.data

  // Collect filled pixels
  const filledPixels: number[] = []
  let minX = cWidth
  let maxX = 0
  let minY = cHeight
  let maxY = 0

  for (let y = 0; y < scanH; y += 1) {
    const globalY = scanMinY + y
    for (let x = 0; x < scanW; x += 1) {
      const globalX = scanMinX + x
      const idx = (y * scanW + x) * 4
      const alpha = data[idx + 3]
      if (alpha > 48) {
        filledPixels.push(globalX, globalY, alpha)
        if (globalX < minX) minX = globalX
        if (globalX > maxX) maxX = globalX
        if (globalY < minY) minY = globalY
        if (globalY > maxY) maxY = globalY
      }
    }
  }

  const totalFilled = filledPixels.length / 3
  if (totalFilled === 0) {
    return generateDeterministicFallbackTargets(text, targetCount, stageWidth, stageHeight)
  }

  // Sample target positions with stratified jitter
  const activeCount = Math.min(targetCount, totalFilled)
  const step = totalFilled / activeCount

  // Seeded deterministic pseudo-random generator
  let seed = 1234567
  function nextRand() {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }

  for (let i = 0; i < activeCount; i++) {
    const baseIdx = Math.floor(i * step)
    const pxIdx = Math.min(totalFilled - 1, baseIdx) * 3
    const px = filledPixels[pxIdx]
    const py = filledPixels[pxIdx + 1]

    // Convert canvas coords (0 to cWidth, 0 to cHeight) to centered stage coords
    const jitterX = (nextRand() - 0.5) * 1.4
    const jitterY = (nextRand() - 0.5) * 1.4

    const stageX = (px + jitterX) / pixelRatio - stageWidth / 2
    // Flip Y for WebGL coordinates
    const stageY = stageHeight / 2 - (py + jitterY) / pixelRatio

    targets[i * 3] = stageX
    targets[i * 3 + 1] = stageY
    targets[i * 3 + 2] = 0
  }

  // Any surplus targets beyond activeCount are placed near active targets but marked sleeping (-9999)
  for (let i = activeCount; i < targetCount; i++) {
    const source = (i % Math.max(1, activeCount)) * 3
    targets[i * 3] = targets[source] + (nextRand() - 0.5) * 4
    targets[i * 3 + 1] = targets[source + 1] + (nextRand() - 0.5) * 4
    targets[i * 3 + 2] = -9999 // indicator for sleeping/dim
  }

  return {
    targets,
    activeCount,
    bounds: {
      width: (maxX - minX) / pixelRatio,
      height: (maxY - minY) / pixelRatio,
      minX: minX / pixelRatio - stageWidth / 2,
      maxX: maxX / pixelRatio - stageWidth / 2,
      minY: stageHeight / 2 - maxY / pixelRatio,
      maxY: stageHeight / 2 - minY / pixelRatio,
    },
    fontSize: chosenFontSize,
    lines,
  }
}

function generateDeterministicFallbackTargets(
  text: string,
  targetCount: number,
  stageWidth: number,
  _stageHeight: number
): TextTargetLayout {
  const targets = new Float32Array(targetCount * 3)
  const charCount = Math.max(1, text.length)
  const charWidth = Math.min(70, (stageWidth * 0.75) / charCount)
  const startX = -(charCount * charWidth) / 2

  for (let i = 0; i < targetCount; i++) {
    const charIndex = i % charCount
    const t = (i / targetCount) * Math.PI * 2
    const cx = startX + charIndex * charWidth + charWidth / 2
    const cy = 0
    const rx = charWidth * 0.35 * Math.cos(t * (charIndex + 1))
    const ry = charWidth * 0.6 * Math.sin(t)

    targets[i * 3] = cx + rx
    targets[i * 3 + 1] = cy + ry
    targets[i * 3 + 2] = 0
  }

  return {
    targets,
    activeCount: targetCount,
    bounds: {
      width: charCount * charWidth,
      height: charWidth * 1.2,
      minX: startX,
      maxX: startX + charCount * charWidth,
      minY: -charWidth * 0.6,
      maxY: charWidth * 0.6,
    },
    fontSize: Math.floor(charWidth),
    lines: [text],
  }
}
