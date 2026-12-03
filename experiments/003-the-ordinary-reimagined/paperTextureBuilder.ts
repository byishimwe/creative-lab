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

function getCanvasFont(style: CSSStyleDeclaration): string {
  return `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.trim().split(/\s+/)
  let line = ''
  let curY = y
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY)
      line = word
      curY += lineHeight
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x, curY)
}

/**
 * Build the front-face texture directly from the live ConventionalWebsite DOM
 * (using getBoundingClientRect + getComputedStyle as the single source of truth).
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

  const rootStyle = ordinaryRoot ? getComputedStyle(ordinaryRoot) : null
  ctx.fillStyle = rootStyle?.backgroundColor || '#F5F1EA'
  ctx.fillRect(0, 0, vw, vh)

  if (ordinaryRoot) {
    // 1. Navbar
    const header = ordinaryRoot.querySelector('header')
    if (header) {
      const hr = header.getBoundingClientRect()
      const hs = getComputedStyle(header)
      ctx.fillStyle = hs.backgroundColor
      ctx.fillRect(hr.left, hr.top, hr.width, hr.height)
      ctx.strokeStyle = hs.borderBottomColor
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(hr.left, hr.bottom)
      ctx.lineTo(hr.right, hr.bottom)
      ctx.stroke()

      const brand = header.querySelector('.auren-wordmark')
      if (brand) {
        const br = brand.getBoundingClientRect()
        const bs = getComputedStyle(brand)
        ctx.fillStyle = bs.color
        ctx.font = getCanvasFont(bs)
        ctx.textBaseline = 'middle'
        ctx.fillText(brand.textContent?.trim() || 'Auren', br.left, br.top + br.height / 2)
      }

      header.querySelectorAll('nav a').forEach((link) => {
        const lr = link.getBoundingClientRect()
        if (lr.width === 0 || lr.height === 0) return
        const ls = getComputedStyle(link)
        ctx.fillStyle = ls.color
        ctx.font = getCanvasFont(ls)
        ctx.textBaseline = 'middle'
        ctx.fillText(link.textContent?.trim() || '', lr.left, lr.top + lr.height / 2)
      })

      const cartBtn = header.querySelector('[aria-label="Shopping bag"]')
      if (cartBtn) {
        const cr = cartBtn.getBoundingClientRect()
        const cs = getComputedStyle(cartBtn)
        const cx = cr.left + cr.width / 2 - 9
        const cy = cr.top + cr.height / 2 - 8
        ctx.save()
        ctx.strokeStyle = cs.color
        ctx.fillStyle = cs.color
        ctx.lineWidth = 1.6
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + 3, cy)
        ctx.lineTo(cx + 5.5, cy + 10)
        ctx.lineTo(cx + 15.5, cy + 10)
        ctx.lineTo(cx + 17.5, cy + 3.5)
        ctx.lineTo(cx + 4.5, cy + 3.5)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(cx + 7, cy + 14.5, 1.3, 0, Math.PI * 2)
        ctx.arc(cx + 14.5, cy + 14.5, 1.3, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    // 2. Pills (.conv-label)
    const labelWrap = ordinaryRoot.querySelector('.conv-label')
    if (labelWrap) {
      Array.from(labelWrap.children).forEach((pill) => {
        const pr = pill.getBoundingClientRect()
        const ps = getComputedStyle(pill)
        const radius = parseFloat(ps.borderRadius) || pr.height / 2
        drawRoundedRect(ctx, pr.left, pr.top, pr.width, pr.height, radius)
        if (ps.backgroundColor && ps.backgroundColor !== 'rgba(0, 0, 0, 0)') {
          ctx.fillStyle = ps.backgroundColor
          ctx.fill()
        }
        if (parseFloat(ps.borderWidth) > 0) {
          ctx.strokeStyle = ps.borderColor
          ctx.lineWidth = parseFloat(ps.borderWidth)
          ctx.stroke()
        }
        const dot = pill.querySelector('span[aria-hidden="true"]')
        if (dot) {
          const dr = dot.getBoundingClientRect()
          const ds = getComputedStyle(dot)
          ctx.fillStyle = ds.backgroundColor
          ctx.beginPath()
          ctx.arc(dr.left + dr.width / 2, dr.top + dr.height / 2, dr.width / 2, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = ps.color
        ctx.font = getCanvasFont(ps)
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'center'
        const textOffset = dot ? 5 : 0
        ctx.fillText(
          pill.textContent?.trim() || '',
          pr.left + pr.width / 2 + textOffset,
          pr.top + pr.height / 2
        )
        ctx.textAlign = 'left'
      })
    }

    // 3. Headline lines (.conv-headline-line)
    ordinaryRoot.querySelectorAll('.conv-headline-line').forEach((lineEl) => {
      const lr = lineEl.getBoundingClientRect()
      const ls = getComputedStyle(lineEl)
      ctx.fillStyle = ls.color
      ctx.font = getCanvasFont(ls)
      ctx.textBaseline = 'top'
      ctx.fillText(lineEl.textContent?.trim() || '', lr.left, lr.top)
    })

    // 4. Description (.conv-description)
    const descEl = ordinaryRoot.querySelector('.conv-description')
    if (descEl) {
      const dr = descEl.getBoundingClientRect()
      const ds = getComputedStyle(descEl)
      ctx.fillStyle = ds.color
      ctx.font = getCanvasFont(ds)
      ctx.textBaseline = 'top'
      const lh = parseFloat(ds.lineHeight) || parseFloat(ds.fontSize) * 1.6
      drawWrappedText(ctx, descEl.textContent || '', dr.left, dr.top, dr.width, lh)
    }

    // 5. CTAs (.conv-cta button)
    ordinaryRoot.querySelectorAll('.conv-cta button').forEach((btn) => {
      const br = btn.getBoundingClientRect()
      const bs = getComputedStyle(btn)
      const radius = parseFloat(bs.borderRadius) || br.height / 2
      drawRoundedRect(ctx, br.left, br.top, br.width, br.height, radius)
      if (bs.backgroundColor && bs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
        ctx.fillStyle = bs.backgroundColor
        ctx.fill()
      }
      if (parseFloat(bs.borderWidth) > 0) {
        ctx.strokeStyle = bs.borderColor
        ctx.lineWidth = parseFloat(bs.borderWidth)
        ctx.stroke()
      }
      ctx.fillStyle = bs.color
      ctx.font = getCanvasFont(bs)
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      ctx.fillText(btn.textContent?.trim() || '', br.left + br.width / 2, br.top + br.height / 2)
      ctx.textAlign = 'left'
    })

    // 6. Rating (.conv-meta)
    const metaEl = ordinaryRoot.querySelector('.conv-meta')
    if (metaEl) {
      const mr = metaEl.getBoundingClientRect()
      const ms = getComputedStyle(metaEl)
      if (parseFloat(ms.borderTopWidth) > 0) {
        ctx.strokeStyle = ms.borderTopColor
        ctx.lineWidth = parseFloat(ms.borderTopWidth)
        ctx.beginPath()
        ctx.moveTo(mr.left, mr.top)
        ctx.lineTo(mr.right, mr.top)
        ctx.stroke()
      }
      ctx.fillStyle = '#8C6239'
      ctx.font = getCanvasFont(ms)
      ctx.textBaseline = 'middle'
      const cy = mr.top + mr.height / 2 + 4
      ctx.fillText('★★★★★', mr.left, cy)
      ctx.fillStyle = '#221E1A'
      ctx.fillText('4.7', mr.left + 64, cy)
      ctx.fillStyle = ms.color
      ctx.fillText('Customer Rating', mr.left + 88, cy)
    }

    // 7. Lamp hero image (.conv-lamp-wrap img)
    const lampImgEl =
      ordinaryRoot.querySelector('.conv-lamp-wrap img') ??
      ordinaryRoot.querySelector('.conv-lamp-wrap')
    if (lampImgEl) {
      const lr = lampImgEl.getBoundingClientRect()
      const ls = getComputedStyle(lampImgEl)
      const radius = parseFloat(ls.borderRadius) || 0
      drawImageCover(ctx, lampImg, lr.left, lr.top, lr.width, lr.height, radius)
    }
  }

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
