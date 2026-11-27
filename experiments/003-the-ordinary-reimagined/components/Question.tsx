/**
 * Question - Act 03
 * The central narrative question
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

export function Question() {
  const questionRef = useRef<HTMLDivElement>(null)
  const { transitionTo, reducedMotion } = useExperienceStore()
  
  useEffect(() => {
    if (!questionRef.current) return
    
    const timeline = gsap.timeline({
      onComplete: () => {
        setTimeout(() => transitionTo('conventional'), 1200)
      }
    })
    
    if (reducedMotion) {
      timeline.set(questionRef.current, { opacity: 1 })
    } else {
      timeline
        .fromTo(questionRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out' }
        )
        .to(questionRef.current, { duration: 2.5 })
    }
    
    return () => {
      timeline.kill()
    }
  }, [transitionTo, reducedMotion])
  
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#F1EDE5] text-[#29231F]">
      <div ref={questionRef} className="opacity-0 max-w-4xl px-8 text-center">
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-serif tracking-tight leading-[0.95]">
          What if there was<br />another way?
        </h2>
      </div>
    </div>
  )
}
