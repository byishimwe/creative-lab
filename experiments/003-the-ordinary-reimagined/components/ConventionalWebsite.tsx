/**
 * ConventionalWebsite - Act 04 & 05
 * The polished conventional AUREN product presentation
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

export function ConventionalWebsite() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { transitionTo, config, reducedMotion } = useExperienceStore()
  
  useEffect(() => {
    if (!containerRef.current) return
    
    const timeline = gsap.timeline({
      onComplete: () => {
        setTimeout(() => {
          transitionTo('stillness')
          setTimeout(() => {
            transitionTo('distortion')
          }, config.stillnessDuration)
        }, 500)
      }
    })

    if (reducedMotion) {
      timeline
        .set('.conv-navbar', { opacity: 1 })
        .set('.conv-content', { opacity: 1 }, '+=0.2')
    } else {
      timeline
        .fromTo('.conv-navbar', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' })
        .to({}, { duration: 0.3 })
        .fromTo('.conv-product-label', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' })
        .fromTo('.conv-headline', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.3')
        .fromTo('.conv-description', { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.4')
        .fromTo('.conv-cta', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.3)' }, '-=0.3')
        .fromTo('.conv-product', { opacity: 0, scale: 0.95, x: 20 }, { opacity: 1, scale: 1, x: 0, duration: 1.2, ease: 'power3.out' }, '-=0.8')
    }
    
    return () => {
      timeline.kill()
    }
  }, [transitionTo, config, reducedMotion])

  return (
    <div ref={containerRef} className="fixed inset-0 bg-[#F1EDE5] text-[#29231F] overflow-hidden" data-conventional-website>
      {/* Navbar */}
      <nav className="conv-navbar opacity-0 absolute top-0 left-0 right-0 z-10 px-8 py-6 flex items-center justify-between">
        <div className="text-sm font-medium tracking-[0.3em] uppercase">AUREN</div>
        <div className="hidden md:flex items-center gap-8 text-sm tracking-[0.05em]">
          <a href="#" className="hover:opacity-60 transition-opacity">Shop</a>
          <a href="#" className="hover:opacity-60 transition-opacity">Our Story</a>
          <a href="#" className="hover:opacity-60 transition-opacity">Journal</a>
          <a href="#" className="hover:opacity-60 transition-opacity">Contact</a>
        </div>
        <div className="text-sm tracking-[0.05em]">
          <a href="#" className="hover:opacity-60 transition-opacity">Bag</a>
        </div>
      </nav>

      {/* Hero */}
      <div className="absolute inset-0 flex items-center">
        <div className="w-full max-w-7xl mx-auto px-8 grid md:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="space-y-8">
            <div className="conv-product-label opacity-0 text-xs tracking-[0.2em] uppercase text-[#796F65]">
              Auren Table Lamp
            </div>
            <h1 className="conv-headline opacity-0 text-5xl md:text-6xl lg:text-7xl font-serif tracking-tight leading-[0.95]">
              A little more light<br />for everyday living.
            </h1>
            <p className="conv-description opacity-0 text-lg text-[#796F65] max-w-lg leading-relaxed">
              Auren brings warm, comfortable illumination to bedside tables, living spaces, and the corners where everyday moments happen.
            </p>
            <button className="conv-cta opacity-0 px-8 py-4 bg-[#29231F] text-[#F1EDE5] text-sm tracking-[0.15em] uppercase font-medium hover:bg-[#3d352f] transition-colors">
              Shop the lamp
            </button>
          </div>
          
          {/* Right: Product */}
          <div className="conv-product opacity-0 flex justify-center items-center">
            <div className="w-80 h-96 relative">
              <img src="/experiments/003-the-ordinary-reimagined/assets/lamp.svg" alt="Auren Table Lamp" className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
