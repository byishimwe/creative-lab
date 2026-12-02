/**
 * Interlude — Act 04: The Familiar Pieces Return (Scenes 20–21)
 *
 * After the Breaking Point, all 5 authentic ordinary website fragments
 * return together on BOTH desktop and mobile in a curated specimen arrangement,
 * followed by "But what if...?" with a ~550ms choreographed exit into Monologue Two.
 */

import { useEffect, useRef, useState } from 'react'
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
  const [exiting, setExiting] = useState(false)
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
        { opacity: 0, y: 22, scale: 0.96 },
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
        '-=0.3'
      )
    }, rootRef)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleContinue = () => {
    if (exiting) return
    setExiting(true)

    if (reducedMotion || !rootRef.current) {
      startMonologueTwo()
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          startMonologueTwo()
        },
      })

      tl.to('.interlude-piece', {
        opacity: 0,
        y: 16,
        scale: 0.97,
        duration: 0.42,
        stagger: 0.03,
        ease: 'power2.in',
      }).to(
        '.interlude-cta',
        { opacity: 0, y: -10, duration: 0.36, ease: 'power2.in' },
        0.16
      )
    }, rootRef)

    return () => ctx.revert()
  }

  return (
    <section
      ref={rootRef}
      data-interlude-screen
      aria-label="Interlude — The familiar pieces return"
      className="fixed inset-0 z-20 flex flex-col items-center justify-center px-4 sm:px-10 py-5 bg-[#14100D] text-[#F2E5D2] overflow-y-auto md:overflow-hidden"
    >
      {/* Subtle warm ambient field behind the curated fragments */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 46%, rgba(231, 183, 117, 0.08) 0%, rgba(20, 16, 13, 0) 70%)',
        }}
      />

      {/* Curated specimen composition of all 5 authentic Ordinary fragments (visible on mobile & desktop) */}
      <div className="relative w-full max-w-[1040px] grid grid-cols-12 gap-2.5 sm:gap-4 items-center mb-5 sm:mb-8">
        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-7">
          <span className="block mb-1 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            01 · Name
          </span>
          <OrdinaryNameFragment className="w-full !py-3 sm:!py-4" />
        </div>

        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-5 flex flex-col md:items-end">
          <span className="block mb-1 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            05 · Action
          </span>
          <OrdinaryButtonFragment className="w-full md:w-auto justify-center !py-3 sm:!py-4" />
        </div>

        <div className="col-span-12 md:col-span-7 flex flex-col gap-2.5 sm:gap-3.5">
          <div className="interlude-piece interlude-item opacity-0">
            <span className="block mb-1 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
              02 · Headline
            </span>
            <OrdinaryHeadlineFragment className="w-full !py-3.5 sm:!py-6" />
          </div>
          <div className="interlude-piece interlude-item opacity-0">
            <span className="block mb-1 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
              04 · Reasons
            </span>
            <OrdinaryReasonsFragment className="w-full !py-3 sm:!py-5" />
          </div>
        </div>

        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-5">
          <span className="block mb-1 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            03 · Image
          </span>
          <OrdinaryImageFragment className="w-full aspect-[4/3] md:aspect-[4/4.1] max-h-[165px] md:max-h-[325px]" />
        </div>
      </div>

      {/* Explicit narrative invitation into Monologue Two */}
      <div className="interlude-cta interlude-item opacity-0 relative z-10 flex flex-col items-center pb-2">
        <button
          type="button"
          onClick={handleContinue}
          disabled={exiting}
          className="group relative overflow-hidden inline-flex items-center gap-3 px-8 py-3.5 rounded-full border border-[#E7B775]/65 bg-[#E7B775]/10 text-[#F2E5D2] font-serif italic text-[20px] sm:text-[23px] tracking-[0.01em] hover:border-[#E7B775] hover:bg-[#E7B775] hover:text-[#17110C] active:scale-[0.975] transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <span className="relative">But what if...?</span>
          <span
            aria-hidden="true"
            className="relative font-sans not-italic text-[14px] transition-transform duration-300 ease-out group-hover:translate-x-1"
          >
            →
          </span>
        </button>
      </div>
    </section>
  )
}
