/**
 * DistortionLayer — Pointer/Touch Capture & Remedy Spatial Refraction Overlay
 *
 * Captures natural desktop pointer movement and single-finger touch drags
 * (ignoring taps on interactive controls) to feed the persistent Spatial Memory Engine.
 *
 * Renders architectural optical shear planes & hairline spatial fractures strictly
 * in regions where disturbance has accumulated — no cursor trails, no generic RGB noise.
 */

import { useEffect, useRef } from 'react'
import { distortionEngine } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'

export function DistortionLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const currentState = useExperienceStore((s) => s.currentState)
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  // Wire breaking threshold callback
  useEffect(() => {
    distortionEngine.onBreak(() => {
      transitionTo('breaking')
    })
    return () => {
      distortionEngine.onBreak(null)
    }
  }, [transitionTo])

  // Pointer & touch input listeners (active during distortion; pointer coordinates also gently tracked in final for ambient depth)
  useEffect(() => {
    const touchStartRef = { x: 0, y: 0, dragging: false }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const nx = e.clientX / Math.max(1, window.innerWidth)
      const ny = e.clientY / Math.max(1, window.innerHeight)
      distortionEngine.recordPointer(nx, ny, false)
    }

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      const t = e.touches[0]
      touchStartRef.x = t.clientX
      touchStartRef.y = t.clientY
      touchStartRef.dragging = false
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      const t = e.touches[0]
      const dist = Math.hypot(t.clientX - touchStartRef.x, t.clientY - touchStartRef.y)
      // Require deliberate drag (>6px) so ordinary taps on buttons/links never trigger distortion
      if (!touchStartRef.dragging && dist > 6) {
        touchStartRef.dragging = true
      }
      if (!touchStartRef.dragging) return

      const nx = t.clientX / Math.max(1, window.innerWidth)
      const ny = t.clientY / Math.max(1, window.innerHeight)
      distortionEngine.recordPointer(nx, ny, true)
    }

    const handleTouchEnd = () => {
      touchStartRef.dragging = false
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])

  // Remedy-inspired architectural refraction / spatial fracture canvas overlay
  useEffect(() => {
    const isActive = currentState === 'distortion' || currentState === 'breaking'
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
      if (global > 0.02 && breakFade > 0.01) {
        // 1. Broad, organic Remedy-inspired architectural shear planes (no grid artifacts)
        // Driven by sampled regions of the persistent spatial memory field
        const strata = [
          { y: 0.16, h: 0.09, sampleX: 0.25 },
          { y: 0.31, h: 0.14, sampleX: 0.65 },
          { y: 0.49, h: 0.11, sampleX: 0.42 },
          { y: 0.66, h: 0.13, sampleX: 0.74 },
          { y: 0.83, h: 0.08, sampleX: 0.35 },
        ]

        for (let i = 0; i < strata.length; i++) {
          const band = strata[i]
          const sample = distortionEngine.sample(band.sampleX, band.y)
          const stress = Math.max(sample.local * 0.85, global * 0.55)
          if (stress < 0.08) continue

          const alpha = Math.min(0.22, (stress - 0.06) * 0.24) * breakFade
          const yPos = band.y * height + sample.shearY * stress * 22
          const bandH = band.h * height * (0.4 + stress * 0.7)
          const shiftX = sample.shearX * stress * 64

          const grad = ctx.createLinearGradient(0, yPos, width, yPos)
          grad.addColorStop(0, `rgba(23, 19, 16, 0)`)
          grad.addColorStop(0.22, `rgba(28, 22, 17, ${(alpha * 0.68).toFixed(3)})`)
          grad.addColorStop(0.75, `rgba(23, 19, 16, ${(alpha * 0.85).toFixed(3)})`)
          grad.addColorStop(1, `rgba(23, 19, 16, 0)`)

          ctx.fillStyle = grad
          ctx.fillRect(shiftX, yPos, width, bandH)

          // Warm amber hairline refraction seam along the sheared plane edge
          if (stress > 0.22) {
            const seamGrad = ctx.createLinearGradient(0, yPos, width, yPos)
            seamGrad.addColorStop(0, 'rgba(231, 183, 117, 0)')
            seamGrad.addColorStop(0.35, `rgba(231, 183, 117, ${(alpha * 1.35).toFixed(3)})`)
            seamGrad.addColorStop(0.78, `rgba(242, 229, 210, ${(alpha * 1.1).toFixed(3)})`)
            seamGrad.addColorStop(1, 'rgba(231, 183, 117, 0)')
            ctx.fillStyle = seamGrad
            ctx.fillRect(shiftX * 0.6, yPos, width, 1.2)
          }
        }

        // 2. Subtle vertical architectural monolith seam fractures as global stress climbs
        if (global > 0.25) {
          const vStrength = ((global - 0.25) / 0.75) * breakFade
          const verticals = [0.22, 0.54, 0.78]
          for (const vx of verticals) {
            const s = distortionEngine.sample(vx, 0.5)
            const localV = Math.max(s.local, vStrength * 0.6)
            if (localV < 0.18) continue

            const xPos = vx * width + s.shearX * localV * 36
            const vGrad = ctx.createLinearGradient(xPos, 0, xPos + 42, 0)
            vGrad.addColorStop(0, `rgba(23, 19, 16, ${(localV * 0.16 * breakFade).toFixed(3)})`)
            vGrad.addColorStop(1, 'rgba(23, 19, 16, 0)')
            ctx.fillStyle = vGrad
            ctx.fillRect(xPos, 0, 42, height)

            ctx.fillStyle = `rgba(231, 183, 117, ${(localV * 0.22 * breakFade).toFixed(3)})`
            ctx.fillRect(xPos, 0, 1, height)
          }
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

  if (currentState !== 'distortion' && currentState !== 'breaking') {
    return null
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-15 w-full h-full pointer-events-none"
    />
  )
}
