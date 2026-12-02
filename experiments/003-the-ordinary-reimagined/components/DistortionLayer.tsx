/**
 * DistortionLayer — Scroll-Driven Architectural Refraction Overlay
 *
 * Pointer movement NEVER causes distortion.
 * Renders architectural optical shear planes & hairline spatial fractures
 * driven strictly by the monotonic ScrollDistortionEngine during distortion/breaking.
 */

import { useEffect, useRef } from 'react'
import { distortionEngine } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'

export function DistortionLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const currentState = useExperienceStore((s) => s.currentState)
  const triggerBreaking = useExperienceStore((s) => s.triggerBreaking)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  // Wire breaking threshold callback
  useEffect(() => {
    distortionEngine.onBreak(() => {
      triggerBreaking()
    })
    return () => {
      distortionEngine.onBreak(null)
    }
  }, [triggerBreaking])

  // Architectural refraction / spatial fracture canvas overlay
  useEffect(() => {
    const isActive =
      currentState === 'ordinary-stillness' ||
      currentState === 'distortion' ||
      currentState === 'breaking'
    const canvas = canvasRef.current
    if (!isActive || !canvas || reducedMotion) return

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
        breakFade = Math.max(0, breakFade - 0.025)
      }

      const global = distortionEngine.smoothedInstability
      if (global > 0.015 && breakFade > 0.01) {
        // 1. Broad, organic architectural shear planes
        const planeCount = 4
        for (let i = 0; i < planeCount; i++) {
          const u = 0.16 + i * 0.22
          const v = 0.28 + ((i * 0.31) % 0.48)
          const s = distortionEngine.sample(u, v)
          if (s.local < 0.04) continue

          const intensity = s.local * breakFade
          const px = u * width + s.shearX * 44 * intensity
          const py = v * height + s.shearY * 32 * intensity
          const rw = width * (0.24 + intensity * 0.14)
          const rh = height * (0.34 + intensity * 0.18)

          ctx.save()
          ctx.translate(px, py)
          ctx.rotate((s.shearX * 0.055 - s.shearY * 0.035) * intensity)

          const grad = ctx.createLinearGradient(-rw * 0.5, -rh * 0.5, rw * 0.5, rh * 0.5)
          grad.addColorStop(0, `rgba(235, 226, 211, ${0.06 * intensity})`)
          grad.addColorStop(0.5, `rgba(196, 152, 98, ${0.095 * intensity})`)
          grad.addColorStop(1, 'rgba(34, 28, 22, 0)')

          ctx.fillStyle = grad
          ctx.fillRect(-rw * 0.5, -rh * 0.5, rw, rh)

          // Optical refraction hairline along plane edge
          ctx.strokeStyle = `rgba(140, 98, 57, ${0.22 * intensity})`
          ctx.lineWidth = 0.85
          ctx.beginPath()
          ctx.moveTo(-rw * 0.48, -rh * 0.42)
          ctx.lineTo(rw * 0.48, -rh * 0.42 + s.shearY * 18 * intensity)
          ctx.stroke()

          ctx.restore()
        }

        // 2. Architectural horizontal refraction bands (physical stepped optical shear)
        if (global > 0.12) {
          const bandAlpha = Math.min(1, (global - 0.12) / 0.88) * breakFade
          const bandCount = 7
          for (let b = 0; b < bandCount; b++) {
            const by = height * (0.14 + b * 0.115)
            const bh = height * (0.028 + ((b * 17) % 10) * 0.004)
            const s = distortionEngine.sample(0.62, 0.14 + b * 0.115)
            const shift = s.shearX * 36 * bandAlpha

            ctx.save()
            const bGrad = ctx.createLinearGradient(0, by, width, by)
            bGrad.addColorStop(0, 'rgba(247, 244, 238, 0)')
            bGrad.addColorStop(0.45, `rgba(235, 224, 206, ${0.14 * bandAlpha})`)
            bGrad.addColorStop(0.75, `rgba(196, 152, 98, ${0.18 * bandAlpha})`)
            bGrad.addColorStop(1, 'rgba(34, 28, 22, 0)')
            ctx.fillStyle = bGrad
            ctx.fillRect(shift, by, width, bh)

            ctx.strokeStyle = `rgba(34, 28, 22, ${0.12 * bandAlpha})`
            ctx.lineWidth = 0.75
            ctx.beginPath()
            ctx.moveTo(0, by)
            ctx.lineTo(width, by + s.shearY * 8 * bandAlpha)
            ctx.stroke()
            ctx.restore()
          }
        }

        // 3. Subtle structural fracture seams at higher instability
        if (global > 0.34) {
          const seamAlpha = Math.min(1, (global - 0.34) / 0.66) * breakFade
          ctx.save()
          ctx.strokeStyle = `rgba(22, 18, 14, ${0.14 * seamAlpha})`
          ctx.lineWidth = 1
          const seams = 3
          for (let j = 0; j < seams; j++) {
            const sy = height * (0.24 + j * 0.26)
            const s = distortionEngine.sample(0.5, 0.24 + j * 0.26)
            ctx.beginPath()
            ctx.moveTo(0, sy + s.shearY * 22 * seamAlpha)
            ctx.bezierCurveTo(
              width * 0.33,
              sy - s.shearX * 26 * seamAlpha,
              width * 0.66,
              sy + s.shearY * 28 * seamAlpha,
              width,
              sy - s.shearY * 16 * seamAlpha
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
    }
  }, [currentState, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-25 pointer-events-none"
    />
  )
}
