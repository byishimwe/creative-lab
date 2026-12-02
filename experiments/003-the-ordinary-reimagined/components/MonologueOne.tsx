/**
 * MonologueOne — Act 01: The Familiar Formula (Scenes 01–14)
 *
 * Driven by scroll progress (0..1) via a single paused GSAP timeline (zero React re-renders):
 * - Part A (Scenes 01–03): Product Individuality — 3 unbranded everyday objects
 *   (Ceramic Cup, Mechanical Watch, Over-Ear Headphones) across Character, Purpose, and Place.
 * - Part B (Scenes 04–09): The Familiar Presentation — authentic isolated fragments
 *   from ConventionalWebsite.tsx (Name, Headline, Image, Reasons, Button).
 * - Part C (Scenes 10–14): Visual callback returning to the exact opening imagery,
 *   choreographed into a standardized identical template grid -> "The product changes. The formula stays."
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import ceramicCharacter from '../assets/editorial-ceramic-character.jpg'
import ceramicPurpose from '../assets/editorial-ceramic-purpose.jpg'
import ceramicPlace from '../assets/editorial-ceramic-place.jpg'
import watchCharacter from '../assets/editorial-watch-character.jpg'
import watchPurpose from '../assets/editorial-watch-purpose.jpg'
import watchPlace from '../assets/editorial-watch-place.jpg'
import headphonesCharacter from '../assets/editorial-headphones-character.jpg'
import headphonesPurpose from '../assets/editorial-headphones-purpose.jpg'
import headphonesPlace from '../assets/editorial-headphones-place.jpg'
import {
  OrdinaryButtonFragment,
  OrdinaryHeadlineFragment,
  OrdinaryImageFragment,
  OrdinaryNameFragment,
  OrdinaryReasonsFragment,
} from './OrdinaryFragments'

interface MonologueOneProps {
  /** Monologue 1 normalized progress ref (0..1), updated at 60fps by Act 1 orchestrator */
  progressRef: MutableRefObject<number>
  reducedMotion: boolean
}

export function MonologueOne({ progressRef, reducedMotion }: MonologueOneProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!rootRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })

      // Subtle scroll cue visible only at the very start
      tl.fromTo('.m1-scroll-cue', { opacity: 0.7 }, { opacity: 0, duration: 0.03 }, 0.01)

      // ================================================================
      // PART A — PRODUCT INDIVIDUALITY (0.00 -> 0.32)
      // ================================================================

      // Scene 01 — Character (0.00 -> 0.11)
      tl.fromTo(
        '.m1-s1-copy',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.03, ease: 'power3.out' },
        0.0
      )
        .fromTo(
          '.m1-s1-card-1',
          { opacity: 0, y: 36, scale: 1.05, clipPath: 'inset(12% 0% 12% 0% round 10px)' },
          { opacity: 1, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 0.045 },
          0.01
        )
        .fromTo(
          '.m1-s1-card-2',
          { opacity: 0, y: -28, scale: 1.06, clipPath: 'inset(10% 0% 10% 0% round 10px)' },
          { opacity: 1, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 0.045 },
          0.02
        )
        .fromTo(
          '.m1-s1-card-3',
          { opacity: 0, y: 30, scale: 1.05, clipPath: 'inset(14% 0% 14% 0% round 10px)' },
          { opacity: 1, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 0.045 },
          0.03
        )
        .to('.m1-s1', { opacity: 0, y: -16, duration: 0.028 }, 0.088)

      // Scene 02 — Purpose (0.11 -> 0.21)
      tl.fromTo(
        '.m1-s2-copy',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.03, ease: 'power3.out' },
        0.11
      )
        .fromTo(
          '.m1-s2-card',
          { opacity: 0, y: 26, scale: 1.04 },
          { opacity: 1, y: 0, scale: 1, duration: 0.042, stagger: 0.012 },
          0.118
        )
        .to('.m1-s2', { opacity: 0, y: -16, duration: 0.028 }, 0.19)

      // Scene 03 — Everyday Place (0.21 -> 0.31)
      tl.fromTo(
        '.m1-s3-copy',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.03, ease: 'power3.out' },
        0.21
      )
        .fromTo(
          '.m1-s3-card',
          { opacity: 0, y: 24, scale: 1.04 },
          { opacity: 1, y: 0, scale: 1, duration: 0.042, stagger: 0.012 },
          0.218
        )
        .to('.m1-s3', { opacity: 0, y: -16, duration: 0.028 }, 0.29)

      // ================================================================
      // PART B — THE FAMILIAR PRESENTATION (0.31 -> 0.69)
      // ================================================================

      // Scene 04 — The Observation (0.31 -> 0.39)
      tl.fromTo(
        '.m1-s4',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.032, ease: 'power3.out' },
        0.315
      ).to('.m1-s4', { opacity: 0, y: -16, duration: 0.025 }, 0.37)

      // Scene 05 — A name (0.39 -> 0.45)
      tl.fromTo(
        '.m1-s5',
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.026, ease: 'power3.out' },
        0.392
      ).to('.m1-s5', { opacity: 0, y: -18, scale: 0.98, duration: 0.022 }, 0.434)

      // Scene 06 — A headline (0.45 -> 0.51)
      tl.fromTo(
        '.m1-s6',
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.026, ease: 'power3.out' },
        0.452
      ).to('.m1-s6', { opacity: 0, y: -18, scale: 0.98, duration: 0.022 }, 0.494)

      // Scene 07 — An image (0.51 -> 0.57)
      tl.fromTo(
        '.m1-s7',
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.026, ease: 'power3.out' },
        0.512
      ).to('.m1-s7', { opacity: 0, y: -18, scale: 0.98, duration: 0.022 }, 0.554)

      // Scene 08 — A few reasons to choose (0.57 -> 0.63)
      tl.fromTo(
        '.m1-s8',
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.026, ease: 'power3.out' },
        0.572
      ).to('.m1-s8', { opacity: 0, y: -18, scale: 0.98, duration: 0.022 }, 0.614)

      // Scene 09 — A button (0.63 -> 0.69)
      tl.fromTo(
        '.m1-s9',
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.026, ease: 'power3.out' },
        0.632
      ).to('.m1-s9', { opacity: 0, y: -18, scale: 0.98, duration: 0.022 }, 0.674)

      // ================================================================
      // PART C — RETURN TO OPENING VISUALS IN STANDARDIZED FORMULA (0.69 -> 1.00)
      // ================================================================

      // Standardized template callback container enters with staggered offset,
      // then snaps into identical rigid formula cards
      tl.fromTo(
        '.m1-callback-grid',
        { opacity: 0 },
        { opacity: 1, duration: 0.03 },
        0.695
      )
        .fromTo(
          '.m1-cb-card-1',
          { y: -26, rotate: -1.8, scale: 0.95 },
          { y: 0, rotate: 0, scale: 1, duration: 0.07, ease: 'power3.out' },
          0.7
        )
        .fromTo(
          '.m1-cb-card-2',
          { y: 28, rotate: 1.4, scale: 1.04 },
          { y: 0, rotate: 0, scale: 1, duration: 0.07, ease: 'power3.out' },
          0.705
        )
        .fromTo(
          '.m1-cb-card-3',
          { y: -20, rotate: 1.8, scale: 0.94 },
          { y: 0, rotate: 0, scale: 1, duration: 0.07, ease: 'power3.out' },
          0.71
        )
        // Reveal uniform template UI chrome (identical bars & buttons) under every product
        .fromTo(
          '.m1-cb-chrome',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.045, stagger: 0.008 },
          0.75
        )

      // Scene 10 — It's familiar.
      tl.fromTo('.m1-s10-copy', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.022 }, 0.7)
        .to('.m1-s10-copy', { opacity: 0, y: -10, duration: 0.018 }, 0.742)

      // Scene 11 — It works.
      tl.fromTo('.m1-s11-copy', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.022 }, 0.758)
        .to('.m1-s11-copy', { opacity: 0, y: -10, duration: 0.018 }, 0.798)

      // Scene 12 — It helps us understand and choose.
      tl.fromTo('.m1-s12-copy', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.022 }, 0.812)
        .to('.m1-s12-copy', { opacity: 0, y: -10, duration: 0.018 }, 0.854)

      // Scene 13 — When the same presentation is used for everything...
      tl.fromTo('.m1-s13-copy', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.024 }, 0.866)
        .to('.m1-callback-grid', { opacity: 0.25, scale: 0.96, duration: 0.04 }, 0.875)
        .to(['.m1-s13-copy', '.m1-callback-grid'], { opacity: 0, duration: 0.024 }, 0.912)

      // Scene 14 — The product changes. The formula stays. (0.92 -> 1.00)
      tl.fromTo(
        '.m1-s14',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.032, ease: 'power3.out' },
        0.925
      ).to('.m1-s14', { opacity: 0, y: -12, duration: 0.022 }, 0.978)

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
      data-monologue-one
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden bg-[#14100D] text-[#F2E5D2]"
    >
      {/* Subtle scroll invitation at start of Monologue One */}
      <div className="m1-scroll-cue absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#F2E5D2]/50">
        <span>Scroll</span>
        <span className="h-6 w-[1px] bg-gradient-to-b from-[#E7B775]/70 to-transparent" />
      </div>

      {/* === SCENE 01: Character === */}
      <div className="m1-s1 absolute inset-0 flex flex-col items-center justify-center px-6 sm:px-12">
        <p className="m1-s1-copy opacity-0 font-serif text-[clamp(2rem,4.6vw,3.95rem)] leading-[1.05] tracking-[-0.02em] text-center mb-8 sm:mb-10 max-w-[20ch]">
          Every product has its own <span className="italic text-[#E7B775]">character.</span>
        </p>
        <div className="w-full max-w-[1040px] grid grid-cols-12 gap-3 sm:gap-5 items-end">
          <div className="m1-s1-card-1 opacity-0 col-span-5 md:col-span-4 aspect-[4/3] overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={ceramicCharacter} alt="Sculptural stoneware coffee cup" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s1-card-2 opacity-0 col-span-7 md:col-span-4 aspect-[4/4.2] md:-translate-y-4 overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={watchCharacter} alt="Minimalist mechanical wristwatch" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s1-card-3 opacity-0 hidden md:block md:col-span-4 aspect-[4/3] overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={headphonesCharacter} alt="Anodized aluminum over-ear headphones" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* === SCENE 02: Purpose === */}
      <div className="m1-s2 absolute inset-0 flex flex-col items-center justify-center px-6 sm:px-12">
        <p className="m1-s2-copy opacity-0 font-serif text-[clamp(2rem,4.6vw,3.95rem)] leading-[1.05] tracking-[-0.02em] text-center mb-8 sm:mb-10">
          Its own <span className="italic text-[#E7B775]">purpose.</span>
        </p>
        <div className="w-full max-w-[1040px] grid grid-cols-12 gap-3 sm:gap-5 items-center">
          <div className="m1-s2-card opacity-0 col-span-6 md:col-span-4 aspect-[4/3] overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={ceramicPurpose} alt="Pouring warm coffee into a stoneware cup" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s2-card opacity-0 col-span-6 md:col-span-4 aspect-[4/3] md:translate-y-5 overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={watchPurpose} alt="Winding a mechanical wristwatch" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s2-card opacity-0 hidden md:block md:col-span-4 aspect-[4/3] md:-translate-y-3 overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={headphonesPurpose} alt="Putting on minimalist over-ear headphones" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* === SCENE 03: Everyday Place === */}
      <div className="m1-s3 absolute inset-0 flex flex-col items-center justify-center px-6 sm:px-12">
        <p className="m1-s3-copy opacity-0 font-serif text-[clamp(2rem,4.6vw,3.95rem)] leading-[1.05] tracking-[-0.02em] text-center mb-8 sm:mb-10">
          Its own <span className="italic text-[#E7B775]">place</span> in our lives.
        </p>
        <div className="w-full max-w-[1040px] grid grid-cols-12 gap-3 sm:gap-5 items-center">
          <div className="m1-s3-card opacity-0 col-span-6 md:col-span-4 aspect-[4/3] md:-translate-y-3 overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={ceramicPlace} alt="Ceramic cup on a sunlit kitchen counter" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s3-card opacity-0 col-span-6 md:col-span-4 aspect-[4/3] overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={watchPlace} alt="Mechanical watch on a walnut bedside table" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s3-card opacity-0 hidden md:block md:col-span-4 aspect-[4/3] md:translate-y-4 overflow-hidden rounded-[10px] border border-[#F2E5D2]/10 bg-[#1B1511]">
            <img src={headphonesPlace} alt="Over-ear headphones on a walnut study desk" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* === SCENE 04: The Observation === */}
      <div className="m1-s4 opacity-0 absolute inset-0 flex items-center justify-center px-6 sm:px-12 text-center">
        <p className="font-serif text-[clamp(2.15rem,5vw,4.35rem)] leading-[1.05] tracking-[-0.02em] text-[#F2E5D2] max-w-[20ch]">
          Yet online, we often introduce them in{' '}
          <span className="italic text-[#E7B775]">much the same way.</span>
        </p>
      </div>

      {/* === SCENE 05: A name === */}
      <div className="m1-s5 opacity-0 absolute inset-0 flex flex-col items-center justify-center gap-6 px-6">
        <p className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] text-[#F2E5D2]/85">A name.</p>
        <OrdinaryNameFragment className="w-full max-w-[560px]" />
      </div>

      {/* === SCENE 06: A headline === */}
      <div className="m1-s6 opacity-0 absolute inset-0 flex flex-col items-center justify-center gap-6 px-6">
        <p className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] text-[#F2E5D2]/85">A headline.</p>
        <OrdinaryHeadlineFragment className="w-full max-w-[600px]" />
      </div>

      {/* === SCENE 07: An image === */}
      <div className="m1-s7 opacity-0 absolute inset-0 flex flex-col items-center justify-center gap-6 px-6">
        <p className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] text-[#F2E5D2]/85">An image.</p>
        <OrdinaryImageFragment className="w-[min(86vw,480px)] aspect-[4/3.6]" />
      </div>

      {/* === SCENE 08: A few reasons to choose === */}
      <div className="m1-s8 opacity-0 absolute inset-0 flex flex-col items-center justify-center gap-6 px-6">
        <p className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] text-[#F2E5D2]/85">
          A few reasons to choose.
        </p>
        <OrdinaryReasonsFragment className="w-full max-w-[540px]" />
      </div>

      {/* === SCENE 09: A button === */}
      <div className="m1-s9 opacity-0 absolute inset-0 flex flex-col items-center justify-center gap-6 px-6">
        <p className="font-serif text-[clamp(1.6rem,3vw,2.4rem)] text-[#F2E5D2]/85">A button.</p>
        <OrdinaryButtonFragment />
      </div>

      {/* === PART C: Standardized Callback Grid (Scenes 10–13) === */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 sm:px-12">
        {/* Stacked narrative lines above the standardized grid */}
        <div className="relative h-20 sm:h-24 w-full max-w-[760px] mb-5 sm:mb-7 flex items-center justify-center text-center">
          <p className="m1-s10-copy opacity-0 absolute font-serif text-[clamp(1.9rem,4vw,3.3rem)] text-[#F2E5D2]">
            It&apos;s familiar.
          </p>
          <p className="m1-s11-copy opacity-0 absolute font-serif text-[clamp(1.9rem,4vw,3.3rem)] text-[#F2E5D2]">
            It works.
          </p>
          <p className="m1-s12-copy opacity-0 absolute font-serif text-[clamp(1.75rem,3.6vw,3rem)] text-[#F2E5D2]">
            It helps us understand and choose.
          </p>
          <p className="m1-s13-copy opacity-0 absolute font-serif text-[clamp(1.45rem,3vw,2.55rem)] leading-[1.12] text-[#F2E5D2] max-w-[30ch]">
            When the same presentation is used for everything, different products can begin to feel
            alike.
          </p>
        </div>

        {/* Visual callback: exact opening products coerced into identical template frames */}
        <div className="m1-callback-grid opacity-0 w-full max-w-[980px] grid grid-cols-3 gap-3 sm:gap-5">
          {[
            { src: ceramicPlace, alt: 'Stoneware coffee cup', cls: 'm1-cb-card-1' },
            { src: watchPlace, alt: 'Mechanical wristwatch', cls: 'm1-cb-card-2' },
            { src: headphonesPlace, alt: 'Over-ear headphones', cls: 'm1-cb-card-3' },
          ].map((card) => (
            <div
              key={card.cls}
              className={`${card.cls} rounded-xl border border-[#221E1A]/14 bg-[#F7F4EE] p-2.5 sm:p-4 shadow-[0_20px_56px_rgba(0,0,0,0.45)] flex flex-col`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#ECE6DA] mb-3">
                <img src={card.src} alt={card.alt} className="w-full h-full object-cover" />
              </div>
              {/* Uniform formula chrome — identical rhythm across different products */}
              <div className="m1-cb-chrome opacity-0 space-y-2">
                <div className="h-2.5 w-3/4 rounded-full bg-[#221E1A]/16" />
                <div className="h-2 w-full rounded-full bg-[#221E1A]/9" />
                <div className="h-2 w-5/6 rounded-full bg-[#221E1A]/9" />
                <div className="pt-1.5">
                  <div className="h-6 sm:h-7 w-24 sm:w-28 rounded-full bg-[#221E1A]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* === SCENE 14: The product changes. The formula stays. === */}
      <div className="m1-s14 opacity-0 absolute inset-0 flex items-center justify-center px-6 sm:px-12 text-center">
        <h2 className="font-serif text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.02] tracking-[-0.02em] text-[#F2E5D2] max-w-[16ch]">
          <span className="block">The product changes.</span>
          <span className="block italic text-[#E7B775]">The formula stays.</span>
        </h2>
      </div>
    </div>
  )
}
