/**
 * MonologueTwo — Act 05: Another Possibility (Scenes 22–25)
 *
 * Director's Cut:
 * - Scene 22 (Q1, 0.00 -> 0.24): Tall architectural frame of the lamp in its dark niche
 * - Scene 23 (Q2, 0.24 -> 0.49): Borderless feathered crop of `extraordinary-lamp-hero.jpg`
 *   focused on the warm amber light wash (zero synthetic CSS gradient placeholder)
 * - Scene 24 (Q3, 0.49 -> 0.74): Near-full-bleed cinemascope spatial reveal uniting the room
 *   and authentic Extraordinary UI vignette
 * - Scene 25 (Q4, 0.74 -> 1.00): Pure #14100D darkness ALONE — zero image, zero glow, zero border,
 *   generous dwell pause + complete audio silence -> gentle amber bloom into ExtraordinaryWebsite
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import extraordinaryLampHero from '../assets/extraordinary-lamp-hero.jpg'
import { soundEngine } from '../soundEngine'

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

      // === SCENE 22: Question 01 — Beyond the object (0.00 -> 0.24) ===
      tl.fromTo(
        '.m2-q1',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.045, ease: 'power3.out' },
        0.0
      )
        .fromTo(
          '.m2-frag-1',
          { opacity: 0, clipPath: 'inset(14% 10% 14% 10% round 14px)' },
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            duration: 0.065,
            ease: 'power3.out',
          },
          0.015
        )
        .fromTo('.m2-frag-1 img', { scale: 1.24 }, { scale: 1.12, duration: 0.17, ease: 'none' }, 0.02)
        .to(['.m2-q1', '.m2-frag-1'], { opacity: 0, y: -16, duration: 0.04 }, 0.2)

      // === SCENE 23: Question 02 — What its light creates (0.24 -> 0.49) ===
      // Borderless feathered crop of extraordinary-lamp-hero.jpg focused on the warm amber light wash
      tl.fromTo(
        '.m2-q2',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.045, ease: 'power3.out' },
        0.245
      )
        .fromTo(
          '.m2-frag-2',
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.075, ease: 'power3.out' },
          0.26
        )
        .fromTo('.m2-frag-2 img', { scale: 1.65 }, { scale: 1.48, duration: 0.17, ease: 'none' }, 0.265)
        .to(['.m2-q2', '.m2-frag-2'], { opacity: 0, y: -16, duration: 0.04 }, 0.45)

      // === SCENE 24: Question 03 — Space becomes part of the presentation (0.49 -> 0.74) ===
      tl.fromTo(
        '.m2-q3',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.045, ease: 'power3.out' },
        0.495
      )
        .fromTo(
          '.m2-frag-3',
          { opacity: 0, clipPath: 'inset(8% 4% 8% 4% round 14px)' },
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            duration: 0.07,
            ease: 'power3.out',
          },
          0.51
        )
        .fromTo('.m2-frag-3 img', { scale: 1.07 }, { scale: 1.0, duration: 0.17, ease: 'none' }, 0.515)
        .to(['.m2-q3', '.m2-frag-3'], { opacity: 0, y: -16, duration: 0.04 }, 0.695)

      // === SCENE 25: Question 04 — ALONE in pure darkness (0.74 -> 1.00) ===
      tl.fromTo(
        '.m2-q4',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.055, ease: 'power3.out' },
        0.745
      )
        // Generous dark hold (0.80 -> 0.93) before fading out into the Light as Space bloom
        .to('.m2-q4', { opacity: 0, y: -10, duration: 0.045 }, 0.93)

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

        // Complete audio silence during Question 04 (Scene 25)
        soundEngine.updateState('monologue2', 0, clamped >= 0.74)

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
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden text-[#F2E5D2]"
    >
      {/* Scene 22 — Question 01: Tall architectural niche frame */}
      <div className="absolute inset-0 flex flex-col md:flex-row items-center justify-center gap-7 md:gap-14 px-6 sm:px-12 lg:px-20">
        <div className="m2-q1 opacity-0 max-w-[20ch] text-center md:text-left">
          <p className="font-serif text-[clamp(2rem,4.4vw,3.85rem)] leading-[1.04] tracking-[-0.02em] text-[#F2E5D2]">
            What if we looked <span className="italic text-[#E7B775]">beyond</span> the object?
          </p>
        </div>
        <div className="m2-frag-1 opacity-0 w-[min(78vw,360px)] md:w-[min(36vw,430px)] aspect-[4/4.6] overflow-hidden rounded-[14px] border border-[#E7B775]/18 bg-[#120E0B] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
          <img
            src={extraordinaryLampHero}
            alt="Auren Table Lamp framed within its dark architectural arch"
            className="w-full h-full object-cover object-[72%_54%]"
          />
        </div>
      </div>

      {/* Scene 23 — Question 02: Borderless feathered crop of the authentic warm amber light wash */}
      <div className="absolute inset-0 flex flex-col md:flex-row-reverse items-center justify-center gap-7 md:gap-12 px-6 sm:px-12 lg:px-20">
        <div className="m2-q2 opacity-0 max-w-[20ch] text-center md:text-left">
          <p className="font-serif text-[clamp(2rem,4.4vw,3.85rem)] leading-[1.04] tracking-[-0.02em] text-[#F2E5D2]">
            What if we showed what its <span className="italic text-[#E7B775]">light</span> creates?
          </p>
        </div>
        <div
          className="m2-frag-2 opacity-0 w-[min(92vw,540px)] md:w-[min(52vw,660px)] aspect-[16/10] overflow-hidden"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 74% 72% at 50% 50%, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 98%)',
            maskImage:
              'radial-gradient(ellipse 74% 72% at 50% 50%, rgba(0,0,0,1) 42%, rgba(0,0,0,0) 98%)',
          }}
        >
          <img
            src={extraordinaryLampHero}
            alt="Warm amber illumination sculpted across the architectural arch"
            className="w-full h-full object-cover object-[94%_44%]"
          />
        </div>
      </div>

      {/* Scene 24 — Question 03: True full-bleed cinemascope spatial breakout */}
      <div className="absolute inset-0">
        <div className="m2-frag-3 opacity-0 absolute inset-0 w-full h-full overflow-hidden">
          <img
            src={extraordinaryLampHero}
            alt="Spatial relationship between the Auren Table Lamp, its warm glow, and surrounding architecture"
            className="w-full h-full object-cover object-[70%_58%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(20, 16, 13, 0.72) 0%, rgba(20, 16, 13, 0.16) 35%, rgba(20, 16, 13, 0.25) 72%, rgba(20, 16, 13, 0.85) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(94deg, rgba(16, 12, 9, 0.88) 0%, rgba(16, 12, 9, 0.52) 38%, rgba(16, 12, 9, 0.08) 70%)',
            }}
          />
          {/* Authentic Extraordinary UI vignette in left spatial zone */}
          <div className="absolute inset-y-0 left-0 flex flex-col justify-end pb-14 sm:pb-20 px-6 sm:px-14 lg:px-20 max-w-[60ch]">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#E7B775]/35 bg-[#1E1610]/70 text-[10px] font-medium tracking-[0.04em] text-[#F2E5D2]/90">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E7B775]" />
                Auren Table Lamp
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7B775] text-[#1C140F] text-[10px] font-semibold tracking-[0.04em]">
                50% Off
              </span>
            </div>
            <p className="font-serif text-[clamp(1.45rem,2.8vw,2.5rem)] leading-[1.02] tracking-[-0.02em] text-[#F2E5D2]">
              Give the moment <span className="italic text-[#E7B775]">its own light.</span>
            </p>
          </div>
        </div>

        <div className="m2-q3 opacity-0 relative z-10 pt-14 sm:pt-20 px-6 sm:px-14 lg:px-20 max-w-[26ch]">
          <p className="font-serif text-[clamp(1.9rem,4vw,3.45rem)] leading-[1.06] tracking-[-0.02em] text-[#F2E5D2] drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
            What if the <span className="italic text-[#E7B775]">space around it</span> became part
            of the presentation?
          </p>
        </div>
      </div>

      {/* Scene 25 — Question 04: ALONE in total darkness — Deliberately NO visual answer */}
      <div className="absolute inset-0 flex items-center justify-center px-6 sm:px-12 text-center bg-[#14100D]/0">
        <p className="m2-q4 opacity-0 font-serif text-[clamp(2.25rem,5.4vw,4.8rem)] leading-[1.04] tracking-[-0.02em] text-[#F2E5D2] max-w-[20ch]">
          What if the product <span className="italic text-[#E7B775]">shaped</span> the experience?
        </p>
      </div>
    </div>
  )
}
