/**
 * Breaking - Act 08
 * The breaking point transition
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

export function Breaking() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { transitionTo, reducedMotion } = useExperienceStore()
  
  useEffect(() => {
    if (!containerRef.current) return
    
    const timeline = gsap.timeline({
      onComplete: () => {
        setTimeout(() => transitionTo('revelation'), 300)
      }
    })
    
    const conventional = document.querySelector('[data-conventional-website]') as HTMLElement
    
    if (reducedMotion) {
      if (conventional) conventional.style.opacity = '0'
      timeline.to({}, { duration: 0.5 })
    } else {
      if (conventional) {
        timeline.to(conventional, {
          scale: 1.1,
          rotateX: 15,
          rotateY: 10,
          opacity: 0,
          filter: 'blur(20px)',
          duration: 1.5,
          ease: 'power4.in'
        })
      }
    }
    
    return () => {
      timeline.kill()
    }
  }, [transitionTo, reducedMotion])
  
  return (
    <div ref={containerRef} className="fixed inset-0 bg-[#171310] pointer-events-none z-40" />
  )
}
