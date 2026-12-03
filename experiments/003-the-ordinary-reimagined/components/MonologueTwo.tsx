/**
 * MonologueTwo — Act 05: Another Possibility (Q1–Q4)
 *
 * 4 distinct spatial beats across progressRef (0.00 -> 1.00):
 * - Q1 (0.00 -> 0.25): Scattered Dark-Room Macro Studies ("What if we looked beyond the object?")
 * - Q2 (0.25 -> 0.51): No Lamp in Frame ("What if we showed what its light creates?")
 * - Q3 (0.51 -> 0.77): Architectural Slices ("What if the space around it became part of the presentation?")
 * - Q4 (0.77 -> 0.96): Pure Darkness Manifesto ("What if the product shaped the experience?") -> opacity 0 by 0.95
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import m2Q1Dome from '../assets/m2-q1-dome.jpg'
import m2Q1Plaster from '../assets/m2-q1-plaster.jpg'
import m2Q1Stone from '../assets/m2-q1-stone.jpg'
import m2Q2Reading from '../assets/m2-q2-reading.jpg'
import m2Q2Wall from '../assets/m2-q2-wall.jpg'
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

      // ================================================================
      // Q1 (0.00 -> 0.25) — Scattered Dark-Room Macro Studies
      // ================================================================
      if (reducedMotion) {
        tl.fromTo('.m2-q1-wrap', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.0)
          .to('.m2-q1-wrap', { opacity: 0, duration: 0.035 }, 0.215)
      } else {
        tl.set('.m2-q1-wrap', { opacity: 1 }, 0.0)
          .fromTo(
            '.m2-q1-line',
            { yPercent: 108, opacity: 0.001 },
            { yPercent: 0, opacity: 1, duration: 0.045, stagger: 0.01, ease: 'power3.out' },
            0.0
          )
          .fromTo(
            '.m2-q1-card',
            { opacity: 0, clipPath: 'inset(14% 0% 14% 0% round 6px)' },
            {
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0% round 6px)',
              duration: 0.055,
              stagger: 0.014,
              ease: 'power3.out',
            },
            0.012
          )
          .fromTo('.m2-q1-card img', { scale: 1.0 }, { scale: 1.045, duration: 0.21, ease: 'none' }, 0.015)
          .fromTo('.m2-q1-fg', { y: 14 }, { y: -12, duration: 0.22, ease: 'none' }, 0.01)
          .fromTo('.m2-q1-mg', { y: 24 }, { y: 4, duration: 0.22, ease: 'none' }, 0.01)
          .fromTo('.m2-q1-bg', { y: -8 }, { y: -20, duration: 0.22, ease: 'none' }, 0.01)
          .to(
            '.m2-q1-line',
            { yPercent: -105, opacity: 0, duration: 0.032, stagger: 0.006, ease: 'power2.in' },
            0.212
          )
          .to(
            '.m2-q1-card',
            {
              opacity: 0,
              y: -12,
              clipPath: 'inset(0% 0% 16% 0% round 6px)',
              duration: 0.036,
              stagger: 0.008,
              ease: 'power2.in',
            },
            0.214
          )
      }

      // ================================================================
      // Q2 (0.25 -> 0.51) — No Lamp in Frame (Diptych)
      // ================================================================
      if (reducedMotion) {
        tl.fromTo('.m2-q2-wrap', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.255)
          .to('.m2-q2-wrap', { opacity: 0, duration: 0.035 }, 0.475)
      } else {
        tl.set('.m2-q2-wrap', { opacity: 1 }, 0.25)
          .fromTo(
            '.m2-q2-line',
            { yPercent: 108, opacity: 0.001 },
            { yPercent: 0, opacity: 1, duration: 0.045, stagger: 0.01, ease: 'power3.out' },
            0.252
          )
          .fromTo(
            '.m2-q2-card',
            { opacity: 0, clipPath: 'inset(12% 0% 12% 0% round 6px)' },
            {
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0% round 6px)',
              duration: 0.055,
              stagger: 0.014,
              ease: 'power3.out',
            },
            0.265
          )
          .fromTo('.m2-q2-card img', { scale: 1.0 }, { scale: 1.04, duration: 0.21, ease: 'none' }, 0.268)
          .fromTo('.m2-q2-left', { y: 10 }, { y: -8, duration: 0.22, ease: 'none' }, 0.26)
          .fromTo('.m2-q2-right', { y: 22 }, { y: -4, duration: 0.22, ease: 'none' }, 0.26)
          .to(
            '.m2-q2-line',
            { yPercent: -105, opacity: 0, duration: 0.032, stagger: 0.006, ease: 'power2.in' },
            0.472
          )
          .to(
            '.m2-q2-card',
            {
              opacity: 0,
              y: -12,
              clipPath: 'inset(0% 0% 14% 0% round 6px)',
              duration: 0.036,
              stagger: 0.008,
              ease: 'power2.in',
            },
            0.474
          )
      }

      // ================================================================
      // Q3 (0.51 -> 0.77) — Architectural Slices
      // ================================================================
      if (reducedMotion) {
        tl.fromTo('.m2-q3-wrap', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.515)
          .to('.m2-q3-wrap', { opacity: 0, duration: 0.035 }, 0.735)
      } else {
        tl.set('.m2-q3-wrap', { opacity: 1 }, 0.51)
          .fromTo(
            '.m2-q3-line',
            { yPercent: 108, opacity: 0.001 },
            { yPercent: 0, opacity: 1, duration: 0.045, stagger: 0.01, ease: 'power3.out' },
            0.512
          )
          .fromTo(
            '.m2-q3-slice',
            { opacity: 0, scale: 0.96 },
            { opacity: 1, scale: 1, duration: 0.052, stagger: 0.012, ease: 'power3.out' },
            0.522
          )
          // Slices drift gently inward toward each other
          .fromTo('.m2-q3-s1', { x: 18, y: -14 }, { x: 0, y: 0, duration: 0.2, ease: 'none' }, 0.525)
          .fromTo('.m2-q3-s2', { x: 24, y: 8 }, { x: 0, y: 0, duration: 0.2, ease: 'none' }, 0.525)
          .fromTo('.m2-q3-s3', { x: 14, y: 14 }, { x: 0, y: 0, duration: 0.2, ease: 'none' }, 0.525)
          .fromTo('.m2-q3-s4', { x: -16, y: 18 }, { x: 0, y: 0, duration: 0.2, ease: 'none' }, 0.525)
          .to(
            '.m2-q3-line',
            { yPercent: -105, opacity: 0, duration: 0.032, stagger: 0.006, ease: 'power2.in' },
            0.732
          )
          .to(
            '.m2-q3-slice',
            { opacity: 0, scale: 0.95, x: -10, y: -8, duration: 0.034, ease: 'power2.in' },
            0.734
          )
      }

      // ================================================================
      // Q4 (0.77 -> 0.96) — Pure Darkness Manifesto (opacity 0 by 0.95)
      // ================================================================
      if (reducedMotion) {
        tl.fromTo('.m2-q4-wrap', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.78)
          .to('.m2-q4-wrap', { opacity: 0, duration: 0.04 }, 0.91)
      } else {
        tl.set('.m2-q4-wrap', { opacity: 1 }, 0.78)
          .fromTo(
            '.m2-q4-line',
            { yPercent: 108, opacity: 0.001 },
            { yPercent: 0, opacity: 1, duration: 0.05, stagger: 0.012, ease: 'power3.out' },
            0.78
          )
          .to(
            '.m2-q4-line',
            { yPercent: -105, opacity: 0, duration: 0.05, stagger: 0.008, ease: 'power2.in' },
            0.90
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
    <div
      ref={rootRef}
      data-monologue-two
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden bg-transparent text-[#F2E5D2]"
    >
      {/* === Q1: Scattered Dark-Room Macro Studies === */}
      <div className="m2-q1-wrap opacity-0 absolute inset-0">
        {/* Upper-right tall portrait */}
        <div className="m2-q1-card m2-q1-fg opacity-0 absolute top-[7%] right-[12%] sm:right-[22%] w-[36vw] sm:w-[17vw] max-w-[230px] aspect-[3/4] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
          <img src={m2Q1Dome} alt="Warm glowing lamp dome in darkness" className="w-full h-full object-cover" />
        </div>

        {/* Lower-left landscape */}
        <div className="m2-q1-card m2-q1-mg opacity-0 absolute bottom-[9%] left-[5%] sm:left-[5%] w-[56vw] sm:w-[34vw] max-w-[470px] aspect-[16/10] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
          <img src={m2Q1Plaster} alt="Warm golden light grazing textured plaster arch" className="w-full h-full object-cover" />
        </div>

        {/* Far-right small detail */}
        <div className="m2-q1-card m2-q1-bg opacity-0 hidden sm:block absolute top-[38%] right-[0%] w-[16vw] max-w-[210px] aspect-[4/3] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
          <img src={m2Q1Stone} alt="Pooling warm light on dark stone plinth" className="w-full h-full object-cover" />
        </div>

        {/* Centered-left 2-line headline */}
        <div className="relative z-10 h-full flex items-center justify-start px-6 sm:pl-[25vw] sm:pr-12">
          <h2 className="font-serif text-[clamp(2.1rem,4.6vw,4.15rem)] leading-[1.06] tracking-[-0.02em] text-[#F2E5D2] max-w-[16ch] sm:max-w-[20ch]">
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
              <span className="m2-q1-line opacity-0 block">What if we looked</span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] sm:pl-[1.6em]">
              <span className="m2-q1-line opacity-0 block">
                <span className="italic text-[#E7B775]">beyond</span> the object?
              </span>
            </span>
          </h2>
        </div>
      </div>

      {/* === Q2: No Lamp in Frame (Asymmetric Diptych) === */}
      <div className="m2-q2-wrap opacity-0 absolute inset-0 flex flex-col items-center justify-center px-5 sm:px-12">
        <h2 className="font-serif text-[clamp(2rem,4.4vw,3.85rem)] leading-[1.06] tracking-[-0.02em] text-center text-[#F2E5D2] mb-8 sm:mb-10 max-w-[22ch]">
          <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
            <span className="m2-q2-line opacity-0 block">What if we showed</span>
          </span>
          <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
            <span className="m2-q2-line opacity-0 block">
              what its <span className="italic text-[#E7B775]">light</span> creates?
            </span>
          </span>
        </h2>

        <div className="w-full max-w-[1100px] grid grid-cols-12 gap-3 sm:gap-5 items-stretch">
          <div className="m2-q2-card m2-q2-left opacity-0 col-span-7 sm:col-span-8 aspect-[16/10] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
            <img src={m2Q2Reading} alt="Open art book and stoneware cup in warm golden light" className="w-full h-full object-cover" />
          </div>
          <div className="m2-q2-card m2-q2-right opacity-0 col-span-5 sm:col-span-4 aspect-[4/4.2] sm:aspect-auto overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
            <img src={m2Q2Wall} alt="Warm sunlight sweeping across an architectural plaster arch" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* === Q3: Architectural Slices === */}
      <div className="m2-q3-wrap opacity-0 absolute inset-0">
        {/* Upper-center-right slice: curved golden plaster arch */}
        <div className="m2-q3-slice m2-q3-s1 opacity-0 absolute top-0 left-[44%] w-[28vw] max-w-[360px] h-[28vh] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
          <img
            src={extraordinaryLampHero}
            alt="Curved golden plaster arch"
            className="w-full h-full object-cover object-[72%_18%] scale-[2.15]"
          />
        </div>

        {/* Far-right tall slice: warm shadow curve of the arch */}
        <div className="m2-q3-slice m2-q3-s2 opacity-0 absolute top-[7%] right-[3%] w-[22vw] max-w-[270px] h-[44vh] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
          <img
            src={extraordinaryLampHero}
            alt="Warm shadow curve of architectural arch"
            className="w-full h-full object-cover object-[88%_42%] scale-[2.0]"
          />
        </div>

        {/* Lower-right small slice: brushed brass lamp stem & base */}
        <div className="m2-q3-slice m2-q3-s3 opacity-0 hidden sm:block absolute top-[55%] left-[65%] w-[15vw] max-w-[200px] aspect-[16/10] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
          <img
            src={extraordinaryLampHero}
            alt="Brushed brass lamp stem and base"
            className="w-full h-full object-cover object-[58%_68%] scale-[2.4]"
          />
        </div>

        {/* Bottom-right wide strip: dark matte stone plinth with pooling light */}
        <div className="m2-q3-slice m2-q3-s4 opacity-0 absolute bottom-[5%] right-[3%] w-[62vw] sm:w-[50vw] max-w-[660px] h-[19vh] overflow-hidden rounded-[6px] border border-white/10 bg-[#1B1612]">
          <img
            src={extraordinaryLampHero}
            alt="Dark matte stone plinth with pooling light"
            className="w-full h-full object-cover object-[52%_88%] scale-[1.85]"
          />
        </div>

        {/* Center-left wide 3-line headline */}
        <div className="relative z-10 h-full flex items-center justify-start px-6 sm:pl-[16vw] sm:pr-12">
          <h2 className="font-serif text-[clamp(2rem,4.3vw,3.75rem)] leading-[1.06] tracking-[-0.02em] text-[#F2E5D2] max-w-[18ch]">
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
              <span className="m2-q3-line opacity-0 block">
                What if the <span className="italic text-[#E7B775]">space around it</span>
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] sm:pl-[2.2em]">
              <span className="m2-q3-line opacity-0 block">became part of</span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] sm:pl-[1.8em]">
              <span className="m2-q3-line opacity-0 block">the presentation?</span>
            </span>
          </h2>
        </div>
      </div>

      {/* === Q4: Pure Darkness Manifesto === */}
      <div className="m2-q4-wrap opacity-0 absolute inset-0 flex items-center justify-center px-6 sm:px-12 text-center">
        <h2 className="font-serif text-[clamp(2.35rem,5.4vw,4.85rem)] leading-[1.05] tracking-[-0.02em] text-[#F2E5D2] max-w-[22ch]">
          <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
            <span className="m2-q4-line opacity-0 block">
              What if the product <span className="italic text-[#E7B775]">shaped</span>
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
            <span className="m2-q4-line opacity-0 block">the experience?</span>
          </span>
        </h2>
      </div>
    </div>
  )
}
