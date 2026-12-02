/**
 * DistortionLayer — Scroll-Driven Architectural Refraction & Material Stress Overlay
 *
 * Pointer movement NEVER causes distortion.
 * Renders architectural optical shear planes, stepped horizontal refraction bands,
 * creeping warm-charcoal pressure vignette, and high-contrast fracture seams
 * driven strictly by the monotonic ScrollDistortionEngine.
 */

import { useEffect, useRef } from 'react'
import { distortionEngine } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'
import { soundEngine } from '../soundEngine'

export function DistortionLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const vignetteRef = useRef<HTMLDivElement>(null)
  const turbRef = useRef<SVGFETurbulenceElement>(null)
  const dispRef = useRef<SVGFEDisplacementMapElement>(null)
  const currentState = useExperienceStore((s) => s.currentState)
  const triggerBreaking = useExperienceStore((s) => s.triggerBreaking)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  // Wire breaking threshold callback
  useEffect(() => {
    distortionEngine.onBreak(() => {
      soundEngine.playBreakingCue()
      triggerBreaking()
    })
    return () => {
      distortionEngine.onBreak(null)
    }
  }, [triggerBreaking])

  // Architectural refraction / spatial fracture canvas overlay + creeping pressure vignette
  useEffect(() => {
    const isActive =
      currentState === 'ordinary-stillness' ||
      currentState === 'distortion' ||
      currentState === 'breaking'
    const canvas = canvasRef.current
    if (!isActive || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    let rafId = 0
    let breakFade = 1

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      const state = useExperienceStore.getState().currentState
      if (state === 'breaking') {
        breakFade = Math.max(0, breakFade - 0.028)
      }

      const global = distortionEngine.smoothedInstability
      soundEngine.updateState(state, global, false)

      // Creeping warm-charcoal pressure vignette (0.38 -> 1.0 instability)
      if (vignetteRef.current) {
        const vig = global > 0.38 ? Math.min(1, (global - 0.38) / 0.62) * breakFade : 0
        vignetteRef.current.style.opacity = `${(vig * 0.72).toFixed(3)}`
      }

      // Optical glass refraction SVG filter modulation (global > 0.22, skipped for reducedMotion)
      const lampWrap = document.querySelector<HTMLElement>('[data-conventional-website] .conv-lamp-wrap')
      const headlineWrap = document.querySelector<HTMLElement>('[data-conventional-website] .conv-headline-wrap')
      if (!reducedMotion && global > 0.22 && breakFade > 0.05) {
        const refractT = Math.min(1, (global - 0.22) / 0.78) * breakFade
        if (dispRef.current) {
          dispRef.current.setAttribute('scale', (refractT * 12).toFixed(2))
        }
        if (turbRef.current) {
          const bf = 0.008 + refractT * 0.009
          turbRef.current.setAttribute('baseFrequency', `${bf.toFixed(4)} ${(bf * 1.4).toFixed(4)}`)
        }
        if (lampWrap) lampWrap.style.filter = 'url(#auren-optical-refract)'
        if (headlineWrap) headlineWrap.style.filter = 'url(#auren-optical-refract)'
      } else {
        if (lampWrap && lampWrap.style.filter) lampWrap.style.filter = ''
        if (headlineWrap && headlineWrap.style.filter) headlineWrap.style.filter = ''
      }

      if (!reducedMotion && global > 0.015 && breakFade > 0.01) {
        // 1. Organic architectural shear planes
        const planeCount = 4
        for (let i = 0; i < planeCount; i++) {
          const u = 0.16 + i * 0.22
          const v = 0.28 + ((i * 0.31) % 0.48)
          const s = distortionEngine.sample(u, v)
          if (s.local < 0.04) continue

          const intensity = s.local * breakFade
          const px = u * width + s.shearX * 48 * intensity
          const py = v * height + s.shearY * 34 * intensity
          const rw = width * (0.24 + intensity * 0.15)
          const rh = height * (0.34 + intensity * 0.19)

          ctx.save()
          ctx.translate(px, py)
          ctx.rotate((s.shearX * 0.06 - s.shearY * 0.04) * intensity)

          const grad = ctx.createLinearGradient(-rw * 0.5, -rh * 0.5, rw * 0.5, rh * 0.5)
          grad.addColorStop(0, `rgba(34, 28, 22, ${0.06 * intensity})`)
          grad.addColorStop(0.5, `rgba(140, 98, 57, ${0.14 * intensity})`)
          grad.addColorStop(1, 'rgba(34, 28, 22, 0)')

          ctx.fillStyle = grad
          ctx.fillRect(-rw * 0.5, -rh * 0.5, rw, rh)

          ctx.strokeStyle = `rgba(110, 74, 38, ${0.28 * intensity})`
          ctx.lineWidth = 0.9
          ctx.beginPath()
          ctx.moveTo(-rw * 0.48, -rh * 0.42)
          ctx.lineTo(rw * 0.48, -rh * 0.42 + s.shearY * 18 * intensity)
          ctx.stroke()

          ctx.restore()
        }

        // 2. Stepped horizontal optical refraction bands
        if (global > 0.1) {
          const bandAlpha = Math.min(1, (global - 0.1) / 0.9) * breakFade
          const bandCount = 8
          for (let b = 0; b < bandCount; b++) {
            const by = height * (0.12 + b * 0.105)
            const bh = height * (0.025 + ((b * 19) % 11) * 0.004)
            const s = distortionEngine.sample(0.62, 0.12 + b * 0.105)
            const shift = s.shearX * 42 * bandAlpha

            ctx.save()
            const bGrad = ctx.createLinearGradient(0, by, width, by)
            bGrad.addColorStop(0, 'rgba(247, 244, 238, 0)')
            bGrad.addColorStop(0.45, `rgba(218, 198, 170, ${0.18 * bandAlpha})`)
            bGrad.addColorStop(0.75, `rgba(156, 108, 56, ${0.22 * bandAlpha})`)
            bGrad.addColorStop(1, 'rgba(34, 28, 22, 0)')
            ctx.fillStyle = bGrad
            ctx.fillRect(shift, by, width, bh)

            ctx.strokeStyle = `rgba(28, 22, 16, ${0.16 * bandAlpha})`
            ctx.lineWidth = 0.85
            ctx.beginPath()
            ctx.moveTo(0, by)
            ctx.lineTo(width, by + s.shearY * 10 * bandAlpha)
            ctx.stroke()
            ctx.restore()
          }
        }

        // 3. High-contrast structural fracture seams at higher instability
        if (global > 0.3) {
          const seamAlpha = Math.min(1, (global - 0.3) / 0.7) * breakFade
          ctx.save()
          ctx.strokeStyle = `rgba(22, 18, 14, ${0.22 * seamAlpha})`
          ctx.lineWidth = 1.15
          const seams = 4
          for (let j = 0; j < seams; j++) {
            const sy = height * (0.18 + j * 0.22)
            const s = distortionEngine.sample(0.5, 0.18 + j * 0.22)
            ctx.beginPath()
            ctx.moveTo(0, sy + s.shearY * 24 * seamAlpha)
            ctx.bezierCurveTo(
              width * 0.33,
              sy - s.shearX * 28 * seamAlpha,
              width * 0.66,
              sy + s.shearY * 30 * seamAlpha,
              width,
              sy - s.shearY * 18 * seamAlpha
            )
            ctx.stroke()
          }
          ctx.restore()
        }
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      window.cancelAnimationFrame(rafId)
      const lampWrap = document.querySelector<HTMLElement>('[data-conventional-website] .conv-lamp-wrap')
      const headlineWrap = document.querySelector<HTMLElement>('[data-conventional-website] .conv-headline-wrap')
      if (lampWrap) lampWrap.style.filter = ''
      if (headlineWrap) headlineWrap.style.filter = ''
    }
  }, [currentState, reducedMotion])

  return (
    <>
      <svg aria-hidden="true" className="fixed w-0 h-0 pointer-events-none">
        <defs>
          <filter id="auren-optical-refract" x="-8%" y="-8%" width="116%" height="116%">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.008 0.011"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div
        ref={vignetteRef}
        aria-hidden="true"
        className="fixed inset-0 z-24 pointer-events-none opacity-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 68% at 50% 50%, rgba(20, 16, 13, 0) 38%, rgba(20, 16, 13, 0.75) 100%)',
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-25 pointer-events-none"
      />
    </>
  )
}
