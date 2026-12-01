/**
 * The Question — Moment 03 (Consistent Dark Atmosphere)
 *
 * Isolated approved question ("What if there was another way?")
 * against the quiet deep-umber field, followed by a subtle warm
 * amber halo emergence that bridges into the conventional AUREN website.
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

export function Question() {
  const rootRef = useRef<HTMLDivElement>(null)
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          transitionTo('conventional')
        },
      })

      if (reducedMotion) {
        tl.fromTo('.question-wrap', { opacity: 0 }, { opacity: 1, duration: 0.45 })
          .to('.question-wrap', { opacity: 0, duration: 0.45 }, '+=1.8')
          .to('.question-bg', { opacity: 0, duration: 0.45 }, '<')
        return
      }

      tl.fromTo(
        '.question-line',
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.05, ease: 'power4.out', stagger: 0.14 }
      )
        .fromTo(
          '.question-halo',
          { opacity: 0, scale: 0.78 },
          { opacity: 1, scale: 1.05, duration: 1.45, ease: 'power2.out' },
          '+=0.85'
        )
        .to(
          '.question-wrap',
          { opacity: 0, y: -16, duration: 0.65, ease: 'power3.in' },
          '+=0.35'
        )
        .to(
          '.question-bg',
          { opacity: 0, duration: 0.75, ease: 'power2.inOut' },
          '-=0.35'
        )
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [transitionTo, reducedMotion])

  return (
    <section
      ref={rootRef}
      aria-label="Central question"
      className="fixed inset-0 z-20 flex items-center justify-center overflow-hidden select-none pointer-events-none"
    >
      <div className="question-bg absolute inset-0 bg-[#14100D]">
        {/* Soft warm amber halo emerging behind the question */}
        <div
          className="question-halo opacity-0 absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(231, 183, 117, 0.24) 0%, rgba(164, 112, 62, 0.1) 36%, rgba(48, 35, 27, 0.05) 64%, rgba(20, 16, 13, 0) 100%)',
          }}
        />
      </div>

      <div className="question-wrap relative z-10 max-w-4xl px-8 text-center">
        <h2 className="font-serif text-[clamp(2.6rem,6.4vw,5.4rem)] leading-[1.02] tracking-[-0.02em] text-[#F2E5D2]">
          <span className="block overflow-hidden pb-2">
            <span className="question-line block">What if there was</span>
          </span>
          <span className="block overflow-hidden pb-3">
            <span className="question-line block">another way?</span>
          </span>
        </h2>
      </div>
    </section>
  )
}
