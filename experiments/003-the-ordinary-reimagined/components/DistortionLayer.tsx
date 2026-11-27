/**
 * DistortionLayer - Progressive spatial distortion system
 * Handles pointer interaction and visual deformation
 */

import { useEffect, useRef, useCallback } from 'react'
import { useExperienceStore } from '../experienceStore'

export function DistortionLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const targetRef = useRef<HTMLDivElement>(null)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)
  const animFrameRef = useRef<number>(0)
  
  const {
    currentState,
    interactionEnabled,
    addDistortion,
    accumulatedDistortion,
    checkBreakingPoint,
    transitionTo,
  } = useExperienceStore()

  // Apply distortion effects to the conventional website
  useEffect(() => {
    if (!targetRef.current || currentState !== 'distortion') return
    
    const target = document.querySelector('[data-conventional-website]') as HTMLElement
    if (!target) return
    
    const intensity = accumulatedDistortion.globalIntensity
    const normalizedIntensity = Math.min(intensity / 100, 1)
    
    // Apply progressive distortion transformations
    const distortionTransforms = [
      `perspective(1000px)`,
      `rotateX(${normalizedIntensity * 2}deg)`,
      `rotateY(${normalizedIntensity * 1.5}deg)`,
      `translateZ(${normalizedIntensity * -20}px)`,
      `scale(${1 - normalizedIntensity * 0.05})`,
    ].join(' ')
    
    target.style.transform = distortionTransforms
    target.style.filter = `blur(${normalizedIntensity * 2}px) brightness(${1 - normalizedIntensity * 0.2})`
    target.style.opacity = `${1 - normalizedIntensity * 0.3}`
    
    // Check for breaking point
    if (checkBreakingPoint()) {
      transitionTo('breaking')
    }
  }, [accumulatedDistortion.globalIntensity, currentState, checkBreakingPoint, transitionTo])

  // Handle pointer movement
  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (!interactionEnabled) return
    
    const x = e.clientX
    const y = e.clientY
    
    if (lastPosRef.current) {
      const dx = x - lastPosRef.current.x
      const dy = y - lastPosRef.current.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance > 2) {
        addDistortion(x, y, distance * 0.1)
      }
    }
    
    lastPosRef.current = { x, y }
  }, [interactionEnabled, addDistortion])
  
  // Handle touch movement
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!interactionEnabled || e.touches.length === 0) return
    
    const touch = e.touches[0]
    const x = touch.clientX
    const y = touch.clientY
    
    if (lastPosRef.current) {
      const dx = x - lastPosRef.current.x
      const dy = y - lastPosRef.current.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance > 2) {
        addDistortion(x, y, distance * 0.1)
      }
    }
    
    lastPosRef.current = { x, y }
  }, [interactionEnabled, addDistortion])

  useEffect(() => {
    if (currentState !== 'distortion' && currentState !== 'stillness') return
    
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('touchmove', handleTouchMove)
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [currentState, handlePointerMove, handleTouchMove])
  
  if (currentState !== 'distortion' && currentState !== 'stillness') return null
  
  return (
    <div ref={targetRef} className="fixed inset-0 pointer-events-none z-50">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  )
}
