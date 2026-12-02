/**
 * Outro — Act 07: Return with a Reason (Scenes 28–30)
 *
 * Bookend 02: Returns to the same architectural chiaroscuro light world as Intro,
 * now opened and warmly resolved, with generous negative space and Explore Again reset.
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { CINEMATIC_OUT, EDITORIAL_OUT, SOFT_IO } from '../motionTokens'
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
        gsap.set('.outro-glow', { opacity: 1 })
        return
      }

      const tl = gsap.timeline()
      tl.fromTo(
        rootRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.65, ease: SOFT_IO }
      )
        .fromTo(
          '.outro-glow',
          { opacity: 0 },
          { opacity: 1, duration: 1.4, ease: SOFT_IO },
          0.1
        )
        .fromTo(
          '.outro-mark',
          { opacity: 0, y: -6 },
          { opacity: 1, y: 0, duration: 0.75, ease: EDITORIAL_OUT },
          0.25
        )
        .fromTo(
          '.outro-heading-line',
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.0, ease: CINEMATIC_OUT, stagger: 0.1 },
          0.35
        )
        .fromTo(
          '.outro-sub',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8, ease: EDITORIAL_OUT },
          0.65
        )
        .fromTo(
          '.outro-desc',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8, ease: EDITORIAL_OUT },
          0.8
        )
        .fromTo(
          '.outro-cta',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.75, ease: EDITORIAL_OUT },
          0.95
        )
    }, rootRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      ref={rootRef}
      data-outro-screen
      aria-label="The Ordinary, Reimagined — Outro"
      className="fixed inset-0 z-30 flex flex-col items-center justify-center px-6 sm:px-10 text-center bg-[#0A0705] text-[#F2E5D2] overflow-hidden opacity-0"
    >
      <ExhibitionAtmosphere mode="outro" />

      {/* Quiet perimeter mark */}
      <span
        aria-hidden="true"
        className="outro-mark outro-reveal opacity-0 fixed top-7 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.28em] text-[#F2E5D2]/40 pointer-events-none"
      >
        The Ordinary, Reimagined
      </span>

      <h1 className="relative z-10 font-serif text-[clamp(2.4rem,5.2vw,4.6rem)] leading-[1.0] tracking-[-0.02em] text-[#F5EDE0] mb-3 sm:mb-4 max-w-[18ch]">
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

      <p className="outro-sub outro-reveal opacity-0 relative z-10 font-serif text-[clamp(1.15rem,2.1vw,1.6rem)] leading-[1.35] text-[#F2E5D2]/88 mb-4 max-w-[34ch]">
        What changed was the way we chose to present it.
      </p>

      <p className="outro-desc outro-reveal opacity-0 relative z-10 text-[13px] sm:text-[14.5px] leading-[1.68] text-[#F2E5D2]/56 max-w-[48ch] mb-9">
        The Ordinary, Reimagined explores what happens when a product&apos;s own character becomes
        the starting point for its digital experience, rather than following a formula applied to
        everything.
      </p>

      <div className="outro-cta outro-reveal opacity-0 relative z-10">
        <button
          type="button"
          onClick={resetExperience}
          className="group relative overflow-hidden inline-flex items-center gap-3 px-8 py-3.5 rounded-full border border-[#E7B775]/60 bg-[#E7B775]/[0.11] text-[#F2E5D2] text-[13px] font-medium tracking-[0.14em] uppercase hover:border-[#E7B775] hover:bg-[#E7B775] hover:text-[#17110C] active:scale-[0.975] transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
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
