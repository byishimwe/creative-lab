/**
 * ExtraordinaryWebsite - Act 09 & 10
 * The final "Light as Space" presentation
 * Dark architectural environment with the lamp's light as compositional structure
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

export function ExtraordinaryWebsite() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { transitionTo, reducedMotion } = useExperienceStore()
  
  useEffect(() => {
    if (!containerRef.current) return
    
    const timeline = gsap.timeline({
      onComplete: () => {
        setTimeout(() => transitionTo('final'), 500)
      }
    })

    if (reducedMotion) {
      timeline
        .set('.extra-navbar', { opacity: 1 })
        .set('.extra-environment', { opacity: 1 }, '+=0.2')
        .set('.extra-content', { opacity: 1 }, '+=0.2')
    } else {
      timeline
        .fromTo('.extra-environment', 
          { opacity: 0 },
          { opacity: 1, duration: 2, ease: 'power2.inOut' }
        )
        .fromTo('.extra-lamp',
          { opacity: 0, scale: 0.8, y: 50 },
          { opacity: 1, scale: 1, y: 0, duration: 1.5, ease: 'power3.out' },
          '-=1.2'
        )
        .fromTo('.extra-light-glow',
          { opacity: 0, scale: 0.5 },
          { opacity: 1, scale: 1, duration: 2, ease: 'power2.out' },
          '-=1'
        )
        .fromTo('.extra-navbar',
          { opacity: 0, y: -20 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
          '-=0.8'
        )
        .fromTo('.extra-headline',
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' },
          '-=0.5'
        )
        .fromTo('.extra-description',
          { opacity: 0 },
          { opacity: 1, duration: 0.8, ease: 'power2.inOut' },
          '-=0.6'
        )
        .fromTo('.extra-cta',
          { opacity: 0, scale: 0.95 },
          { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.3)' },
          '-=0.4'
        )
    }
    
    return () => {
      timeline.kill()
    }
  }, [transitionTo, reducedMotion])

  return (
    <div ref={containerRef} className="fixed inset-0 bg-[#171310] text-[#F2E5D2] overflow-hidden">
      {/* Dark architectural environment */}
      <div className="extra-environment opacity-0 absolute inset-0">
        {/* Illuminated plane - the main light-receiving surface */}
        <div className="absolute bottom-0 right-0 w-[70%] h-[80%] bg-gradient-to-br from-[#E7B775]/30 via-[#D9A660]/20 to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[60%] h-[60%] bg-gradient-radial from-[#F2E5D2]/20 to-transparent" />
        
        {/* Architectural depth surfaces */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#30231B]/40 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-[#0D0A08]/60 to-transparent" />
      </div>

      {/* Navbar */}
      <nav className="extra-navbar opacity-0 absolute top-0 left-0 right-0 z-10 px-8 py-6 flex items-center justify-between">
        <div className="text-sm font-medium tracking-[0.3em] uppercase text-[#F2E5D2]">AUREN</div>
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

      {/* Main composition */}
      <div className="absolute inset-0 flex items-end pb-20 px-8">
        <div className="w-full max-w-7xl mx-auto relative">
          {/* Lamp - positioned lower left */}
          <div className="extra-lamp opacity-0 absolute bottom-0 left-0 w-56 h-72 z-20">
            <img 
              src="/experiments/003-the-ordinary-reimagined/assets/lamp.svg" 
              alt="Auren Table Lamp"
              className="w-full h-full object-contain drop-shadow-2xl"
            />
            {/* Light glow emanating from lamp */}
            <div className="extra-light-glow opacity-0 absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#E7B775] rounded-full blur-[100px] mix-blend-screen" />
          </div>
          
          {/* Content - integrated into illuminated space */}
          <div className="relative z-10 ml-64 max-w-3xl">
            <div className="text-xs tracking-[0.2em] uppercase text-[#D9A660] mb-4 extra-headline opacity-0">
              Auren Table Lamp
            </div>
            <h1 className="extra-headline opacity-0 text-6xl md:text-7xl lg:text-8xl font-serif tracking-tight leading-[0.92] mb-8 text-[#29231F]">
              Give the moment<br />its own light.
            </h1>
            <p className="extra-description opacity-0 text-lg text-[#29231F]/80 max-w-2xl leading-relaxed mb-10">
              Auren Table Lamp brings warm, comfortable illumination to the spaces you call home, helping everyday surroundings feel more welcoming.
            </p>
            <button className="extra-cta opacity-0 px-8 py-4 bg-[#29231F] text-[#F2E5D2] text-sm tracking-[0.15em] uppercase font-medium hover:bg-[#3d352f] transition-colors">
              Shop the lamp
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
