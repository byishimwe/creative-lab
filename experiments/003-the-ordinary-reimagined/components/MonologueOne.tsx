/**
 * MonologueOne — Act 01: The Familiar Formula (Scenes 01–14)
 *
 * Stage 6 Polish:
 * - Part A (0.00 -> 0.34): Three distinct asymmetric editorial spreads (one dominant ~50%,
 *   one midground, one tight detail) with all 3 objects visible on desktop & mobile, plus
 *   Firewatch-style 2D scroll-linked parallax speeds across foreground/midground/background.
 * - Part B (0.34 -> 0.68): Tight Nolan/Locomotive editorial montage overlapping fragment
 *   exits & entrances by ~0.010 with directional clip-path cuts.
 * - Part C (0.68 -> 1.00): Pinned callback frames starting borderless at varied offsets,
 *   physically clamping into 3 identical #F7F4EE e-commerce cards -> "The product changes. The formula stays."
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import ceramicCharacter from '../assets/editorial-ceramic-character.webp'
import ceramicPurpose from '../assets/editorial-ceramic-purpose.webp'
import ceramicPlace from '../assets/editorial-ceramic-place.webp'
import watchCharacter from '../assets/editorial-watch-character.webp'
import watchPurpose from '../assets/editorial-watch-purpose.webp'
import watchPlace from '../assets/editorial-watch-place.webp'
import headphonesCharacter from '../assets/editorial-headphones-character.webp'
import headphonesPurpose from '../assets/editorial-headphones-purpose.webp'
import headphonesPlace from '../assets/editorial-headphones-place.webp'
import { CINEMATIC_OUT, EDITORIAL_OUT, SOFT_IO } from '../motionTokens'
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
      const tl = gsap.timeline({ paused: true, defaults: { ease: SOFT_IO } })

      // Subtle scroll cue visible at p = 0, fading out smoothly once scrolling begins (p > 0.015)
      tl.fromTo('.m1-scroll-cue', { opacity: 1 }, { opacity: 0, duration: 0.03 }, 0.015)

      if (!reducedMotion) {
        gsap.fromTo(
          '.m1-scroll-droplet',
          { yPercent: -100 },
          {
            yPercent: 250,
            duration: 2.2,
            ease: 'power1.inOut',
            repeat: -1,
          }
        )
      }

      // ================================================================
      // PART A — PRODUCT INDIVIDUALITY (0.00 -> 0.34)
      // Asymmetric editorial spreads + Firewatch 2D multi-speed parallax
      // ================================================================

      // Scene 01 — Character (0.00 -> 0.115)
      tl.fromTo(
        '.m1-s1-line',
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.026, stagger: 0.006, ease: CINEMATIC_OUT },
        0.0
      )
        .fromTo(
          '.m1-s1-card-1',
          { opacity: 0, clipPath: 'inset(14% 0% 14% 0% round 6px)' },
          { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: 0.034, ease: EDITORIAL_OUT },
          0.008
        )
        .fromTo(
          '.m1-s1-card-2',
          { opacity: 0, clipPath: 'inset(12% 0% 12% 0% round 6px)' },
          { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: 0.036, ease: EDITORIAL_OUT },
          0.014
        )
        .fromTo(
          '.m1-s1-card-3',
          { opacity: 0, clipPath: 'inset(16% 0% 16% 0% round 6px)' },
          { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 6px)', duration: 0.034, ease: EDITORIAL_OUT },
          0.02
        )

      if (!reducedMotion) {
        tl.fromTo('.m1-s1 img', { scale: 1.0 }, { scale: 1.045, duration: 0.088, ease: 'none' }, 0.01)
          .fromTo('.m1-s1-fg', { y: 12 }, { y: -10, duration: 0.095, ease: 'none' }, 0.005)
          .fromTo('.m1-s1-mg', { y: 26 }, { y: 10, duration: 0.095, ease: 'none' }, 0.005)
          .fromTo('.m1-s1-bg', { y: -6 }, { y: -22, duration: 0.095, ease: 'none' }, 0.005)
      }
      if (reducedMotion) {
        tl.to('.m1-s1', { opacity: 0, duration: 0.022 }, 0.092)
      } else {
        tl.to(
          '.m1-s1-line',
          { yPercent: -105, opacity: 0, duration: 0.02, stagger: 0.004, ease: 'power2.in' },
          0.092
        ).to(
          ['.m1-s1-card-1', '.m1-s1-card-2', '.m1-s1-card-3'],
          {
            opacity: 0,
            y: -10,
            duration: 0.022,
            stagger: 0.004,
            ease: 'power2.in',
          },
          0.092
        )
      }

      // Scene 02 — Purpose (0.115 -> 0.228)
      tl.fromTo(
        '.m1-s2-line',
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.026, ease: CINEMATIC_OUT },
        0.115
      )
        .fromTo(
          '.m1-s2-card',
          { opacity: 0, clipPath: 'inset(14% 0% 14% 0% round 6px)' },
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 6px)',
            duration: 0.034,
            stagger: 0.008,
            ease: EDITORIAL_OUT,
          },
          0.122
        )

      if (!reducedMotion) {
        tl.fromTo('.m1-s2 img', { scale: 1.0 }, { scale: 1.045, duration: 0.088, ease: 'none' }, 0.122)
          .fromTo('.m1-s2-fg', { y: 12 }, { y: -10, duration: 0.095, ease: 'none' }, 0.118)
          .fromTo('.m1-s2-mg', { y: 26 }, { y: 10, duration: 0.095, ease: 'none' }, 0.118)
          .fromTo('.m1-s2-bg', { y: -6 }, { y: -22, duration: 0.095, ease: 'none' }, 0.118)
      }
      if (reducedMotion) {
        tl.to('.m1-s2', { opacity: 0, duration: 0.022 }, 0.204)
      } else {
        tl.to(
          '.m1-s2-line',
          { yPercent: -105, opacity: 0, duration: 0.02, stagger: 0.004, ease: 'power2.in' },
          0.204
        ).to(
          '.m1-s2-card',
          {
            opacity: 0,
            y: -10,
            duration: 0.022,
            stagger: 0.004,
            ease: 'power2.in',
          },
          0.204
        )
      }

      // Scene 03 — Everyday Place (0.228 -> 0.34)
      tl.fromTo(
        '.m1-s3-line',
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.026, ease: CINEMATIC_OUT },
        0.228
      )
        .fromTo(
          '.m1-s3-card',
          { opacity: 0, clipPath: 'inset(12% 0% 12% 0% round 6px)' },
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 6px)',
            duration: 0.034,
            stagger: 0.008,
            ease: EDITORIAL_OUT,
          },
          0.235
        )

      if (!reducedMotion) {
        tl.fromTo('.m1-s3 img', { scale: 1.0 }, { scale: 1.045, duration: 0.088, ease: 'none' }, 0.235)
          .fromTo('.m1-s3-fg', { y: 12 }, { y: -10, duration: 0.095, ease: 'none' }, 0.23)
          .fromTo('.m1-s3-mg', { y: 26 }, { y: 10, duration: 0.095, ease: 'none' }, 0.23)
          .fromTo('.m1-s3-bg', { y: -6 }, { y: -22, duration: 0.095, ease: 'none' }, 0.23)
      }
      if (reducedMotion) {
        tl.to('.m1-s3', { opacity: 0, duration: 0.022 }, 0.316)
      } else {
        tl.to(
          '.m1-s3-line',
          { yPercent: -105, opacity: 0, duration: 0.02, stagger: 0.004, ease: 'power2.in' },
          0.316
        ).to(
          '.m1-s3-card',
          {
            opacity: 0,
            y: -10,
            duration: 0.022,
            stagger: 0.004,
            ease: 'power2.in',
          },
          0.316
        )
      }

      // ================================================================
      // PART B — TIGHT EDITORIAL MONTAGE (0.34 -> 0.68)
      // ~0.010 overlapping directional clip-path cuts across spatial zones
      // ================================================================

      // Scene 04 — The Observation (0.34 -> 0.415)
      tl.fromTo(
        '.m1-s4',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.026, ease: EDITORIAL_OUT },
        0.342
      ).to('.m1-s4', { opacity: 0, y: -14, duration: 0.022 }, 0.394)

      // Scene 05 — A name (right-aligned: 0.410 -> 0.468)
      if (reducedMotion) {
        tl.fromTo('.m1-s5', { opacity: 0 }, { opacity: 1, duration: 0.022 }, 0.41)
          .to('.m1-s5', { opacity: 0, duration: 0.018 }, 0.454)
      } else {
        tl.set('.m1-s5', { opacity: 1 }, 0.41)
          .fromTo('.m1-s5-label', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.018, ease: EDITORIAL_OUT }, 0.41)
          .fromTo('.m1-s5-card', { opacity: 0, x: 18, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.022, ease: EDITORIAL_OUT }, 0.418)
          .to('.m1-s5-label', { opacity: 0, y: -8, duration: 0.016, ease: 'power2.in' }, 0.452)
          .to('.m1-s5-card', { opacity: 0, x: -10, y: -10, duration: 0.018, ease: 'power2.in' }, 0.454)
      }

      // Scene 06 — A headline (left-aligned, overlaps at 0.460 -> 0.520)
      if (reducedMotion) {
        tl.fromTo('.m1-s6', { opacity: 0 }, { opacity: 1, duration: 0.022 }, 0.46)
          .to('.m1-s6', { opacity: 0, duration: 0.018 }, 0.506)
      } else {
        tl.set('.m1-s6', { opacity: 1 }, 0.46)
          .fromTo('.m1-s6-label', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.018, ease: EDITORIAL_OUT }, 0.46)
          .fromTo('.m1-s6-card', { opacity: 0, x: -18, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.022, ease: EDITORIAL_OUT }, 0.468)
          .to('.m1-s6-label', { opacity: 0, y: -8, duration: 0.016, ease: 'power2.in' }, 0.504)
          .to('.m1-s6-card', { opacity: 0, x: 10, y: -10, duration: 0.018, ease: 'power2.in' }, 0.506)
      }

      // Scene 07 — An image (center, overlaps at 0.512 -> 0.574)
      if (reducedMotion) {
        tl.fromTo('.m1-s7', { opacity: 0 }, { opacity: 1, duration: 0.022 }, 0.512)
          .to('.m1-s7', { opacity: 0, duration: 0.018 }, 0.56)
      } else {
        tl.set('.m1-s7', { opacity: 1 }, 0.512)
          .fromTo('.m1-s7-label', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.018, ease: EDITORIAL_OUT }, 0.512)
          .fromTo('.m1-s7-card', { opacity: 0, y: 16, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.022, ease: EDITORIAL_OUT }, 0.52)
          .to('.m1-s7-label', { opacity: 0, y: -8, duration: 0.016, ease: 'power2.in' }, 0.558)
          .to('.m1-s7-card', { opacity: 0, y: -12, duration: 0.018, ease: 'power2.in' }, 0.56)
      }

      // Scene 08 — A few reasons to choose (right-aligned, overlaps at 0.566 -> 0.626)
      if (reducedMotion) {
        tl.fromTo('.m1-s8', { opacity: 0 }, { opacity: 1, duration: 0.022 }, 0.566)
          .to('.m1-s8', { opacity: 0, duration: 0.018 }, 0.612)
      } else {
        tl.set('.m1-s8', { opacity: 1 }, 0.566)
          .fromTo('.m1-s8-label', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.018, ease: EDITORIAL_OUT }, 0.566)
          .fromTo('.m1-s8-card', { opacity: 0, x: 18, scale: 0.97 }, { opacity: 1, x: 0, scale: 1, duration: 0.022, ease: EDITORIAL_OUT }, 0.574)
          .to('.m1-s8-label', { opacity: 0, y: -8, duration: 0.016, ease: 'power2.in' }, 0.61)
          .to('.m1-s8-card', { opacity: 0, x: -10, y: -10, duration: 0.018, ease: 'power2.in' }, 0.612)
      }

      // Scene 09 — A button (center, overlaps at 0.618 -> 0.680)
      if (reducedMotion) {
        tl.fromTo('.m1-s9', { opacity: 0, pointerEvents: 'none' }, { opacity: 1, pointerEvents: 'auto', duration: 0.022 }, 0.618)
          .to('.m1-s9', { opacity: 0, pointerEvents: 'none', duration: 0.018 }, 0.664)
      } else {
        tl.set('.m1-s9', { opacity: 1, pointerEvents: 'auto' }, 0.618)
          .fromTo('.m1-s9-label', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.018, ease: EDITORIAL_OUT }, 0.618)
          .fromTo('.m1-s9-card', { opacity: 0, y: 16, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.022, ease: EDITORIAL_OUT }, 0.626)
          .to('.m1-s9-label', { opacity: 0, y: -8, duration: 0.016, ease: 'power2.in' }, 0.662)
          .to('.m1-s9-card', { opacity: 0, y: -12, duration: 0.018, ease: 'power2.in' }, 0.664)
          .set('.m1-s9', { pointerEvents: 'none' }, 0.68)
      }

      // ================================================================
      // PART C — PIN & VISIBLY CLAMP INTO UNIFORMITY (0.68 -> 1.00)
      // ================================================================

      // Start borderless & varied, then clamp into identical #F7F4EE template cards across 0.69 -> 0.78
      tl.fromTo('.m1-callback-grid', { opacity: 0 }, { opacity: 1, duration: 0.022 }, 0.682)
        .fromTo(
          '.m1-cb-card-1',
          {
            y: -34,
            x: -18,
            rotate: -2.8,
            scale: 0.92,
            backgroundColor: 'rgba(255, 255, 255, 0)',
            borderColor: 'rgba(17, 17, 17, 0)',
          },
          {
            y: 0,
            x: 0,
            rotate: 0,
            scale: 1,
            backgroundColor: 'rgba(255, 255, 255, 1)',
            borderColor: 'rgba(17, 17, 17, 0.15)',
            duration: 0.085,
            ease: EDITORIAL_OUT,
          },
          0.69
        )
        .fromTo(
          '.m1-cb-card-2',
          {
            y: 36,
            rotate: 2.0,
            scale: 1.08,
            backgroundColor: 'rgba(255, 255, 255, 0)',
            borderColor: 'rgba(17, 17, 17, 0)',
          },
          {
            y: 0,
            rotate: 0,
            scale: 1,
            backgroundColor: 'rgba(255, 255, 255, 1)',
            borderColor: 'rgba(17, 17, 17, 0.15)',
            duration: 0.085,
            ease: EDITORIAL_OUT,
          },
          0.694
        )
        .fromTo(
          '.m1-cb-card-3',
          {
            y: -26,
            x: 18,
            rotate: 2.6,
            scale: 0.9,
            backgroundColor: 'rgba(255, 255, 255, 0)',
            borderColor: 'rgba(17, 17, 17, 0)',
          },
          {
            y: 0,
            x: 0,
            rotate: 0,
            scale: 1,
            backgroundColor: 'rgba(255, 255, 255, 1)',
            borderColor: 'rgba(17, 17, 17, 0.15)',
            duration: 0.085,
            ease: EDITORIAL_OUT,
          },
          0.698
        )
        .fromTo(
          '.m1-cb-chrome',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.04, stagger: 0.008 },
          0.745
        )

      // Scene 10 — It's familiar.
      if (reducedMotion) {
        tl.fromTo('.m1-s10-copy', { opacity: 0 }, { opacity: 1, duration: 0.024 }, 0.692)
          .to('.m1-s10-copy', { opacity: 0, duration: 0.018 }, 0.742)
      } else {
        tl.fromTo('.m1-s10-copy', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.024 }, 0.692)
          .to('.m1-s10-copy', { opacity: 0, y: -8, duration: 0.018 }, 0.742)
      }

      // Scene 11 — It works.
      if (reducedMotion) {
        tl.fromTo('.m1-s11-copy', { opacity: 0 }, { opacity: 1, duration: 0.024 }, 0.76)
          .to('.m1-s11-copy', { opacity: 0, duration: 0.018 }, 0.808)
      } else {
        tl.fromTo('.m1-s11-copy', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.024 }, 0.76)
          .to('.m1-s11-copy', { opacity: 0, y: -8, duration: 0.018 }, 0.808)
      }

      // Scene 12 — It helps us understand and choose.
      if (reducedMotion) {
        tl.fromTo('.m1-s12-copy', { opacity: 0 }, { opacity: 1, duration: 0.024 }, 0.824)
          .to('.m1-s12-copy', { opacity: 0, duration: 0.018 }, 0.866)
      } else {
        tl.fromTo('.m1-s12-copy', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.024 }, 0.824)
          .to(
            '.m1-callback-grid',
            { scale: 0.985, y: -6, duration: 0.04, ease: SOFT_IO },
            0.826
          )
          .to('.m1-s12-copy', { opacity: 0, y: -8, duration: 0.018 }, 0.866)
      }

      // Scene 13 — When the same presentation is used for everything...
      // Converging mechanical exit: all 3 rigid template cards collapse in unison
      if (reducedMotion) {
        tl.fromTo('.m1-s13-copy', { opacity: 0 }, { opacity: 1, duration: 0.024 }, 0.88)
          .to(['.m1-cb-card-1', '.m1-cb-card-2', '.m1-cb-card-3'], { opacity: 0, duration: 0.036 }, 0.902)
          .to('.m1-s13-copy', { opacity: 0, duration: 0.022 }, 0.922)
      } else {
        tl.fromTo('.m1-s13-copy', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.024 }, 0.88)
          .to('.m1-cb-card-1', { x: 28, scale: 0.94, opacity: 0, duration: 0.036, ease: 'power2.in' }, 0.902)
          .to('.m1-cb-card-2', { scale: 0.94, opacity: 0, duration: 0.036, ease: 'power2.in' }, 0.902)
          .to('.m1-cb-card-3', { x: -28, scale: 0.94, opacity: 0, duration: 0.036, ease: 'power2.in' }, 0.902)
          .to('.m1-s13-copy', { opacity: 0, y: -8, duration: 0.022 }, 0.922)
      }

      // Scene 14 — Commanding hold on "The product changes. The formula stays." (0.935 -> 0.992)
      if (reducedMotion) {
        tl.fromTo('.m1-s14', { opacity: 0 }, { opacity: 1, duration: 0.024 }, 0.935)
          .to('.m1-s14', { opacity: 0, duration: 0.022 }, 0.97)
          // Smooth tonal fade into ConventionalWebsite (#F7F4EE) across p = 0.325 -> 0.35
          .to(rootRef.current, { opacity: 0, duration: 0.072, ease: 'power2.inOut' }, 0.928)
      } else {
        tl.fromTo(
          '.m1-s14',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.024, ease: EDITORIAL_OUT },
          0.935
        )
          .to('.m1-s14', { opacity: 0, y: -12, duration: 0.022 }, 0.97)
          // Smooth tonal fade into ConventionalWebsite (#F7F4EE) across p = 0.325 -> 0.35
          .to(rootRef.current, { opacity: 0, duration: 0.072, ease: 'power2.inOut' }, 0.928)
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
    <div
      ref={rootRef}
      data-monologue-one
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden bg-transparent text-[#111111]"
    >
      {/* Subtle scroll invitation at start of Monologue One */}
      <div className="m1-scroll-cue absolute bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5 text-[10px] uppercase tracking-[0.26em] text-[#1F1B17]/55">
        <span>Scroll</span>
        <span className="relative h-7 w-[1px] overflow-hidden bg-[#1F1B17]/18">
          {!reducedMotion && (
            <span className="m1-scroll-droplet absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-transparent via-[#1F1B17]/60 to-transparent" />
          )}
        </span>
      </div>

      {/* === SCENE 01: Character — Watch dominant (~50%), Ceramic midground, Headphones tight vertical === */}
      <div className="m1-s1 absolute inset-0 flex flex-col items-center justify-center px-5 sm:px-12">
        <p className="font-serif text-[clamp(1.85rem,4.6vw,3.95rem)] leading-[1.06] tracking-[-0.02em] text-center mb-10 sm:mb-12 max-w-[20ch]">
          <span className="block overflow-hidden">
            <span className="m1-s1-line opacity-0 block">Every product has its own</span>
          </span>
          <span className="block overflow-hidden">
            <span className="m1-s1-line opacity-0 block italic text-[#111111]">character.</span>
          </span>
        </p>
        <div className="w-full max-w-[1080px] grid grid-cols-12 gap-3 sm:gap-5 items-center">
          <div className="m1-s1-card-1 m1-s1-mg opacity-0 col-span-5 sm:col-span-4 aspect-[4/3] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={ceramicCharacter} alt="Sculptural stoneware coffee cup" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s1-card-2 m1-s1-fg opacity-0 col-span-7 sm:col-span-6 aspect-[4/3.6] sm:aspect-[4/3.3] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={watchCharacter} alt="Minimalist mechanical wristwatch" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s1-card-3 m1-s1-bg opacity-0 col-span-6 col-start-4 sm:col-span-2 sm:col-start-auto aspect-[4/3] sm:aspect-[3/4.4] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={headphonesCharacter} alt="Anodized aluminum over-ear headphones" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* === SCENE 02: Purpose — Ceramic dominant (~50%), Headphones midground, Watch tight === */}
      <div className="m1-s2 absolute inset-0 flex flex-col items-center justify-center px-5 sm:px-12">
        <p className="font-serif text-[clamp(1.85rem,4.6vw,3.95rem)] leading-[1.06] tracking-[-0.02em] text-center mb-10 sm:mb-12">
          <span className="block overflow-hidden">
            <span className="m1-s2-line opacity-0 block">
              Its own <span className="italic text-[#111111]">purpose.</span>
            </span>
          </span>
        </p>
        <div className="w-full max-w-[1080px] grid grid-cols-12 gap-3 sm:gap-5 items-center">
          <div className="m1-s2-card m1-s2-fg opacity-0 col-span-7 sm:col-span-6 aspect-[16/11] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={ceramicPurpose} alt="Pouring warm coffee into a stoneware cup" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s2-card m1-s2-bg opacity-0 col-span-5 sm:col-span-3 aspect-[4/4.2] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={watchPurpose} alt="Winding a mechanical wristwatch" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s2-card m1-s2-mg opacity-0 col-span-6 col-start-4 sm:col-span-3 sm:col-start-auto aspect-[4/3.2] sm:aspect-[4/3.6] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={headphonesPurpose} alt="Putting on minimalist over-ear headphones" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* === SCENE 03: Everyday Place — Headphones dominant (~50%), Watch midground, Ceramic tight === */}
      <div className="m1-s3 absolute inset-0 flex flex-col items-center justify-center px-5 sm:px-12">
        <p className="font-serif text-[clamp(1.85rem,4.6vw,3.95rem)] leading-[1.06] tracking-[-0.02em] text-center mb-10 sm:mb-12">
          <span className="block overflow-hidden">
            <span className="m1-s3-line opacity-0 block">
              Its own <span className="italic text-[#111111]">place</span> in our lives.
            </span>
          </span>
        </p>
        <div className="w-full max-w-[1080px] grid grid-cols-12 gap-3 sm:gap-5 items-center">
          <div className="m1-s3-card m1-s3-bg opacity-0 col-span-5 sm:col-span-2 aspect-[4/3.2] sm:aspect-[3/4.2] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={ceramicPlace} alt="Ceramic cup on a sunlit kitchen counter" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s3-card m1-s3-mg opacity-0 col-span-7 sm:col-span-4 aspect-[4/3.4] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={watchPlace} alt="Mechanical watch on a walnut bedside table" className="w-full h-full object-cover" />
          </div>
          <div className="m1-s3-card m1-s3-fg opacity-0 col-span-8 col-start-3 sm:col-span-6 sm:col-start-auto aspect-[16/11] overflow-hidden rounded-[6px] border border-black/10 bg-[#EAE8E1]">
            <img src={headphonesPlace} alt="Over-ear headphones on a walnut study desk" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* === SCENE 04: The Observation === */}
      <div className="m1-s4 opacity-0 absolute inset-0 flex items-center justify-center px-6 sm:px-12 text-center">
        <p className="font-serif text-[clamp(2.15rem,5vw,4.35rem)] leading-[1.05] tracking-[-0.02em] text-[#111111] max-w-[20ch]">
          Yet online, we often introduce them in{' '}
          <span className="italic text-[#111111]">much the same way.</span>
        </p>
      </div>

      {/* === PART B: Unexpected Spatial Placements & Orientations === */}

      <div className="m1-s5 opacity-0 absolute inset-0 flex flex-col justify-start items-end pt-24 sm:pt-[22vh] px-8 sm:pr-[16%]">
        <div className="-rotate-3 flex flex-col items-end">
          <p className="m1-s5-label opacity-0 font-serif text-[clamp(1.35rem,2.4vw,2rem)] text-[#111111]/65 mb-4">A name.</p>
          <OrdinaryNameFragment className="m1-s5-card opacity-0 grayscale" />
        </div>
      </div>

      <div className="m1-s6 opacity-0 absolute inset-0 flex flex-col justify-center items-start px-6 sm:px-20">
        <div className="rotate-[-2.5deg] w-full max-w-[560px]">
          <p className="m1-s6-label opacity-0 font-serif text-[clamp(1.35rem,2.4vw,2rem)] text-[#111111]/65 mb-4">
            A headline.
          </p>
          <OrdinaryHeadlineFragment className="m1-s6-card opacity-0 w-full grayscale" />
        </div>
      </div>

      <div className="m1-s7 opacity-0 absolute inset-0 flex flex-col justify-center items-center px-6 sm:px-14">
        <div className="rotate-[2.5deg] w-[min(86vw,460px)]">
          <p className="m1-s7-label opacity-0 font-serif text-[clamp(1.35rem,2.4vw,2rem)] text-[#111111]/65 mb-4">An image.</p>
          <OrdinaryImageFragment className="m1-s7-card opacity-0 w-full aspect-[4/3.6] grayscale" />
        </div>
      </div>

      <div className="m1-s8 opacity-0 absolute inset-0 flex flex-col justify-end items-end pb-20 sm:pb-28 px-6 sm:px-20">
        <div className="rotate-[1.8deg] w-full max-w-[520px]">
          <p className="m1-s8-label opacity-0 font-serif text-[clamp(1.35rem,2.4vw,2rem)] text-[#111111]/65 mb-4">
            A few reasons to choose.
          </p>
          <OrdinaryReasonsFragment className="m1-s8-card opacity-0 w-full grayscale" />
        </div>
      </div>

      <div className="m1-s9 opacity-0 absolute inset-0 flex flex-col justify-center items-center px-6 sm:px-14">
        <p className="m1-s9-label opacity-0 font-serif text-[clamp(1.35rem,2.4vw,2rem)] text-[#111111]/65 mb-5">A button.</p>
        <OrdinaryButtonFragment interactive className="m1-s9-card opacity-0 grayscale justify-center" />
      </div>

      {/* === PART C: Pinned Standardized Callback Grid (Scenes 10–13) === */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-5 sm:px-12">
        <div className="relative min-h-[6.5rem] w-full max-w-[920px] mb-10 sm:mb-12 flex items-center justify-center text-center">
          <p className="m1-s10-copy opacity-0 absolute font-serif text-[clamp(1.9rem,4vw,3.3rem)] text-[#111111]">
            It&apos;s familiar.
          </p>
          <p className="m1-s11-copy opacity-0 absolute font-serif text-[clamp(1.9rem,4vw,3.3rem)] text-[#111111]">
            It works.
          </p>
          <p className="m1-s12-copy opacity-0 absolute font-serif text-[clamp(1.75rem,3.6vw,3rem)] text-[#111111]">
            It helps us understand and choose.
          </p>
          <p className="m1-s13-copy opacity-0 absolute font-serif text-[clamp(1.35rem,3vw,2.55rem)] leading-[1.12] text-[#111111] max-w-[30ch] sm:max-w-[34ch]">
            When the same presentation is used for everything, different products can begin to{' '}
            <span className="italic">feel alike.</span>
          </p>
        </div>

        <div className="m1-callback-grid opacity-0 w-full max-w-[980px] grid grid-cols-3 gap-2.5 sm:gap-5">
          {[
            { src: ceramicPlace, alt: 'Stoneware coffee cup', cls: 'm1-cb-card-1' },
            { src: watchPlace, alt: 'Mechanical wristwatch', cls: 'm1-cb-card-2' },
            { src: headphonesPlace, alt: 'Over-ear headphones', cls: 'm1-cb-card-3' },
          ].map((card) => (
            <div
              key={card.cls}
              className={`${card.cls} rounded-xl border border-black/15 p-2 sm:p-4 shadow-[0_20px_56px_rgba(0,0,0,0.08)] flex flex-col`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#E8E6DF] mb-2.5 sm:mb-3">
                <img src={card.src} alt={card.alt} className="w-full h-full object-cover grayscale contrast-[1.05]" />
              </div>
              <div className="m1-cb-chrome opacity-0 space-y-1.5 sm:space-y-2">
                <div className="h-2 sm:h-2.5 w-3/4 rounded-full bg-black/20" />
                <div className="h-1.5 sm:h-2 w-full rounded-full bg-black/10" />
                <div className="h-1.5 sm:h-2 w-5/6 rounded-full bg-black/10" />
                <div className="pt-1 sm:pt-1.5">
                  <div className="h-5 sm:h-7 w-20 sm:w-28 rounded-full bg-black" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* === SCENE 14: The product changes. The formula stays. === */}
      <div className="m1-s14 opacity-0 absolute inset-0 flex items-center justify-center px-6 sm:px-12 text-center">
        <h2 className="font-serif text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.02] tracking-[-0.02em] text-[#111111] max-w-[16ch]">
          <span className="block">The product changes.</span>
          <span className="block italic text-[#111111]">The formula stays.</span>
        </h2>
      </div>
    </div>
  )
}
