/**
 * Intro — Act 00: Experiment Identity
 *
 * Bookend 01: Original architectural chiaroscuro light world with quiet perimeter mark,
 * expressive Instrument Serif title, airy description, and luminous Explore pill.
 */

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { CINEMATIC_OUT, EDITORIAL_OUT, RELEASE_IN, SOFT_IO } from '../motionTokens'
import { ExhibitionAtmosphere } from './ExhibitionAtmosphere'

export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null)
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
        { opacity: 1, duration: 1.5, ease: SOFT_IO }
      )
        .fromTo(
          '.intro-mark',
          { opacity: 0, y: -6 },
          { opacity: 1, y: 0, duration: 0.8, ease: EDITORIAL_OUT },
          '-=1.1'
        )
        .fromTo(
          '.intro-title-line',
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.1, ease: CINEMATIC_OUT, stagger: 0.1 },
          '-=0.65'
        )
        .fromTo(
          '.intro-desc',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8, ease: EDITORIAL_OUT },
          '-=0.55'
        )
        .fromTo(
          '.intro-cta',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.75, ease: EDITORIAL_OUT },
          '-=0.5'
        )
    }, rootRef)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleExplore = () => {
    if (exiting) return
    setExiting(true)

    if (reducedMotion || !rootRef.current) {
      startExperience()
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          startExperience()
        },
      })

      tl.to('.intro-title-line', {
        yPercent: -108,
        opacity: 0,
        duration: 0.52,
        stagger: 0.05,
        ease: RELEASE_IN,
      })
        .to(
          ['.intro-mark', '.intro-desc', '.intro-cta'],
          { opacity: 0, y: -12, duration: 0.42, ease: RELEASE_IN },
          0.04
        )
        .to('.intro-glow', { opacity: 0.2, duration: 0.55, ease: SOFT_IO }, 0.08)
    }, rootRef)

    return () => ctx.revert()
  }

  return (
    <section
      ref={rootRef}
      data-intro-screen
      aria-label="The Ordinary, Reimagined — Introduction"
      className="fixed inset-0 z-20 flex flex-col items-center justify-center px-6 sm:px-10 text-center bg-[#0A0705] text-[#F2E5D2] overflow-hidden"
    >
      <ExhibitionAtmosphere mode="intro" />

      {/* Quiet perimeter mark */}
      <span
        aria-hidden="true"
        className="intro-mark intro-reveal opacity-0 fixed top-7 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.28em] text-[#F2E5D2]/40 pointer-events-none"
      >
        Experiment 003
      </span>

      <h1 className="relative z-10 font-serif text-[clamp(3.15rem,7.8vw,6.8rem)] leading-[0.95] tracking-[-0.02em] text-[#F5EDE0] mb-6 sm:mb-7 max-w-[15ch]">
        <span className="block overflow-hidden pb-1">
          <span className="intro-title-line intro-reveal opacity-0 block">The Ordinary,</span>
        </span>
        <span className="block overflow-hidden pb-1.5">
          <span className="intro-title-line intro-reveal opacity-0 block italic text-[#E7B775]">
            Reimagined
          </span>
        </span>
      </h1>

      <p className="intro-desc intro-reveal opacity-0 relative z-10 text-[14.5px] sm:text-[16px] leading-[1.68] text-[#F2E5D2]/68 max-w-[44ch] mb-10 sm:mb-12">
        An exploration of how a product&apos;s character can shape the way it is presented.
      </p>

      <div className="intro-cta intro-reveal opacity-0 relative z-10">
        <button
          type="button"
          onClick={handleExplore}
          disabled={exiting}
          className="group relative overflow-hidden inline-flex items-center gap-3 px-8 py-3.5 rounded-full border border-[#E7B775]/60 bg-[#E7B775]/[0.11] text-[#F2E5D2] text-[13px] font-medium tracking-[0.14em] uppercase hover:border-[#E7B775] hover:bg-[#E7B775] hover:text-[#17110C] active:scale-[0.975] transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <span className="relative">Explore</span>
          <span
            aria-hidden="true"
            className="relative transition-transform duration-300 ease-out group-hover:translate-x-1"
          >
            →
          </span>
        </button>
      </div>
    </section>
  )
}
