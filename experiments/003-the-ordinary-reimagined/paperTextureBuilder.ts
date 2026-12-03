/**
 * paperTextureBuilder — Pixel-Matched Offscreen Canvas 2D Textures
 *
 * Builds high-DPI (dpr <= 2) Canvas 2D textures for the front (Ordinary Website)
 * and back (Interlude) faces of the 3D Paper Crumple & Unfold mesh, using
 * `document.fonts.ready` and live `getBoundingClientRect()` coordinates.
 */

import * as THREE from 'three'
import ordinaryLampHeroUrl from './assets/ordinary-lamp-hero.jpg'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius = 0
) {
  ctx.save()
  if (radius > 0) {
    drawRoundedRect(ctx, dx, dy, dw, dh, radius)
    ctx.clip()
  }
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const boxRatio = dw / Math.max(1, dh)
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / boxRatio
    sy = (img.naturalHeight - sh) / 2
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
  ctx.restore()
}

/**
 * Build the front-face texture matching the live ConventionalWebsite DOM.
 */
export async function buildOrdinaryPaperTexture(
  ordinaryRoot: HTMLElement | null
): Promise<THREE.CanvasTexture> {
  await document.fonts.ready
  const lampImg = await loadImage(ordinaryLampHeroUrl)

  const vw = window.innerWidth
  const vh = window.innerHeight
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.floor(vw * dpr))
  canvas.height = Math.max(1, Math.floor(vh * dpr))
  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)

  // Base #F5F1EA background
  ctx.fillStyle = '#F5F1EA'
  ctx.fillRect(0, 0, vw, vh)

  // Navbar
  const navH = 68
  ctx.fillStyle = 'rgba(246, 243, 236, 0.92)'
  ctx.fillRect(0, 0, vw, navH)
  ctx.strokeStyle = 'rgba(34, 30, 26, 0.1)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, navH)
  ctx.lineTo(vw, navH)
  ctx.stroke()

  const padX = Math.max(24, Math.min(64, vw * 0.045))
  ctx.fillStyle = '#1F1B17'
  ctx.font = '500 21px "Instrument Sans", sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillText('Auren', padX, navH / 2)

  if (vw >= 768) {
    const navItems = ['Products', 'About', 'Journal', 'Support']
    ctx.font = '500 13px "Instrument Sans", sans-serif'
    ctx.fillStyle = 'rgba(76, 69, 61, 0.8)'
    const totalW = navItems.length * 76
    let nx = vw / 2 - totalW / 2 + 20
    for (const item of navItems) {
      ctx.fillText(item, nx, navH / 2)
      nx += 76
    }
  }

  // Hero layout — use live DOM rects when available
  const headlineEl = ordinaryRoot?.querySelector<HTMLElement>('.conv-headline-wrap')
  const lampEl = ordinaryRoot?.querySelector<HTMLElement>('.conv-lamp-wrap')

  const isDesktop = vw >= 768
  const lampBox = lampEl?.getBoundingClientRect() ?? {
    left: isDesktop ? vw * 0.54 : padX,
    top: isDesktop ? vh * 0.2 : vh * 0.56,
    width: isDesktop ? vw * 0.4 : vw - padX * 2,
    height: isDesktop ? vh * 0.62 : vh * 0.36,
  }

  // Lamp hero image with object-cover
  drawImageCover(ctx, lampImg, lampBox.left, lampBox.top, lampBox.width, lampBox.height, 8)

  const leftX = headlineEl?.getBoundingClientRect().left ?? padX
  const baseTop = headlineEl?.getBoundingClientRect().top ?? (isDesktop ? vh * 0.28 : navH + 36)

  // Pills: Auren Table Lamp + 50% Off
  ctx.fillStyle = '#FAF8F3'
  ctx.strokeStyle = 'rgba(34, 30, 26, 0.14)'
  drawRoundedRect(ctx, leftX, baseTop - 38, 134, 24, 12)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#8C6239'
  ctx.beginPath()
  ctx.arc(leftX + 14, baseTop - 26, 3, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#5C5145'
  ctx.font = '500 11px "Instrument Sans", sans-serif'
  ctx.fillText('Auren Table Lamp', leftX + 24, baseTop - 26)

  ctx.fillStyle = '#8C6239'
  drawRoundedRect(ctx, leftX + 142, baseTop - 38, 62, 24, 12)
  ctx.fill()
  ctx.fillStyle = '#FAF8F3'
  ctx.font = '600 11px "Instrument Sans", sans-serif'
  ctx.fillText('50% Off', leftX + 153, baseTop - 26)

  // Headline
  const hSize = Math.max(36, Math.min(64, vw * 0.044))
  ctx.fillStyle = '#1F1B17'
  ctx.font = `400 ${hSize}px "Instrument Serif", Georgia, serif`
  ctx.textBaseline = 'top'
  ctx.fillText('A little more light', leftX, baseTop)
  ctx.fillText('for everyday living.', leftX, baseTop + hSize * 1.02)

  // Description
  const descTop = baseTop + hSize * 2.25
  ctx.fillStyle = '#574E44'
  ctx.font = '400 15px "Instrument Sans", sans-serif'
  ctx.fillText('Auren brings warm, comfortable illumination to bedside', leftX, descTop)
  ctx.fillText('tables, living spaces, and the corners where everyday', leftX, descTop + 23)
  ctx.fillText('moments happen.', leftX, descTop + 46)

  // CTAs
  const ctaTop = descTop + 88
  ctx.fillStyle = '#221E1A'
  drawRoundedRect(ctx, leftX, ctaTop, 148, 42, 21)
  ctx.fill()
  ctx.fillStyle = '#F7F4EE'
  ctx.font = '500 13px "Instrument Sans", sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillText('Shop the Lamp', leftX + 26, ctaTop + 21)

  ctx.strokeStyle = 'rgba(34, 30, 26, 0.22)'
  drawRoundedRect(ctx, leftX + 160, ctaTop, 114, 42, 21)
  ctx.stroke()
  ctx.fillStyle = '#221E1A'
  ctx.fillText('Learn More', leftX + 182, ctaTop + 21)

  // Rating
  const rateTop = ctaTop + 72
  ctx.fillStyle = '#8C6239'
  ctx.font = '500 12px "Instrument Sans", sans-serif'
  ctx.fillText('★★★★★', leftX, rateTop)
  ctx.fillStyle = '#221E1A'
  ctx.fillText('4.7', leftX + 66, rateTop)
  ctx.fillStyle = '#6A5F53'
  ctx.fillText('Customer Rating', leftX + 90, rateTop)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * Build the back-face texture matching the #14100D Interlude composition.
 */
export async function buildInterludePaperTexture(): Promise<THREE.CanvasTexture> {
  await document.fonts.ready
  const lampImg = await loadImage(ordinaryLampHeroUrl)

  const vw = window.innerWidth
  const vh = window.innerHeight
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.floor(vw * dpr))
  canvas.height = Math.max(1, Math.floor(vh * dpr))
  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)

  // #14100D base + warm radial ambient glow
  ctx.fillStyle = '#14100D'
  ctx.fillRect(0, 0, vw, vh)

  const grad = ctx.createRadialGradient(
    vw * 0.5,
    vh * 0.46,
    0,
    vw * 0.5,
    vh * 0.46,
    Math.max(vw, vh) * 0.55
  )
  grad.addColorStop(0, 'rgba(231, 183, 117, 0.09)')
  grad.addColorStop(1, 'rgba(20, 16, 13, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, vw, vh)

  // Central "But what if...?"
  ctx.fillStyle = '#E7B775'
  ctx.font = `italic 400 ${Math.max(30, Math.min(48, vw * 0.036))}px "Instrument Serif", Georgia, serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('But what if...?', vw * 0.5, vh * 0.5)
  ctx.textAlign = 'left'

  // 1. A name. (upper-left)
  ctx.fillStyle = 'rgba(242, 229, 210, 0.7)'
  ctx.font = '400 16px "Instrument Serif", Georgia, serif'
  ctx.fillText('A name.', vw * 0.08, vh * 0.09)
  ctx.fillStyle = '#F7F4EE'
  drawRoundedRect(ctx, vw * 0.08, vh * 0.12, 116, 46, 23)
  ctx.fill()
  ctx.fillStyle = '#1F1B17'
  ctx.font = '500 22px "Instrument Sans", sans-serif'
  ctx.fillText('Auren', vw * 0.08 + 28, vh * 0.12 + 23)

  // 2. An image. (upper-right)
  const imgW = Math.min(275, vw * 0.24)
  const imgH = imgW * 0.9
  const imgX = vw * 0.91 - imgW
  const imgY = vh * 0.1
  ctx.fillStyle = 'rgba(242, 229, 210, 0.7)'
  ctx.font = '400 16px "Instrument Serif", Georgia, serif'
  ctx.fillText('An image.', imgX, imgY - 16)
  drawImageCover(ctx, lampImg, imgX, imgY, imgW, imgH, 24)

  // 3. A headline. (mid-left)
  const hlX = vw * 0.05
  const hlY = vh * 0.34
  ctx.fillStyle = 'rgba(242, 229, 210, 0.7)'
  ctx.fillText('A headline.', hlX, hlY - 16)
  ctx.fillStyle = '#F7F4EE'
  drawRoundedRect(ctx, hlX, hlY, Math.min(340, vw * 0.32), 130, 24)
  ctx.fill()
  ctx.fillStyle = '#1F1B17'
  ctx.font = '400 28px "Instrument Serif", Georgia, serif'
  ctx.fillText('A little more light', hlX + 24, hlY + 52)
  ctx.fillText('for everyday living.', hlX + 24, hlY + 86)

  // 4. A few reasons to choose. (lower-right)
  const rsW = Math.min(380, vw * 0.34)
  const rsX = vw * 0.94 - rsW
  const rsY = vh * 0.7
  ctx.fillStyle = 'rgba(242, 229, 210, 0.7)'
  ctx.font = '400 16px "Instrument Serif", Georgia, serif'
  ctx.fillText('A few reasons to choose.', rsX, rsY - 16)
  ctx.fillStyle = '#F7F4EE'
  drawRoundedRect(ctx, rsX, rsY, rsW, 118, 24)
  ctx.fill()
  ctx.fillStyle = '#574E44'
  ctx.font = '400 13px "Instrument Sans", sans-serif'
  ctx.fillText('Auren brings warm, comfortable illumination', rsX + 22, rsY + 34)
  ctx.fillText('to bedside tables and living spaces.', rsX + 22, rsY + 54)
  ctx.fillStyle = '#8C6239'
  ctx.fillText('★★★★★  4.7 Customer Rating', rsX + 22, rsY + 90)

  // 5. A button. (lower-left)
  const btX = vw * 0.1
  const btY = vh * 0.8
  ctx.fillStyle = 'rgba(242, 229, 210, 0.7)'
  ctx.font = '400 16px "Instrument Serif", Georgia, serif'
  ctx.fillText('A button.', btX, btY - 18)
  ctx.fillStyle = '#221E1A'
  ctx.strokeStyle = 'rgba(247, 244, 238, 0.2)'
  drawRoundedRect(ctx, btX, btY, 138, 42, 21)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#F7F4EE'
  ctx.font = '500 12px "Instrument Sans", sans-serif'
  ctx.fillText('Shop the Lamp', btX + 24, btY + 21)

  ctx.fillStyle = '#F7F4EE'
  drawRoundedRect(ctx, btX + 150, btY + 4, 108, 42, 21)
  ctx.fill()
  ctx.fillStyle = '#221E1A'
  ctx.fillText('Learn More', btX + 172, btY + 25)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
