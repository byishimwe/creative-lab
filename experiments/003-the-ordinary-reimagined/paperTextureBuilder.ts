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

      const cartBtn = header.querySelector('[aria-label="Shopping cart"]')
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
function getElementRotation(el: Element): number {
  const s = getComputedStyle(el)
  let angle = 0
  if (s.rotate && s.rotate !== 'none') {
    const deg = parseFloat(s.rotate)
    if (!Number.isNaN(deg)) angle += (deg * Math.PI) / 180
  }
  if (s.transform && s.transform !== 'none') {
    const m = new DOMMatrix(s.transform)
    angle += Math.atan2(m.b, m.a)
  }
  return angle
}

function drawCardBox(
  ctx: CanvasRenderingContext2D,
  el: HTMLElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const s = getComputedStyle(el)
  const radius = parseFloat(s.borderRadius) || 0
  drawRoundedRect(ctx, x, y, w, h, radius)
  if (s.backgroundColor && s.backgroundColor !== 'rgba(0, 0, 0, 0)') {
    ctx.fillStyle = s.backgroundColor
    ctx.fill()
  }
  if (parseFloat(s.borderWidth) > 0) {
    ctx.strokeStyle = s.borderColor
    ctx.lineWidth = parseFloat(s.borderWidth)
    ctx.stroke()
  }
}

export async function buildInterludePaperTexture(
  interludeRoot: HTMLElement | null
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

  if (!interludeRoot) {
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.needsUpdate = true
    return tex
  }

  // 1. Central "But what if...?" (.interlude-beat p)
  const beatP = interludeRoot.querySelector<HTMLElement>('.interlude-beat p')
  if (beatP) {
    const br = beatP.getBoundingClientRect()
    const bs = getComputedStyle(beatP)
    ctx.fillStyle = bs.color
    ctx.font = getCanvasFont(bs)
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillText(
      beatP.textContent?.trim() || 'But what if...?',
      br.left + br.width / 2,
      br.top + br.height / 2
    )
    ctx.textAlign = 'left'
  }

  // 2. Each .interlude-piece rotated to match its live DOM transform
  interludeRoot.querySelectorAll<HTMLElement>('.interlude-piece').forEach((piece) => {
    const pr = piece.getBoundingClientRect()
    if (pr.width === 0 || pr.height === 0) return
    const angle = getElementRotation(piece)
    const cx = pr.left + pr.width / 2
    const cy = pr.top + pr.height / 2
    const pw = piece.offsetWidth
    const ph = piece.offsetHeight

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.translate(-pw / 2, -ph / 2)

    const toLocal = (el: HTMLElement) => {
      let lx = 0
      let ly = 0
      let cur: HTMLElement | null = el
      while (cur && cur !== piece) {
        lx += cur.offsetLeft
        ly += cur.offsetTop
        cur = cur.offsetParent as HTMLElement | null
      }
      return { x: lx, y: ly, w: el.offsetWidth, h: el.offsetHeight }
    }

    const label = piece.querySelector<HTMLElement>('p')
    if (label && !label.closest('.rounded-\\[26px\\]')) {
      const lbox = toLocal(label)
      const ls = getComputedStyle(label)
      ctx.fillStyle = ls.color
      ctx.font = getCanvasFont(ls)
      ctx.textBaseline = 'top'
      ctx.fillText(label.textContent?.trim() || '', lbox.x, lbox.y)
    }

    const wordmark = piece.querySelector<HTMLElement>('.auren-wordmark')
    if (wordmark && wordmark.parentElement) {
      const card = wordmark.parentElement
      const cbox = toLocal(card)
      drawCardBox(ctx, card, cbox.x, cbox.y, cbox.w, cbox.h)
      const ws = getComputedStyle(wordmark)
      ctx.fillStyle = ws.color
      ctx.font = getCanvasFont(ws)
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      ctx.fillText(
        wordmark.textContent?.trim() || 'Auren',
        cbox.x + cbox.w / 2,
        cbox.y + cbox.h / 2
      )
      ctx.textAlign = 'left'
    }

    const imgEl = piece.querySelector<HTMLImageElement>('img')
    if (imgEl && imgEl.parentElement) {
      const card = imgEl.parentElement
      const cbox = toLocal(card)
      const radius = parseFloat(getComputedStyle(card).borderRadius) || 26
      drawImageCover(ctx, lampImg, cbox.x, cbox.y, cbox.w, cbox.h, radius)
    }

    const roundedCard = piece.querySelector<HTMLElement>('.rounded-\\[26px\\]')
    if (roundedCard && !imgEl) {
      const cbox = toLocal(roundedCard)
      drawCardBox(ctx, roundedCard, cbox.x, cbox.y, cbox.w, cbox.h)

      const headlineSpans = roundedCard.querySelectorAll<HTMLElement>('.font-serif span')
      if (headlineSpans.length > 0) {
        const pillContainer = roundedCard.firstElementChild as HTMLElement | null
        if (pillContainer) {
          Array.from(pillContainer.children).forEach((pill) => {
            const pEl = pill as HTMLElement
            const pbox = toLocal(pEl)
            drawCardBox(ctx, pEl, pbox.x, pbox.y, pbox.w, pbox.h)
            const ps = getComputedStyle(pEl)
            const dot = pEl.querySelector<HTMLElement>('span[aria-hidden="true"]')
            if (dot) {
              const dbox = toLocal(dot)
              ctx.fillStyle = getComputedStyle(dot).backgroundColor
              ctx.beginPath()
              ctx.arc(dbox.x + dbox.w / 2, dbox.y + dbox.h / 2, dbox.w / 2, 0, Math.PI * 2)
              ctx.fill()
            }
            ctx.fillStyle = ps.color
            ctx.font = getCanvasFont(ps)
            ctx.textBaseline = 'middle'
            const textSpan = Array.from(pEl.querySelectorAll('span')).find(
              (sp) => sp.getAttribute('aria-hidden') !== 'true'
            )
            if (textSpan) {
              const tbox = toLocal(textSpan)
              ctx.fillText(textSpan.textContent?.trim() || '', tbox.x, tbox.y + tbox.h / 2)
            } else {
              ctx.fillText(pEl.textContent?.trim() || '', pbox.x + (dot ? 22 : 12), pbox.y + pbox.h / 2)
            }
          })
        }
        headlineSpans.forEach((sp) => {
          const sbox = toLocal(sp)
          const ss = getComputedStyle(sp)
          ctx.fillStyle = ss.color
          ctx.font = getCanvasFont(ss)
          ctx.textBaseline = 'top'
          ctx.fillText(sp.textContent?.trim() || '', sbox.x, sbox.y)
        })
      } else {
        const desc = roundedCard.querySelector<HTMLElement>('p')
        if (desc) {
          const dbox = toLocal(desc)
          const ds = getComputedStyle(desc)
          ctx.fillStyle = ds.color
          ctx.font = getCanvasFont(ds)
          ctx.textBaseline = 'top'
          const lh = parseFloat(ds.lineHeight) || parseFloat(ds.fontSize) * 1.6
          drawWrappedText(ctx, desc.textContent || '', dbox.x, dbox.y, dbox.w, lh)
        }
        const ratingRow = roundedCard.querySelector<HTMLElement>('.border-t')
        if (ratingRow) {
          const rbox = toLocal(ratingRow)
          const rs = getComputedStyle(ratingRow)
          ctx.strokeStyle = rs.borderTopColor
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(rbox.x, rbox.y)
          ctx.lineTo(rbox.x + rbox.w, rbox.y)
          ctx.stroke()

          const starsEl = ratingRow.querySelector<HTMLElement>('span[aria-hidden="true"]')
          const ratingNumEl = ratingRow.querySelector<HTMLElement>('.font-medium')
          const ratingLabelEl = ratingNumEl?.nextElementSibling as HTMLElement | null

          if (starsEl) {
            const sbox = toLocal(starsEl)
            ctx.fillStyle = '#8C6239'
            ctx.font = getCanvasFont(rs)
            ctx.textBaseline = 'middle'
            ctx.fillText('★★★★★', sbox.x, sbox.y + sbox.h / 2)
          }
          if (ratingNumEl) {
            const nbox = toLocal(ratingNumEl)
            const ns = getComputedStyle(ratingNumEl)
            ctx.fillStyle = ns.color
            ctx.font = getCanvasFont(ns)
            ctx.textBaseline = 'middle'
            ctx.fillText(ratingNumEl.textContent?.trim() || '4.7', nbox.x, nbox.y + nbox.h / 2)
          }
          if (ratingLabelEl) {
            const lbox = toLocal(ratingLabelEl)
            const ls = getComputedStyle(ratingLabelEl)
            ctx.fillStyle = ls.color
            ctx.font = getCanvasFont(ls)
            ctx.textBaseline = 'middle'
            ctx.fillText(
              ratingLabelEl.textContent?.trim() || 'Customer Rating',
              lbox.x,
              lbox.y + lbox.h / 2
            )
          }
        }
      }
    }

    piece.querySelectorAll<HTMLElement>('button, span.rounded-full').forEach((btn) => {
      if (btn.closest('.rounded-\\[26px\\]') || btn.querySelector('.auren-wordmark')) return
      const bbox = toLocal(btn)
      const bAngle = getElementRotation(btn)
      const bcx = bbox.x + bbox.w / 2
      const bcy = bbox.y + bbox.h / 2
      ctx.save()
      ctx.translate(bcx, bcy)
      ctx.rotate(bAngle)
      drawCardBox(ctx, btn, -bbox.w / 2, -bbox.h / 2, bbox.w, bbox.h)
      const bs = getComputedStyle(btn)
      ctx.fillStyle = bs.color
      ctx.font = getCanvasFont(bs)
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'
      ctx.fillText(btn.textContent?.trim() || '', 0, 0)
      ctx.restore()
    })

    ctx.restore()
  })

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
