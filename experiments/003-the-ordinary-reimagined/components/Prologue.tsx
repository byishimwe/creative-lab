/**
 * Prologue — Moment 01: The Familiar Language (Consistent Dark Atmosphere)
 *
 * Ubisoft / Assassin's Creed–inspired cinematic storytelling expressed through
 * familiar commercial website components: deliberate framing, masked cut-ins,
 * clean cut-outs, 2.5D scale shifts, and a close-up reveal of the 2.5D Auren Table Lamp.
 *
 * Uses gsap.context() for leak-free cleanup. Never reveals the upcoming distortion.
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { AurenLamp } from './AurenLamp'

export function Prologue() {
  const rootRef = useRef<HTMLDivElement>(null)
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const setPrologueBeat = useExperienceStore((s) => s.setPrologueBeat)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setPrologueBeat('complete')
          transitionTo('reset')
        },
      })

      if (reducedMotion) {
        tl.call(() => setPrologueBeat('brand'))
          .fromTo('.beat-brand', { opacity: 0 }, { opacity: 1, duration: 0.4 })
          .to('.beat-brand', { opacity: 0, duration: 0.3 }, '+=0.9')
          .call(() => setPrologueBeat('promise'))
          .fromTo('.beat-promise', { opacity: 0 }, { opacity: 1, duration: 0.4 })
          .to('.beat-promise', { opacity: 0, duration: 0.3 }, '+=1.3')
          .call(() => setPrologueBeat('explanation'))
          .fromTo('.beat-explanation', { opacity: 0 }, { opacity: 1, duration: 0.4 })
          .to('.beat-explanation', { opacity: 0, duration: 0.3 }, '+=1.3')
          .call(() => setPrologueBeat('object'))
          .fromTo('.beat-object', { opacity: 0 }, { opacity: 1, duration: 0.45 })
          .to('.beat-object', { opacity: 0, duration: 0.4 }, '+=1.4')
          .call(() => setPrologueBeat('attributes'))
          .fromTo('.beat-attributes', { opacity: 0 }, { opacity: 1, duration: 0.4 })
          .to('.beat-attributes', { opacity: 0, duration: 0.3 }, '+=1.3')
          .call(() => setPrologueBeat('closing'))
          .fromTo('.beat-closing', { opacity: 0 }, { opacity: 1, duration: 0.4 })
          .to('.beat-closing', { opacity: 0, duration: 0.3 }, '+=1.2')
        return
      }

      // === BEAT 01: THE NAME (tightly framed top-left editorial cut-in) ===
      tl.addLabel('brand')
        .call(() => setPrologueBeat('brand'))
        .fromTo(
          '.beat-brand',
          { opacity: 0, x: -18, letterSpacing: '0.52em' },
          { opacity: 1, x: 0, letterSpacing: '0.36em', duration: 0.95, ease: 'power3.out' }
        )
        .to('.beat-brand', { opacity: 0, y: -12, duration: 0.45, ease: 'power3.in' }, '+=0.75')

      // === BEAT 02: THE PROMISE (asymmetric left-framed display typography) ===
      tl.addLabel('promise', '+=0.15')
        .call(() => setPrologueBeat('promise'))
        .set('.beat-promise', { opacity: 1 })
        .fromTo(
          '.promise-eyebrow',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }
        )
        .fromTo(
          '.promise-line',
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.95, ease: 'power4.out', stagger: 0.1 },
          '-=0.35'
        )
        .to('.beat-promise', { opacity: 0, y: -22, duration: 0.5, ease: 'power3.in' }, '+=1.15')

      // === BEAT 03: THE EXPLANATION (right-framed against subtle warm architectural light) ===
      tl.addLabel('explanation', '+=0.15')
        .call(() => setPrologueBeat('explanation'))
        .set('.beat-explanation', { opacity: 1 })
        .fromTo(
          '.prologue-light-shaft',
          { opacity: 0, xPercent: -6 },
          { opacity: 1, xPercent: 0, duration: 1.1, ease: 'power2.out' }
        )
        .fromTo(
          '.explain-line',
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, ease: 'power3.out', stagger: 0.14 },
          '-=0.8'
        )
        .to(
          '.beat-explanation',
          { opacity: 0, x: 24, duration: 0.48, ease: 'power3.in' },
          '+=1.2'
        )

      // === BEAT 04: THE OBJECT (cinematic 2.5D close-up cut-in of the Auren Table Lamp) ===
      tl.addLabel('object', '+=0.1')
        .call(() => setPrologueBeat('object'))
        .set('.beat-object', { opacity: 1 })
        .fromTo(
          '.prologue-lamp-frame',
          { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.16, y: 24 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1.04,
            y: 0,
            duration: 1.0,
            ease: 'power4.inOut',
          }
        )
        .to('.prologue-lamp-frame', { scale: 1.0, duration: 1.55, ease: 'power1.out' })
        .to('.prologue-lamp-frame', {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.7,
          ease: 'power4.inOut',
        })
        .set('.beat-object', { opacity: 0 })

      // === BEAT 05: ATTRIBUTES & COMMERCIAL CTA (isolated website components) ===
      tl.addLabel('attributes', '+=0.12')
        .call(() => setPrologueBeat('attributes'))
        .set('.beat-attributes', { opacity: 1 })
        .fromTo(
          '.attr-item',
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.72, ease: 'power3.out', stagger: 0.12 }
        )
        .fromTo(
          '.prologue-cta',
          { opacity: 0, y: 18, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' },
          '-=0.25'
        )
        .to(
          '.beat-attributes',
          { opacity: 0, scale: 0.97, duration: 0.48, ease: 'power3.in' },
          '+=1.25'
        )

      // === BEAT 06: CLOSING LINE ("You know how this goes.") ===
      tl.addLabel('closing', '+=0.2')
        .call(() => setPrologueBeat('closing'))
        .set('.beat-closing', { opacity: 1 })
        .fromTo(
          '.closing-line',
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', stagger: 0.12 }
        )
        .to('.prologue-light-shaft', { opacity: 0, duration: 0.55, ease: 'power2.in' }, '+=1.35')
        .to('.beat-closing', { opacity: 0, y: -14, duration: 0.45, ease: 'power3.in' }, '<')
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [transitionTo, setPrologueBeat, reducedMotion])

  return (
    <section
      ref={rootRef}
      aria-label="Introduction"
      className="fixed inset-0 z-20 overflow-hidden select-none pointer-events-none text-[#F2E5D2]"
    >
      {/* Subtle warm directional shadow band */}
      <div
        className="prologue-light-shaft opacity-0 absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(122deg, rgba(231, 183, 117, 0.08) 0%, rgba(231, 183, 117, 0.02) 32%, rgba(20, 16, 13, 0) 52%, rgba(231, 183, 117, 0.06) 80%, rgba(20, 16, 13, 0) 100%)',
        }}
      />

      {/* Beat 01 — Brand Wordmark (top-left framing) */}
      <div className="beat-brand opacity-0 absolute top-10 left-8 md:top-14 md:left-16">
        <span className="text-xs md:text-sm font-semibold tracking-[0.36em] uppercase text-[#F2E5D2]">
          AUREN
        </span>
      </div>

      {/* Beat 02 — The Promise (asymmetric left editorial framing) */}
      <div className="beat-promise opacity-0 absolute inset-0 flex items-center px-8 md:px-20 lg:px-28">
        <div className="max-w-3xl">
          <p className="promise-eyebrow text-sm md:text-base font-medium tracking-[0.06em] text-[#C8B8A5] mb-5">
            A familiar object.
          </p>
          <h1 className="font-serif text-[clamp(3rem,7.2vw,6.4rem)] leading-[0.96] tracking-[-0.02em] text-[#F2E5D2]">
            <span className="block overflow-hidden pb-1">
              <span className="promise-line block">A lamp for</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="promise-line block">everyday living.</span>
            </span>
          </h1>
        </div>
      </div>

      {/* Beat 03 — The Explanation (right-weighted framing) */}
      <div className="beat-explanation opacity-0 absolute inset-0 flex items-center justify-end px-8 md:px-20 lg:px-28">
        <div className="max-w-xl text-left">
          <p className="font-serif text-[clamp(2.25rem,5vw,4.35rem)] leading-[1.08] tracking-[-0.015em] text-[#F2E5D2]">
            <span className="block overflow-hidden pb-1">
              <span className="explain-line block">Warm light.</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="explain-line block">A simple purpose.</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="explain-line block">A place in the home.</span>
            </span>
          </p>
        </div>
      </div>

      {/* Beat 04 — The Object (2.5D close-up cut-in of the Auren Table Lamp) */}
      <div className="beat-object opacity-0 absolute inset-0 flex items-center justify-center px-6">
        <div className="prologue-lamp-frame relative w-[min(96vw,720px)] py-12 flex items-center justify-center">
          <AurenLamp className="w-[min(76vw,410px)] aspect-[420/520]" glowIntensity={1.1} />
        </div>
      </div>

      {/* Beat 05 — Attributes + Familiar Commercial CTA */}
      <div className="beat-attributes opacity-0 absolute inset-0 flex flex-col items-center justify-center px-6">
        <div className="grid grid-cols-3 gap-6 sm:gap-14 md:gap-20 mb-14 max-w-2xl w-full">
          <div className="attr-item flex flex-col items-center text-center gap-3.5">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E7B775"
              strokeWidth="1.3"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
            </svg>
            <span className="text-xs sm:text-sm font-medium text-[#F2E5D2]/90 leading-snug">
              Warm illumination.
            </span>
          </div>

          <div className="attr-item flex flex-col items-center text-center gap-3.5">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E7B775"
              strokeWidth="1.3"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 3v8" />
              <path d="M6.8 6.8a7.5 7.5 0 1 0 10.4 0" />
            </svg>
            <span className="text-xs sm:text-sm font-medium text-[#F2E5D2]/90 leading-snug">
              Simple operation.
            </span>
          </div>

          <div className="attr-item flex flex-col items-center text-center gap-3.5">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E7B775"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9.5Z" />
              <path d="M9.5 21v-6h5v6" />
            </svg>
            <span className="text-xs sm:text-sm font-medium text-[#F2E5D2]/90 leading-snug">
              Everyday use.
            </span>
          </div>
        </div>

        <div className="prologue-cta inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#F2E5D2] text-[#29231F] text-sm font-medium tracking-[0.04em]">
          <span>Discover Auren</span>
          <span aria-hidden="true">→</span>
        </div>
      </div>

      {/* Beat 06 — Closing Line */}
      <div className="beat-closing opacity-0 absolute inset-0 flex items-center justify-center px-8 text-center">
        <p className="font-serif text-[clamp(2.5rem,5.8vw,4.9rem)] leading-[1.04] tracking-[-0.02em] text-[#F2E5D2]">
          <span className="block overflow-hidden pb-2">
            <span className="closing-line block">You know</span>
          </span>
          <span className="block overflow-hidden pb-3">
            <span className="closing-line block">how this goes.</span>
          </span>
        </p>
      </div>
    </section>
  )
}
