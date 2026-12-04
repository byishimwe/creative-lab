/**
 * Intro — Act 00: Experiment Identity (Light-Mode Editorial Bookend)
 *
 * Lives in the warm editorial ivory world (#F7F4EE) matching ConventionalWebsite:
 * - Quiet Experiment 003 perimeter mark at top-7
 * - Instrument Serif title (#1F1B17 + italic #8C6239)
 * - Solid #1F1B17 pill -> #8C6239 on hover with sheen sweep and ~650ms choreographed exit
 */

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { SOFT_IO } from '../motionTokens'

export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null)
  const exploreBtnRef = useRef<HTMLButtonElement>(null)
  const [exiting, setExiting] = useState(false)
  const startExperience = useExperienceStore((s) => s.startExperience)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.fromTo(
          '.intro-reveal',
          { opacity: 0 },
          { opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out' }
        )
        gsap.set('.intro-glow', { opacity: 1 })
        return
      }

      const tl = gsap.timeline()
      tl.fromTo(
        '.intro-glow',
        { opacity: 0 },
        { opacity: 1, duration: 1.4, ease: SOFT_IO }
      )
        .fromTo(
          '.intro-title-line',
          { yPercent: 108, letterSpacing: '0.015em', opacity: 0.001 },
          {
            yPercent: 0,
            letterSpacing: '-0.02em',
            opacity: 1,
            duration: 0.95,
            ease: 'power4.out',
            stagger: 0.12,
          },
          '-=0.8'
        )
        .fromTo(
          '.intro-desc',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          '-=0.45'
        )
        .fromTo(
          '.intro-cta',
          { opacity: 0, scale: 0.96, y: 8 },
          { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          '<+0.35'
        )
    }, rootRef)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleExplore = () => {
    if (exiting) return
    setExiting(true)

    if (!rootRef.current) {
      startExperience()
      return
    }

    if (reducedMotion) {
      gsap.to('.intro-reveal', {
        opacity: 0,
        duration: 0.25,
        ease: 'power2.out',
        onComplete: () => startExperience(),
      })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          startExperience()
        },
      })

      tl.to(
        ['.intro-cta', '.intro-desc'],
        { opacity: 0, y: -8, duration: 0.35, ease: 'power2.in' },
        0
      ).to(
        '.intro-title-line',
        {
          yPercent: -105,
          opacity: 0.001,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.in',
        },
        0.08
      )
    }, rootRef)

    return () => ctx.revert()
  }

  const handleExploreMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || exiting || !exploreBtnRef.current) return
    const rect = exploreBtnRef.current.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
    gsap.to(exploreBtnRef.current, {
      x: nx * 4,
      y: ny * 4,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }

  const handleExploreMouseLeave = () => {
    if (!exploreBtnRef.current) return
    gsap.to(exploreBtnRef.current, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }

  return (
    <section
      ref={rootRef}
      data-intro-screen
      aria-label="The Ordinary, Reimagined — Introduction"
      className="fixed inset-0 min-h-[100dvh] z-20 flex flex-col items-center justify-center px-6 sm:px-10 text-center bg-transparent text-[#1F1B17] overflow-hidden"
    >

      <h1 className="relative z-10 font-serif text-[clamp(3.15rem,7.8vw,6.8rem)] leading-[0.98] tracking-[-0.02em] text-[#1F1B17] mb-6 sm:mb-7 max-w-[15ch]">
        <span className="block overflow-hidden pb-[0.14em]">
          <span className="intro-title-line intro-reveal opacity-0 block">The Ordinary,</span>
        </span>
        <span className="block overflow-hidden pb-[0.14em] -mt-2">
          <span className="intro-title-line intro-reveal opacity-0 block italic text-[#1F1B17]">
            Reimagined
          </span>
        </span>
      </h1>

      <p className="intro-desc intro-reveal opacity-0 relative z-10 text-[14.5px] sm:text-[16px] leading-[1.68] text-[#574E44] max-w-[42ch] mb-10 sm:mb-12">
        An exploration of how a product&apos;s character can shape the way it is presented.
      </p>

      <div className="intro-cta intro-reveal opacity-0 relative z-10">
        <button
          ref={exploreBtnRef}
          type="button"
          onClick={handleExplore}
          onMouseMove={handleExploreMouseMove}
          onMouseLeave={handleExploreMouseLeave}
          disabled={exiting}
          className="group relative overflow-hidden inline-flex items-center justify-center px-9 py-3.5 rounded-full border border-[#1F1B17]/45 bg-transparent text-[#1F1B17] text-[13px] font-medium tracking-[0.14em] uppercase hover:border-[#221E1A] hover:bg-[#221E1A] hover:text-[#F7F4EE] active:scale-[0.975] transition-colors duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F1B17]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <span className="relative">Explore</span>
        </button>
      </div>
    </section>
  )
}
