/**
 * Prologue - Act 01
 * Tells the story about conventional product presentation
 * through familiar website elements appearing progressively
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

export function Prologue() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { transitionTo, reducedMotion } = useExperienceStore()
  
  useEffect(() => {
    if (!containerRef.current) return
    
    const timeline = gsap.timeline({
      onComplete: () => {
        // After prologue completes, transition to reset
        setTimeout(() => transitionTo('reset'), 800)
      }
    })
    
    if (reducedMotion) {
      // Simplified sequence for reduced motion
      timeline
        .set('.prologue-brand', { opacity: 1 })
        .set('.prologue-headline', { opacity: 1 }, '+=0.5')
        .set('.prologue-lamp', { opacity: 1 }, '+=0.5')
        .set('.prologue-description', { opacity: 1 }, '+=0.5')
        .set('.prologue-attributes', { opacity: 1 }, '+=0.3')
        .set('.prologue-cta', { opacity: 1 }, '+=0.3')
        .set('.prologue-closing', { opacity: 1 }, '+=0.8')
    } else {
      // Cinematic choreographed sequence
      timeline
        // Brand introduction
        .fromTo('.prologue-brand',
          { opacity: 0, y: 20, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' }
        )
        .to('.prologue-brand', { opacity: 1, duration: 0.8 })
        
        // Headline cut-in
        .fromTo('.prologue-headline',
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1, ease: 'power2.out' },
          '+=0.3'
        )
        .to('.prologue-headline', { duration: 0.6 })
        
        // Product image reveal
        .fromTo('.prologue-lamp',
          { opacity: 0, scale: 0.9, y: 30 },
          { opacity: 1, scale: 1, y: 0, duration: 1.4, ease: 'power3.out' },
          '+=0.2'
        )
        .to('.prologue-lamp', { duration: 0.5 })
        
        // Description appears
        .fromTo('.prologue-description',
          { opacity: 0 },
          { opacity: 1, duration: 0.8, ease: 'power2.inOut' },
          '+=0.1'
        )
        
        // Attributes fade in
        .fromTo('.prologue-attributes',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.1 },
          '+=0.2'
        )
        
        // CTA appears
        .fromTo('.prologue-cta',
          { opacity: 0, scale: 0.95 },
          { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.4)' },
          '+=0.3'
        )
        
        // Pause to let visitor understand
        .to({}, { duration: 1.2 })
        
        // Closing statement
        .fromTo('.prologue-closing',
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' },
          '+=0.2'
        )
        
        // Hold before exiting
        .to({}, { duration: 1.5 })
    }
    
    return () => {
      timeline.kill()
    }
  }, [transitionTo, reducedMotion])
  
  return (
    <div ref={containerRef} className="fixed inset-0 flex items-center justify-center bg-[#F1EDE5] text-[#29231F] overflow-hidden">
      <div className="max-w-6xl px-8 text-center">
        {/* Brand */}
        <div className="prologue-brand opacity-0 mb-12">
          <h1 className="text-sm font-medium tracking-[0.3em] uppercase">AUREN</h1>
        </div>
        
        {/* Headline */}
        <div className="prologue-headline opacity-0 mb-16">
          <h2 className="text-6xl md:text-7xl lg:text-8xl font-serif tracking-tight leading-[0.95]">
            A lamp for<br />everyday living.
          </h2>
        </div>
        
        {/* Product image */}
        <div className="prologue-lamp opacity-0 flex justify-center mb-12">
          <div className="w-48 h-64 relative">
            <img 
              src="/experiments/003-the-ordinary-reimagined/assets/lamp.svg" 
              alt="Auren Table Lamp"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        
        {/* Description */}
        <div className="prologue-description opacity-0 mb-10">
          <p className="text-xl md:text-2xl font-serif italic text-[#796F65] max-w-2xl mx-auto">
            Warm light. A simple purpose. A place in the home.
          </p>
        </div>
        
        {/* Attributes */}
        <div className="flex justify-center gap-8 mb-12">
          <div className="prologue-attributes opacity-0 text-xs tracking-[0.2em] uppercase text-[#796F65]">
            Warm illumination
          </div>
          <div className="prologue-attributes opacity-0 text-xs tracking-[0.2em] uppercase text-[#796F65]">
            Simple operation
          </div>
          <div className="prologue-attributes opacity-0 text-xs tracking-[0.2em] uppercase text-[#796F65]">
            Everyday use
          </div>
        </div>
        
        {/* CTA */}
        <div className="prologue-cta opacity-0 mb-20">
          <button className="px-8 py-4 bg-[#29231F] text-[#F1EDE5] text-sm tracking-[0.15em] uppercase font-medium">
            Discover Auren
          </button>
        </div>
        
        {/* Closing line */}
        <div className="prologue-closing opacity-0">
          <p className="text-base md:text-lg font-serif text-[#796F65] italic">
            You know how this goes.
          </p>
        </div>
      </div>
    </div>
  )
}
