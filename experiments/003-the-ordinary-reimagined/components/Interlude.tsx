/**
 * Interlude — Act 04: The Familiar Pieces Return (Scenes 20–21)
 *
 * After the Breaking Point, all 5 authentic ordinary website fragments
 * return together in one deliberate, curated composition — immediately
 * echoing Monologue One — followed by the explicit invitation: "But what if...?"
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import {
  OrdinaryButtonFragment,
  OrdinaryHeadlineFragment,
  OrdinaryImageFragment,
  OrdinaryNameFragment,
  OrdinaryReasonsFragment,
} from './OrdinaryFragments'

export function Interlude() {
  const rootRef = useRef<HTMLDivElement>(null)
  const startMonologueTwo = useExperienceStore((s) => s.startMonologueTwo)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.fromTo(
          '.interlude-item',
          { opacity: 0 },
          { opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power2.out' }
        )
        return
      }

      const tl = gsap.timeline()
      tl.fromTo(
        '.interlude-piece',
        { opacity: 0, y: 24, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: 'power3.out',
        }
      ).fromTo(
        '.interlude-cta',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
        '-=0.35'
      )
    }, rootRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      ref={rootRef}
      data-interlude-screen
      aria-label="Interlude — The familiar pieces return"
      className="fixed inset-0 z-20 flex flex-col items-center justify-center px-5 sm:px-10 py-6 bg-[#14100D] text-[#F2E5D2] overflow-hidden"
    >
      {/* Subtle warm ambient field behind the curated fragments */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 46%, rgba(231, 183, 117, 0.08) 0%, rgba(20, 16, 13, 0) 70%)',
        }}
      />

      {/* Curated composition of all 5 authentic Ordinary fragments */}
      <div className="relative w-full max-w-[1040px] grid grid-cols-12 gap-3 sm:gap-4 items-center mb-7 sm:mb-9">
        {/* Top-left: Name fragment */}
        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-7">
          <OrdinaryNameFragment className="w-full" />
        </div>

        {/* Top-right: Button fragment */}
        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-5 flex md:justify-end">
          <OrdinaryButtonFragment className="w-full md:w-auto justify-center" />
        </div>

        {/* Middle-left: Headline + Reasons stacked */}
        <div className="col-span-12 md:col-span-7 flex flex-col gap-3 sm:gap-4">
          <div className="interlude-piece interlude-item opacity-0">
            <OrdinaryHeadlineFragment className="w-full" />
          </div>
          <div className="interlude-piece interlude-item opacity-0 hidden sm:block">
            <OrdinaryReasonsFragment className="w-full" />
          </div>
        </div>

        {/* Middle-right: Authentic ordinary lamp image */}
        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-5">
          <OrdinaryImageFragment className="w-full aspect-[4/3] md:aspect-[4/4.2] max-h-[200px] md:max-h-[340px]" />
        </div>
      </div>

      {/* Explicit narrative invitation into Monologue Two */}
      <div className="interlude-cta interlude-item opacity-0 relative z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={startMonologueTwo}
          className="group relative overflow-hidden inline-flex items-center gap-3 px-8 py-3.5 rounded-full border border-[#E7B775]/65 bg-[#E7B775]/10 text-[#F2E5D2] font-serif italic text-[20px] sm:text-[23px] tracking-[0.01em] hover:border-[#E7B775] hover:bg-[#E7B775] hover:text-[#17110C] active:scale-[0.98] transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
        >
          <span>But what if...?</span>
          <span
            aria-hidden="true"
            className="font-sans not-italic text-[14px] transition-transform duration-300 ease-out group-hover:translate-x-1"
          >
            →
          </span>
        </button>
      </div>
    </section>
  )
}
