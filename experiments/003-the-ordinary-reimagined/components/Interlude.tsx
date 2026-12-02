/**
 * Interlude — Act 04: The Familiar Pieces Return (Scenes 20–21, Scroll-Driven)
 *
 * After the Breaking Point, all 5 authentic ordinary website fragments
 * return together on BOTH desktop and mobile in a curated specimen arrangement,
 * followed by "But what if...?" as a scroll-choreographed typographic beat
 * before gliding straight into Monologue Two.
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import {
  OrdinaryButtonFragment,
  OrdinaryHeadlineFragment,
  OrdinaryImageFragment,
  OrdinaryNameFragment,
  OrdinaryReasonsFragment,
} from './OrdinaryFragments'

interface InterludeProps {
  /** Scroll-driven progress ref (0..1) across the Interlude runway (p = 0.67 -> 0.74) */
  progressRef: MutableRefObject<number>
}

export function Interlude({ progressRef }: InterludeProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })

      if (reducedMotion) {
        tl.fromTo(
          '.interlude-item',
          { opacity: 0 },
          { opacity: 1, duration: 0.25, stagger: 0.03, ease: 'power2.out' },
          0.02
        ).to(
          '.interlude-item',
          { opacity: 0, duration: 0.2, stagger: 0.02, ease: 'power2.in' },
          0.76
        )
      } else {
        tl.fromTo(
          '.interlude-piece',
          { opacity: 0, y: 22, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.22,
            stagger: 0.03,
            ease: 'power3.out',
          },
          0.02
        )
          .fromTo(
            '.interlude-beat',
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.18, ease: 'power3.out' },
            0.28
          )
          .to(
            '.interlude-piece',
            {
              opacity: 0,
              y: 14,
              scale: 0.97,
              duration: 0.18,
              stagger: 0.02,
              ease: 'power2.in',
            },
            0.74
          )
          .to(
            '.interlude-beat',
            { opacity: 0, y: -12, duration: 0.16, ease: 'power2.in' },
            0.78
          )
      }

      let current = progressRef.current
      tl.progress(current)

      const loop = () => {
        const target = progressRef.current
        if (reducedMotion) {
          current = target
        } else {
          current += (target - current) * 0.14
        }
        tl.progress(Math.max(0, Math.min(1, current)))
        rafId = window.requestAnimationFrame(loop)
      }

      rafId = window.requestAnimationFrame(loop)
    }, rootRef)

    return () => {
      window.cancelAnimationFrame(rafId)
      ctx.revert()
    }
  }, [progressRef, reducedMotion])

  return (
    <section
      ref={rootRef}
      data-interlude-screen
      aria-label="Interlude — The familiar pieces return"
      className="fixed inset-0 z-20 pointer-events-none flex flex-col items-center justify-center px-4 sm:px-10 py-5 bg-[#14100D] text-[#F2E5D2] overflow-hidden"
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

      {/* Scroll-choreographed typographic beat leading into Monologue Two */}
      <div className="interlude-beat interlude-item opacity-0 relative z-10 flex flex-col items-center pb-2">
        <p className="font-serif italic text-[clamp(1.6rem,3.2vw,2.45rem)] tracking-[-0.01em] text-[#E7B775]">
          But what if...?
        </p>
      </div>
    </section>
  )
}
