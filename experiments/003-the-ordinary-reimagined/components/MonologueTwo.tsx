/**
 * MonologueTwo — Act 05: Another Possibility (Scenes 22–25)
 *
 * Driven by scroll progress (0..1) via a single paused GSAP timeline (zero React re-renders):
 * - Scene 22 (Q1): "What if we looked beyond the object?" -> Extraordinary lamp-in-environment crop
 * - Scene 23 (Q2): "What if we showed what its light creates?" -> Illuminated arch & warm glow crop
 * - Scene 24 (Q3): "What if the space around it became part of the presentation?" -> Broad spatial crop
 * - Scene 25 (Q4): "What if the product shaped the experience?" -> ALONE. ZERO visual answer.
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import extraordinaryLampHero from '../assets/extraordinary-lamp-hero.jpg'

interface MonologueTwoProps {
  /** Monologue 2 normalized progress ref (0..1), updated at 60fps by Act 2 orchestrator */
  progressRef: MutableRefObject<number>
  reducedMotion: boolean
}

export function MonologueTwo({ progressRef, reducedMotion }: MonologueTwoProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!rootRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })

      // === SCENE 22: Question 01 — Beyond the object (0.00 -> 0.25) ===
      tl.fromTo(
        '.m2-q1',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.06, ease: 'power3.out' },
        0.0
      )
        .fromTo(
          '.m2-frag-1',
          { opacity: 0, scale: 1.08, clipPath: 'inset(12% 8% 12% 8% round 14px)' },
          {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            duration: 0.09,
            ease: 'power3.out',
          },
          0.02
        )
        .to('.m2-frag-1 img', { scale: 1.04, duration: 0.14, ease: 'none' }, 0.06)
        .to(['.m2-q1', '.m2-frag-1'], { opacity: 0, y: -18, duration: 0.05 }, 0.21)

      // === SCENE 23: Question 02 — What its light creates (0.26 -> 0.51) ===
      tl.fromTo(
        '.m2-q2',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.06, ease: 'power3.out' },
        0.26
      )
        .fromTo(
          '.m2-frag-2',
          { opacity: 0, scale: 1.1, clipPath: 'inset(8% 16% 8% 16% round 14px)' },
          {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            duration: 0.09,
            ease: 'power3.out',
          },
          0.28
        )
        .to('.m2-frag-2 img', { scale: 1.06, duration: 0.14, ease: 'none' }, 0.32)
        .to(['.m2-q2', '.m2-frag-2'], { opacity: 0, y: -18, duration: 0.05 }, 0.47)

      // === SCENE 24: Question 03 — Space becomes part of the presentation (0.52 -> 0.76) ===
      tl.fromTo(
        '.m2-q3',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.06, ease: 'power3.out' },
        0.52
      )
        .fromTo(
          '.m2-frag-3',
          { opacity: 0, scale: 1.06, clipPath: 'inset(10% 6% 10% 6% round 14px)' },
          {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            duration: 0.09,
            ease: 'power3.out',
          },
          0.54
        )
        .to('.m2-frag-3 img', { scale: 1.03, duration: 0.14, ease: 'none' }, 0.58)
        .to(['.m2-q3', '.m2-frag-3'], { opacity: 0, y: -18, duration: 0.05 }, 0.72)

      // === SCENE 25: Question 04 — ALONE. Deliberately NO visual answer (0.78 -> 1.00) ===
      tl.fromTo(
        '.m2-q4',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.08, ease: 'power3.out' },
        0.78
      )
        // Deliberate quiet hold so the question breathes unanswered
        .to('.m2-q4', { opacity: 0, y: -14, duration: 0.05 }, 0.95)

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
    <div
      ref={rootRef}
      data-monologue-two
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden bg-[#14100D] text-[#F2E5D2]"
    >
      {/* Scene 22 — Question 01: Beyond the object */}
      <div className="absolute inset-0 flex flex-col md:flex-row items-center justify-center gap-7 md:gap-14 px-6 sm:px-12 lg:px-20">
        <div className="m2-q1 opacity-0 max-w-[20ch] text-center md:text-left">
          <p className="font-serif text-[clamp(2rem,4.4vw,3.85rem)] leading-[1.04] tracking-[-0.02em] text-[#F2E5D2]">
            What if we looked <span className="italic text-[#E7B775]">beyond</span> the object?
          </p>
        </div>
        <div className="m2-frag-1 opacity-0 w-[min(86vw,440px)] md:w-[min(44vw,520px)] aspect-[4/3] overflow-hidden rounded-[14px] border border-[#E7B775]/18 bg-[#120E0B] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
          <img
            src={extraordinaryLampHero}
            alt="Auren Table Lamp framed within its dark architectural arch"
            className="w-full h-full object-cover object-[72%_52%] scale-[1.15]"
          />
        </div>
      </div>

      {/* Scene 23 — Question 02: What its light creates (pure Light as Space illumination, no repeated lamp photo) */}
      <div className="absolute inset-0 flex flex-col md:flex-row-reverse items-center justify-center gap-7 md:gap-14 px-6 sm:px-12 lg:px-20">
        <div className="m2-q2 opacity-0 max-w-[20ch] text-center md:text-left">
          <p className="font-serif text-[clamp(2rem,4.4vw,3.85rem)] leading-[1.04] tracking-[-0.02em] text-[#F2E5D2]">
            What if we showed what its <span className="italic text-[#E7B775]">light</span> creates?
          </p>
        </div>
        <div
          aria-label="Warm amber illumination sculpted across a dark architectural surface"
          className="m2-frag-2 opacity-0 relative w-[min(86vw,440px)] md:w-[min(44vw,520px)] aspect-[4/3] overflow-hidden rounded-[14px] border border-[#E7B775]/22 bg-[#120E0B] shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
        >
          {/* Sculpted warm amber light wash */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 72% 85% at 68% 48%, rgba(235, 182, 112, 0.42) 0%, rgba(178, 116, 58, 0.18) 42%, rgba(18, 14, 11, 0.96) 78%)',
            }}
          />
          {/* Architectural curved light rim */}
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-10 w-[85%] h-[120%] rounded-full border-l-2 border-[#E7B775]/45"
            style={{
              boxShadow: '-18px 0 48px rgba(231, 183, 117, 0.28), inset 16px 0 36px rgba(231, 183, 117, 0.12)',
            }}
          />
        </div>
      </div>

      {/* Scene 24 — Question 03: Space becomes part of the presentation (authentic Extraordinary UI + spatial room) */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 sm:gap-8 px-6 sm:px-12 lg:px-20">
        <div className="m2-q3 opacity-0 max-w-[26ch] text-center">
          <p className="font-serif text-[clamp(1.85rem,4vw,3.45rem)] leading-[1.06] tracking-[-0.02em] text-[#F2E5D2]">
            What if the <span className="italic text-[#E7B775]">space around it</span> became part
            of the presentation?
          </p>
        </div>
        <div className="m2-frag-3 opacity-0 relative w-[min(90vw,780px)] aspect-[16/9] overflow-hidden rounded-[14px] border border-[#E7B775]/18 bg-[#120E0B] shadow-[0_36px_100px_rgba(0,0,0,0.7)]">
          <img
            src={extraordinaryLampHero}
            alt="Spatial relationship between the Auren Table Lamp, its warm glow, and surrounding architecture"
            className="w-full h-full object-cover object-[66%_58%]"
          />
          {/* Authentic Extraordinary left vignette + editorial fragment */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(94deg, rgba(16, 12, 9, 0.88) 0%, rgba(16, 12, 9, 0.58) 38%, rgba(16, 12, 9, 0.08) 70%)',
            }}
          />
          <div className="absolute inset-y-0 left-0 flex flex-col justify-center px-6 sm:px-10 max-w-[58%]">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#E7B775]/35 bg-[#1E1610]/70 text-[10px] font-medium tracking-[0.04em] text-[#F2E5D2]/90">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E7B775]" />
                Auren Table Lamp
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7B775] text-[#1C140F] text-[10px] font-semibold tracking-[0.04em]">
                50% Off
              </span>
            </div>
            <p className="font-serif text-[clamp(1.35rem,2.6vw,2.2rem)] leading-[1.02] tracking-[-0.02em] text-[#F2E5D2]">
              Give the moment <span className="italic text-[#E7B775]">its own light.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Scene 25 — Question 04: ALONE — Deliberately NO visual answer */}
      <div className="absolute inset-0 flex items-center justify-center px-6 sm:px-12 text-center">
        <p className="m2-q4 opacity-0 font-serif text-[clamp(2.25rem,5.4vw,4.8rem)] leading-[1.04] tracking-[-0.02em] text-[#F2E5D2] max-w-[20ch]">
          What if the product <span className="italic text-[#E7B775]">shaped</span> the experience?
        </p>
      </div>
    </div>
  )
}
