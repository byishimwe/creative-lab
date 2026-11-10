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

export function normalizeText(raw: string, maxGraphemes = TEXT_CONFIG.maxGraphemes): string {
  if (!raw) return ''
  // Replace all control chars and newlines with space
  const normalized = raw.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ')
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

export function sampleTextTargets(text: string, options: SampleOptions): TextTargetLayout {
  const {
    stageWidth,
    stageHeight,
    targetCount,
    isIntro = false,
    fontFamily = isIntro ? TEXT_CONFIG.introFontFamily : TEXT_CONFIG.activeFontFamily,
    fontWeight = isIntro ? 'normal' : 800,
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

  // Break text into lines if intro or long
  let lines: string[] = []
  if (isIntro) {
    lines = ['Words are made', 'to move.']
  } else if (text.length > 14 && text.includes(' ')) {
    const words = text.split(' ')
    const mid = Math.ceil(words.length / 2)
    lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')]
  } else {
    lines = [text]
  }

  // Calculate suitable font size based on stage bounds
  const maxWidthAllowed = stageWidth * (isIntro ? 0.72 : 0.78)
  const maxHeightAllowed = stageHeight * (isIntro ? 0.36 : 0.44)

  // Use OffscreenCanvas if available, else standard HTMLCanvasElement
  let canvas: HTMLCanvasElement | OffscreenCanvas | null = null
  let ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null = null

  if (typeof OffscreenCanvas !== 'undefined') {
    canvas = new OffscreenCanvas(Math.max(200, Math.floor(stageWidth * pixelRatio)), Math.max(200, Math.floor(stageHeight * pixelRatio)))
    ctx = canvas.getContext('2d', { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D | null
  } else if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas')
    canvas.width = Math.max(200, Math.floor(stageWidth * pixelRatio))
    canvas.height = Math.max(200, Math.floor(stageHeight * pixelRatio))
    ctx = canvas.getContext('2d', { willReadFrequently: true })
  }

  if (!ctx || !canvas) {
    // Fallback for non-canvas environments (e.g., pure node unit tests)
    return generateDeterministicFallbackTargets(text, targetCount, stageWidth, stageHeight)
  }

  // Binary search or iterative fit for font size
  let low = 16
  let high = Math.min(stageWidth * 0.28, stageHeight * 0.45)
  let bestFontSize = low

  for (let iter = 0; iter < 8; iter++) {
    const mid = (low + high) / 2
    ctx.font = `${fontWeight} ${mid * pixelRatio}px ${fontFamily}`
    let maxLineWidth = 0
    for (const line of lines) {
      const metrics = ctx.measureText(line)
      if (metrics.width > maxLineWidth) maxLineWidth = metrics.width
    }
    const totalHeight = lines.length * mid * 1.15 * pixelRatio

    if (maxLineWidth <= maxWidthAllowed * pixelRatio && totalHeight <= maxHeightAllowed * pixelRatio) {
      bestFontSize = mid
      low = mid
    } else {
      high = mid
    }
  }

  const chosenFontSize = Math.max(24, Math.floor(bestFontSize))
  const scaledFontSize = chosenFontSize * pixelRatio
  const lineHeight = scaledFontSize * (isIntro ? 1.18 : 1.12)

  const cWidth = canvas.width
  const cHeight = canvas.height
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

  const imgData = ctx.getImageData(0, 0, cWidth, cHeight)
  const data = imgData.data

  // Collect filled pixels
  const filledPixels: number[] = []
  let minX = cWidth
  let maxX = 0
  let minY = cHeight
  let maxY = 0

  for (let y = 0; y < cHeight; y += 1) {
    for (let x = 0; x < cWidth; x += 1) {
      const idx = (y * cWidth + x) * 4
      const alpha = data[idx + 3]
      if (alpha > 50) {
        filledPixels.push(x, y, alpha)
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  const totalFilled = filledPixels.length / 3
  if (totalFilled === 0) {
    return generateDeterministicFallbackTargets(text, targetCount, stageWidth, stageHeight)
  }

  // Sample target positions with stratified jitter
  const activeCount = Math.min(targetCount, totalFilled > 0 ? targetCount : 0)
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

    // Convert canvas coords (0 to cWidth, 0 to cHeight) to centered stage coords (-stageWidth/2 to stageWidth/2, etc.)
    const jitterX = (nextRand() - 0.5) * 1.2
    const jitterY = (nextRand() - 0.5) * 1.2

    const stageX = ((px + jitterX) / pixelRatio) - (stageWidth / 2)
    // Flip Y for WebGL coordinates
    const stageY = ((stageHeight / 2) - ((py + jitterY) / pixelRatio))

    targets[i * 3] = stageX
    targets[i * 3 + 1] = stageY
    targets[i * 3 + 2] = 0
  }

  // Any surplus targets beyond activeCount are placed near random active targets but marked sleeping
  for (let i = activeCount; i < targetCount; i++) {
    const source = (i % activeCount) * 3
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
      minX: (minX / pixelRatio) - (stageWidth / 2),
      maxX: (maxX / pixelRatio) - (stageWidth / 2),
      minY: (stageHeight / 2) - (maxY / pixelRatio),
      maxY: (stageHeight / 2) - (minY / pixelRatio),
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
  const charWidth = Math.min(60, stageWidth * 0.7 / charCount)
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
