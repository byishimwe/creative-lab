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
import {
  distortionEngine,
  getPaperFacetTransforms,
  getPaperSheetTransform,
} from '../distortionEngine'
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
  const facetRefs = useRef<(HTMLDivElement | null)[]>([])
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
            rootRef.current.style.transform = `perspective(1200px) scale(${sheet.scale.toFixed(4)}) rotateX(${sheet.rotateX.toFixed(2)}deg) rotateY(${sheet.rotateY.toFixed(2)}deg) rotateZ(${sheet.rotateZ.toFixed(2)}deg)`
            rootRef.current.style.clipPath = sheet.clipPath
          } else {
            rootRef.current.style.transform = ''
            rootRef.current.style.clipPath = ''
          }

          const facets = getPaperFacetTransforms(foldAmount)
          for (let i = 0; i < facets.length; i++) {
            const el = facetRefs.current[i]
            const t = facets[i]
            if (!el) continue
            el.style.opacity = (t.opacity * 0.45).toFixed(3)
            el.style.transform = `perspective(1200px) translate3d(${t.translateX.toFixed(2)}vw, ${t.translateY.toFixed(2)}vh, 0) rotateX(${t.rotateX.toFixed(2)}deg) rotateY(${t.rotateY.toFixed(2)}deg) rotateZ(${t.rotateZ.toFixed(2)}deg) scale(${t.scale.toFixed(4)})`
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

      {/* Scattered, multi-orientation specimen composition of all 5 authentic Ordinary fragments */}
      <div className="relative w-full max-w-[1100px] grid grid-cols-12 gap-3 sm:gap-5 items-center mb-6 sm:mb-9">
        <div className="interlude-piece interlude-item opacity-0 col-span-6 md:col-span-4 flex flex-col items-start -rotate-3 md:-translate-y-4 md:translate-x-4">
          <span className="block mb-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            01 · Name
          </span>
          <OrdinaryNameFragment className="!px-7 !py-3" />
        </div>

        <div className="interlude-piece interlude-item opacity-0 col-span-6 md:col-span-4 md:col-start-9 flex flex-col items-end rotate-[2.5deg] md:translate-y-3">
          <span className="block mb-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            05 · Action
          </span>
          <OrdinaryButtonFragment className="justify-end" />
        </div>

        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-6 rotate-[-1.8deg] md:-translate-x-2">
          <span className="block mb-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            02 · Headline
          </span>
          <OrdinaryHeadlineFragment className="w-full !py-4 sm:!py-6" />
        </div>

        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-5 md:col-start-8 rotate-[2.4deg] md:-translate-y-4">
          <span className="block mb-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            03 · Image
          </span>
          <OrdinaryImageFragment className="w-full aspect-[4/3] md:aspect-[4/3.6] max-h-[165px] md:max-h-[290px]" />
        </div>

        <div className="interlude-piece interlude-item opacity-0 col-span-12 md:col-span-7 md:col-start-3 rotate-[1.4deg] md:-translate-y-2">
          <span className="block mb-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E7B775]/55">
            04 · Reasons
          </span>
          <OrdinaryReasonsFragment className="w-full !py-3.5 sm:!py-5" />
        </div>
      </div>

      {/* Scroll-choreographed typographic beat leading into Monologue Two */}
      <div className="interlude-beat interlude-item opacity-0 relative z-10 flex flex-col items-center pb-2">
        <p className="font-serif italic text-[clamp(1.6rem,3.2vw,2.45rem)] tracking-[-0.01em] text-[#E7B775]">
          But what if...?
        </p>
      </div>

      {/* Unfolding paper facet overlays */}
      {!reducedMotion &&
        getPaperFacetTransforms(0).map((facet, idx) => (
          <div
            key={facet.id}
            ref={(el) => {
              facetRefs.current[idx] = el
            }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 will-change-transform"
            style={{
              clipPath: facet.clipPath,
              background: facet.gradient,
            }}
          />
        ))}
    </section>
  )
}
