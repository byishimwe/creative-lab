/**
 * Outro — Act 07: Return with a Reason (Nocturnal Bookend to Intro)
 *
 * Mirrors Intro's typographic scale, masked baseline rise/exit, and magnetic CTA
 * inside the deep #14100D nocturnal lamplight world.
 */

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { SOFT_IO } from '../motionTokens'
import { ExhibitionAtmosphere } from './ExhibitionAtmosphere'

export function Outro() {
  const rootRef = useRef<HTMLDivElement>(null)
  const exploreAgainBtnRef = useRef<HTMLButtonElement>(null)
  const [exiting, setExiting] = useState(false)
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
          { opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out' }
        )
        gsap.set('.outro-glow', { opacity: 1 })
        return
      }

      const tl = gsap.timeline()
      tl.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.65, ease: SOFT_IO })
        .fromTo('.outro-glow', { opacity: 0 }, { opacity: 1, duration: 1.4, ease: SOFT_IO }, 0.1)
        .fromTo(
          '.outro-heading-line',
          { yPercent: 108, letterSpacing: '0.015em', opacity: 0.001 },
          {
            yPercent: 0,
            letterSpacing: '-0.02em',
            opacity: 1,
            duration: 0.95,
            ease: 'power4.out',
            stagger: 0.12,
          },
          0.25
        )
        .fromTo(
          '.outro-sub',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          '-=0.45'
        )
        .fromTo(
          '.outro-desc',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          '<+0.15'
        )
        .fromTo(
          '.outro-cta',
          { opacity: 0, scale: 0.96, y: 8 },
          { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          '<+0.2'
        )
    }, rootRef)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleExploreAgain = () => {
    if (exiting) return
    setExiting(true)

    if (!rootRef.current) {
      resetExperience()
      return
    }

    if (reducedMotion) {
      gsap.to('.outro-reveal', {
        opacity: 0,
        duration: 0.25,
        ease: 'power2.out',
        onComplete: () => resetExperience(),
      })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          resetExperience()
        },
      })

      tl.to(
        ['.outro-cta', '.outro-desc', '.outro-sub'],
        { opacity: 0, y: -8, duration: 0.35, ease: 'power2.in' },
        0
      ).to(
        '.outro-heading-line',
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

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || exiting || !exploreAgainBtnRef.current) return
    const rect = exploreAgainBtnRef.current.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
    gsap.to(exploreAgainBtnRef.current, {
      x: nx * 4,
      y: ny * 4,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  }

  const handleMouseLeave = () => {
    if (!exploreAgainBtnRef.current) return
    gsap.to(exploreAgainBtnRef.current, {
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
      data-outro-screen
      aria-label="The Ordinary, Reimagined — Outro"
      className="fixed inset-0 z-30 flex flex-col items-center justify-center px-6 sm:px-10 text-center bg-[#14100D] text-[#F2E5D2] overflow-hidden opacity-0"
    >
      <ExhibitionAtmosphere mode="outro" />

      <h1 className="relative z-10 font-serif text-[clamp(2.85rem,6.4vw,5.6rem)] leading-[1.0] tracking-[-0.02em] text-[#F2E5D2] mb-5 sm:mb-6 max-w-[18ch]">
        <span className="block overflow-hidden pb-[0.14em]">
          <span className="outro-heading-line outro-reveal opacity-0 block">
            The product was
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.14em] -mt-2">
          <span className="outro-heading-line outro-reveal opacity-0 block italic text-[#E7B775]">
            always the same.
          </span>
        </span>
      </h1>

      <p className="outro-sub outro-reveal opacity-0 relative z-10 font-serif text-[clamp(1.15rem,2.1vw,1.6rem)] leading-[1.35] text-[#F2E5D2]/88 mb-4 max-w-[38ch] text-balance">
        What changed was the way we chose to present it.
      </p>

      <p className="outro-desc outro-reveal opacity-0 relative z-10 text-[13px] sm:text-[14.5px] leading-[1.68] text-[#F2E5D2]/58 max-w-[54ch] text-balance mb-9">
        The Ordinary, Reimagined explores what happens when a product&apos;s own character becomes
        the starting point for its digital experience, rather than following a formula applied to
        everything.
      </p>

      <div className="outro-cta outro-reveal opacity-0 relative z-10">
        <button
          ref={exploreAgainBtnRef}
          type="button"
          onClick={handleExploreAgain}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          disabled={exiting}
          className="group relative overflow-hidden inline-flex items-center justify-center px-9 py-3.5 rounded-full border border-[#E7B775]/60 bg-transparent text-[#F2E5D2] text-[13px] font-medium tracking-[0.14em] uppercase hover:border-[#E7B775] hover:bg-[#E7B775] hover:text-[#17110C] active:scale-[0.975] transition-colors duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <span className="relative">Explore Again</span>
        </button>
      </div>
    </section>
  )
}
