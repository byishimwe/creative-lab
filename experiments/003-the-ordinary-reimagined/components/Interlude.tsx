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
import { distortionEngine, getPaperSheetTransform } from '../distortionEngine'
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
          rootRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.2, ease: 'power2.out' },
          0
        )
          .fromTo(
            '.interlude-item',
            { opacity: 0 },
            { opacity: 1, duration: 0.25, stagger: 0.03, ease: 'power2.out' },
            0.08
          )
          .to(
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
          0.18
        )
          .fromTo(
            '.interlude-beat',
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.18, ease: 'power3.out' },
            0.34
          )
          .fromTo(
            '.interlude-btn-wrap',
            { pointerEvents: 'none' },
            { pointerEvents: 'auto', duration: 0.01 },
            0.22
          )
          .to('.interlude-btn-wrap', { pointerEvents: 'none', duration: 0.01 }, 0.74)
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
            0.76
          )
          .to(
            '.interlude-beat',
            { opacity: 0, y: -12, duration: 0.16, ease: 'power2.in' },
            0.8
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
        const clamped = Math.max(0, Math.min(1, current))
        tl.progress(clamped)

        if (!reducedMotion && rootRef.current) {
          // Reverse unfold across 0.00 -> 0.45 of Interlude (p = 0.65 -> 0.69)
          const unfoldT = Math.max(0, Math.min(1, clamped / 0.45))
          const foldAmount = 1 - unfoldT
          const sheet = getPaperSheetTransform(foldAmount, distortionEngine.scrollImpulse * 0.4)

          if (foldAmount > 0.005) {
            rootRef.current.style.opacity = Math.min(1, unfoldT * 1.8).toFixed(3)
            rootRef.current.style.transform = `perspective(1200px) scale(${sheet.scale.toFixed(4)}) rotateX(${sheet.rotateX.toFixed(2)}deg) rotateY(${sheet.rotateY.toFixed(2)}deg) rotateZ(${sheet.rotateZ.toFixed(2)}deg)`
            rootRef.current.style.clipPath = sheet.clipPath
          } else {
            rootRef.current.style.opacity = '1'
            rootRef.current.style.transform = ''
            rootRef.current.style.clipPath = ''
          }
        }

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

      {/* Balanced, scattered specimen composition of all 5 fragments + "But what if...?" as a central component */}
      <div className="relative w-full max-w-[1160px] flex-1 min-h-0 flex flex-col md:block justify-center gap-3 py-2">
        {/* Central focal component: But what if...? */}
        <div className="interlude-beat interlude-item opacity-0 md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 z-10 flex flex-col items-center py-2 md:py-0">
          <p className="font-serif italic text-[clamp(2rem,3.8vw,3.1rem)] tracking-[-0.015em] text-[#E7B775] drop-shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
            But what if...?
          </p>
        </div>

        {/* A name. — upper-left */}
        <div className="interlude-piece interlude-item opacity-0 md:absolute md:top-[7%] md:left-[7%] flex flex-col items-start -rotate-3">
          <p className="font-serif text-[15px] sm:text-[18px] text-[#F2E5D2]/70 mb-2">
            A name.
          </p>
          <OrdinaryNameFragment className="!px-7 !py-3" />
        </div>

        {/* An image. — upper-right, full aspect-[4/3.6] */}
        <div className="interlude-piece interlude-item opacity-0 md:absolute md:top-[5%] md:right-[9%] flex flex-col items-start rotate-[2.5deg]">
          <p className="font-serif text-[15px] sm:text-[18px] text-[#F2E5D2]/70 mb-2">
            An image.
          </p>
          <OrdinaryImageFragment className="w-[205px] sm:w-[250px] md:w-[275px] aspect-[4/3.6]" />
        </div>

        {/* A headline. — mid-left */}
        <div className="interlude-piece interlude-item opacity-0 md:absolute md:top-[30%] md:left-[4%] flex flex-col items-start rotate-[-2deg]">
          <p className="font-serif text-[15px] sm:text-[18px] text-[#F2E5D2]/70 mb-2">
            A headline.
          </p>
          <OrdinaryHeadlineFragment className="w-fit max-w-full !px-6 !py-4 sm:!px-7 sm:!py-5" />
        </div>

        {/* A few reasons to choose. — lower-right */}
        <div className="interlude-piece interlude-item opacity-0 md:absolute md:bottom-[7%] md:right-[5%] flex flex-col items-start rotate-[-1.5deg]">
          <p className="font-serif text-[15px] sm:text-[18px] text-[#F2E5D2]/70 mb-2">
            A few reasons to choose.
          </p>
          <OrdinaryReasonsFragment className="w-fit max-w-full !px-6 !py-4 sm:!px-7 sm:!py-5" />
        </div>

        {/* A button. — lower-left */}
        <div className="interlude-piece interlude-item interlude-btn-wrap opacity-0 md:absolute md:bottom-[8%] md:left-[10%] flex flex-col items-center">
          <p className="font-serif text-[15px] sm:text-[18px] text-[#F2E5D2]/70 mb-3">
            A button.
          </p>
          <OrdinaryButtonFragment interactive className="justify-center" />
        </div>
      </div>
    </section>
  )
}
