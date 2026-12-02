/**
 * Outro — Act 07: Return with a Reason (Scenes 28–30)
 *
 * Visually echoes Intro.tsx (living exhibition atmosphere, film grain, corner hairlines,
 * restrained typography), crossfading smoothly (~650ms) from ExtraordinaryWebsite.
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { ExhibitionAtmosphere } from './ExhibitionAtmosphere'

export function Outro() {
  const rootRef = useRef<HTMLDivElement>(null)
  const resetExperience = useExperienceStore((s) => s.resetExperience)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 })
        gsap.fromTo(
          '.outro-reveal',
          { opacity: 0 },
          { opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' }
        )
        gsap.set(['.outro-glow', '.outro-corners'], { opacity: 1 })
        return
      }

      const tl = gsap.timeline()
      tl.fromTo(
        rootRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.65, ease: 'power2.out' }
      )
        .fromTo(
          '.outro-glow',
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 1.3, ease: 'power2.out' },
          0.1
        )
        .fromTo(
          '.outro-corners',
          { opacity: 0, scale: 1.02 },
          { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' },
          0.2
        )
        .fromTo(
          '.outro-eyebrow',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          0.35
        )
        .fromTo(
          '.outro-heading-line',
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.0, ease: 'power4.out', stagger: 0.1 },
          0.45
        )
        .fromTo(
          '.outro-sub',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          0.75
        )
        .fromTo(
          '.outro-desc',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          0.9
        )
        .fromTo(
          '.outro-cta',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
          1.05
        )
    }, rootRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      ref={rootRef}
      data-outro-screen
      aria-label="The Ordinary, Reimagined — Outro"
      className="fixed inset-0 z-30 flex flex-col items-center justify-center px-6 sm:px-10 text-center bg-[#14100D] text-[#F2E5D2] overflow-hidden opacity-0"
    >
      <ExhibitionAtmosphere prefix="outro" />

      <div
        aria-hidden="true"
        className="outro-eyebrow outro-reveal opacity-0 mb-7 sm:mb-8 inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-[#F2E5D2]/50"
      >
        <span className="h-[1px] w-7 bg-[#E7B775]/40" />
        <span>The Ordinary, Reimagined</span>
        <span className="h-[1px] w-7 bg-[#E7B775]/40" />
      </div>

      <h1 className="font-serif text-[clamp(2.35rem,5.4vw,4.75rem)] leading-[1.01] tracking-[-0.02em] text-[#F2E5D2] mb-4 sm:mb-5 max-w-[18ch]">
        <span className="block overflow-hidden pb-1">
          <span className="outro-heading-line outro-reveal opacity-0 block">
            The product was
          </span>
        </span>
        <span className="block overflow-hidden pb-1.5">
          <span className="outro-heading-line outro-reveal opacity-0 block italic text-[#E7B775]">
            always the same.
          </span>
        </span>
      </h1>

      <p className="outro-sub outro-reveal opacity-0 font-serif text-[clamp(1.2rem,2.2vw,1.7rem)] leading-[1.35] text-[#F2E5D2]/90 mb-5 sm:mb-6 max-w-[34ch]">
        What changed was the way we chose to present it.
      </p>

      <p className="outro-desc outro-reveal opacity-0 text-[13.5px] sm:text-[15px] leading-[1.68] text-[#F2E5D2]/62 max-w-[50ch] mb-10 sm:mb-12">
        The Ordinary, Reimagined explores what happens when a product&apos;s own character becomes
        the starting point for its digital experience, rather than following a formula applied to
        everything.
      </p>

      <div className="outro-cta outro-reveal opacity-0">
        <button
          type="button"
          onClick={resetExperience}
          className="group relative overflow-hidden inline-flex items-center gap-3 px-8 py-3.5 rounded-full border border-[#E7B775]/55 bg-[#E7B775]/[0.08] text-[#F2E5D2] text-[13px] font-medium tracking-[0.14em] uppercase hover:border-[#E7B775] hover:bg-[#E7B775] hover:text-[#17110C] active:scale-[0.975] transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <span className="relative">Explore Again</span>
          <span
            aria-hidden="true"
            className="relative transition-transform duration-300 ease-out group-hover:rotate-180"
          >
            ↺
          </span>
        </button>
      </div>
    </section>
  )
}
