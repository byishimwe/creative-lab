/**
 * ConventionalWebsite — Moments 04, 05, 06, 07, and Breaking (08)
 *
 * Polished, credible dark-atmosphere AUREN commercial website:
 * - One navbar (`Shop`, `Our Story`, `Journal`, `Contact`, `Bag`)
 * - One asymmetric hero: editorial copy on left, 2.5D Auren Table Lamp on right
 * - Remains mounted through `breaking` so the 2.5D spatial collapse and
 *   transition into Light as Space are completely continuous.
 */

import { useEffect, useRef, type MouseEvent } from 'react'
import gsap from 'gsap'
import { distortionEngine } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'
import { AurenLamp } from './AurenLamp'

interface DistortNode {
  el: HTMLElement
  ghost?: HTMLElement | null
  ax: number
  ay: number
  weight: number
  planeSign: number
}

const NAV_ITEMS = ['Shop', 'Our Story', 'Journal', 'Contact'] as const

export function ConventionalWebsite() {
  const rootRef = useRef<HTMLDivElement>(null)
  const currentState = useExperienceStore((s) => s.currentState)
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const config = useExperienceStore((s) => s.config)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    e.preventDefault()
  }

  // 1. Controlled cinematic construction -> genuine stillness -> distortion enabled
  useEffect(() => {
    if (!rootRef.current) return
    let stillnessTimer: number | undefined

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          transitionTo('stillness')
          stillnessTimer = window.setTimeout(() => {
            transitionTo('distortion')
          }, config.stillnessDuration)
        },
      })

      if (reducedMotion) {
        tl.fromTo(
          '.conv-reveal',
          { opacity: 0 },
          { opacity: 1, duration: 0.45, stagger: 0.06 }
        )
        return
      }

      tl.fromTo(
        '.conv-navbar',
        { opacity: 0, y: -18 },
        { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }
      )
        .fromTo(
          '.conv-lamp-wrap',
          { opacity: 0, y: 26, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 1.05, ease: 'power3.out' },
          '-=0.55'
        )
        .fromTo(
          '.conv-label',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          '-=0.75'
        )
        .fromTo(
          '.conv-headline-line',
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.95, ease: 'power4.out', stagger: 0.1 },
          '-=0.48'
        )
        .fromTo(
          '.conv-description',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.78, ease: 'power3.out' },
          '-=0.5'
        )
        .fromTo(
          '.conv-cta',
          { opacity: 0, y: 14, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.68, ease: 'power3.out' },
          '-=0.45'
        )
    }, rootRef)

    return () => {
      if (stillnessTimer !== undefined) window.clearTimeout(stillnessTimer)
      ctx.revert()
    }
  }, [transitionTo, config.stillnessDuration, reducedMotion])

  // 2. Remedy-inspired 2.5D structural DOM & lamp layer distortion loop
  useEffect(() => {
    if (currentState !== 'distortion' || !rootRef.current) return

    const root = rootRef.current
    const nodes: DistortNode[] = Array.from(root.querySelectorAll<HTMLElement>('[data-distort-anchor]')).map(
      (el, idx) => {
        const [axStr, ayStr] = (el.dataset.distortAnchor || '0.3,0.5').split(',')
        const weight = Number(el.dataset.distortWeight || '1')
        const ghost = el.querySelector<HTMLElement>('[data-temporal-ghost]')
        return {
          el,
          ghost,
          ax: Number(axStr) || 0.3,
          ay: Number(ayStr) || 0.5,
          weight,
          planeSign: idx % 2 === 0 ? 1 : -1,
        }
      }
    )

    // Individual 2.5D lamp depth layers for spatial separation
    const lampEcho = root.querySelector<HTMLElement>('[data-lamp-echo]')
    const lampShade = root.querySelector<HTMLElement>('[data-lamp-layer="shade"]')
    const lampStem = root.querySelector<HTMLElement>('[data-lamp-layer="stem"]')
    const lampBase = root.querySelector<HTMLElement>('[data-lamp-layer="base"]')
    const lampShadow = root.querySelector<HTMLElement>('[data-lamp-layer="shadow"]')

    let rafId = 0

    const update = () => {
      const global = distortionEngine.smoothedInstability

      for (const node of nodes) {
        const sample = distortionEngine.sample(node.ax, node.ay)
        const localStress = Math.min(1, sample.local * 0.78 + global * 0.52)

        if (reducedMotion) {
          node.el.style.opacity = `${1 - global * 0.28}`
          continue
        }

        if (localStress < 0.015) continue

        const w = node.weight
        const tx = sample.shearX * localStress * 28 * w + node.planeSign * global * 8 * w
        const ty = sample.shearY * localStress * 16 * w
        const tz = node.planeSign * localStress * 34 * w
        const rx = -sample.shearY * localStress * 5.4 * w
        const ry = sample.shearX * localStress * 7.2 * w
        const skewX = sample.shearX * localStress * 2.5 * w

        node.el.style.transform = `perspective(1100px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) skewX(${skewX.toFixed(2)}deg)`

        if (node.ghost) {
          const ghostAlpha = Math.max(0, (localStress - 0.18) * 0.44)
          const gx = -sample.shearX * (10 + localStress * 24)
          const gy = -sample.shearY * (6 + localStress * 14)
          node.ghost.style.opacity = ghostAlpha.toFixed(3)
          node.ghost.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0)`
        }
      }

      // 2.5D separation inside the lamp itself
      if (!reducedMotion) {
        const ls = distortionEngine.sample(0.72, 0.55)
        const stress = Math.min(1, ls.local * 0.8 + global * 0.5)
        if (stress > 0.02) {
          if (lampShade) {
            lampShade.style.transform = `translate3d(${(ls.shearX * stress * 18).toFixed(2)}px, ${(ls.shearY * stress * 8).toFixed(2)}px, ${(stress * 32).toFixed(2)}px) rotateZ(${(ls.shearX * stress * 2.5).toFixed(2)}deg)`
          }
          if (lampStem) {
            lampStem.style.transform = `translate3d(${(-ls.shearX * stress * 9).toFixed(2)}px, 0, ${(stress * 12).toFixed(2)}px)`
          }
          if (lampBase) {
            lampBase.style.transform = `translate3d(${(ls.shearX * stress * 6).toFixed(2)}px, 0, 0)`
          }
          if (lampShadow) {
            lampShadow.style.transform = `translate3d(${(-ls.shearX * stress * 26).toFixed(2)}px, ${(ls.shearY * stress * 10).toFixed(2)}px, 0)`
          }
          if (lampEcho) {
            lampEcho.style.opacity = Math.max(0, (stress - 0.16) * 0.55).toFixed(3)
            lampEcho.style.transform = `translate3d(${(-ls.shearX * (14 + stress * 28)).toFixed(2)}px, ${(-ls.shearY * 12).toFixed(2)}px, -24px)`
          }
        }
      }

      rafId = window.requestAnimationFrame(update)
    }

    rafId = window.requestAnimationFrame(update)
    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [currentState, reducedMotion])

  // 3. Choreographed structural collapse at Breaking Point (Moment 08)
  useEffect(() => {
    if (currentState !== 'breaking' || !rootRef.current) return

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.to(rootRef.current, { opacity: 0, duration: 0.75, ease: 'power2.inOut' })
        return
      }

      const tl = gsap.timeline()
      tl.to('.conv-navbar', {
        y: -48,
        opacity: 0,
        letterSpacing: '0.18em',
        duration: 1.0,
        ease: 'power3.in',
      })
        .to(
          '.conv-label',
          { x: -44, opacity: 0, duration: 0.85, ease: 'power3.in' },
          '-=0.85'
        )
        .to(
          '.conv-headline-wrap',
          {
            x: -64,
            y: -18,
            scale: 0.94,
            opacity: 0,
            filter: 'blur(6px)',
            duration: 1.1,
            ease: 'power4.in',
          },
          '-=0.8'
        )
        .to(
          '.conv-description',
          {
            x: 36,
            y: 22,
            opacity: 0,
            filter: 'blur(4px)',
            duration: 0.9,
            ease: 'power3.in',
          },
          '-=0.9'
        )
        .to(
          '.conv-cta',
          { y: 36, scale: 0.9, opacity: 0, duration: 0.85, ease: 'power3.in' },
          '-=0.82'
        )
        .to(
          '.conv-lamp-wrap',
          {
            xPercent: -28,
            yPercent: 10,
            scale: 0.9,
            opacity: 0,
            duration: 1.25,
            ease: 'power3.inOut',
          },
          '-=0.95'
        )
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [currentState, reducedMotion])

  return (
    <div
      ref={rootRef}
      data-conventional-website
      className="fixed inset-0 z-10 flex flex-col justify-between overflow-hidden text-[#F2E5D2] pointer-events-none"
    >
      {/* Conventional Commercial Navbar (Consistent Dark Atmosphere) */}
      <header
        data-distort-anchor="0.5,0.06"
        data-distort-weight="0.72"
        className="conv-navbar conv-reveal opacity-0 relative z-20 w-full border-b border-[#F2E5D2]/10 bg-[#171310]/45 backdrop-blur-[3px] pointer-events-auto"
      >
        <nav
          aria-label="Primary navigation"
          className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-16 md:h-20 flex items-center justify-between"
        >
          <a
            href="#auren"
            onClick={handleNavClick}
            className="text-xs sm:text-sm font-semibold tracking-[0.34em] uppercase text-[#F2E5D2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
          >
            AUREN
          </a>

          <ul className="hidden md:flex items-center gap-9 text-[13px] font-medium tracking-[0.02em] text-[#F2E5D2]/75">
            {NAV_ITEMS.map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={handleNavClick}
                  className="hover:text-[#F2E5D2] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#bag"
            onClick={handleNavClick}
            className="text-[13px] font-medium tracking-[0.03em] text-[#F2E5D2]/85 hover:text-[#F2E5D2] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
          >
            Bag
          </a>
        </nav>
      </header>

      {/* Conventional Asymmetric Hero (left editorial copy, right 2.5D Auren Table Lamp) */}
      <section
        aria-label="Auren Table Lamp"
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 flex flex-col md:flex-row items-start md:items-center justify-between pt-6 sm:pt-10 md:pt-0 pb-6 md:pb-10"
      >
        {/* Left: Editorial Copy */}
        <div className="w-full md:w-[50%] lg:w-[46%] max-w-xl relative z-20">
          <p
            data-distort-anchor="0.22,0.34"
            data-distort-weight="0.95"
            className="conv-label conv-reveal opacity-0 text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#C9B399] mb-3.5 md:mb-5"
          >
            Auren Table Lamp
          </p>

          <div
            data-distort-anchor="0.28,0.46"
            data-distort-weight="1.15"
            className="conv-headline-wrap relative mb-4 md:mb-7"
          >
            <h1 className="font-serif text-[clamp(2.5rem,5.2vw,4.75rem)] leading-[0.98] tracking-[-0.02em] text-[#F2E5D2]">
              <span className="block overflow-hidden pb-1">
                <span className="conv-headline-line conv-reveal opacity-0 block">
                  A little more light
                </span>
              </span>
              <span className="block overflow-hidden pb-1.5">
                <span className="conv-headline-line conv-reveal opacity-0 block">
                  for everyday living.
                </span>
              </span>
            </h1>

            <div
              data-temporal-ghost
              aria-hidden="true"
              className="opacity-0 pointer-events-none absolute inset-0 font-serif text-[clamp(2.5rem,5.2vw,4.75rem)] leading-[0.98] tracking-[-0.02em] text-[#E7B775]/55 select-none"
            >
              <span className="block pb-1">A little more light</span>
              <span className="block pb-1.5">for everyday living.</span>
            </div>
          </div>

          <p
            data-distort-anchor="0.26,0.6"
            data-distort-weight="1.0"
            className="conv-description conv-reveal opacity-0 text-sm sm:text-base md:text-[17px] leading-[1.65] text-[#C8B8A6] max-w-md mb-6 md:mb-9"
          >
            Auren brings warm, comfortable illumination to bedside tables, living spaces, and the
            corners where everyday moments happen.
          </p>

          <div
            data-distort-anchor="0.2,0.72"
            data-distort-weight="1.05"
            className="conv-cta conv-reveal opacity-0 relative inline-block pointer-events-auto"
          >
            <button
              type="button"
              onClick={handleNavClick}
              className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#F2E5D2] text-[#29231F] text-xs sm:text-[13px] font-semibold tracking-[0.12em] uppercase hover:bg-[#E7B775] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              <span>Shop the lamp</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>

            <div
              data-temporal-ghost
              aria-hidden="true"
              className="opacity-0 pointer-events-none absolute inset-0 rounded-full border border-[#E7B775]/50"
            />
          </div>
        </div>

        {/* Right: 2.5D Auren Table Lamp seated on the dark tabletop */}
        <div
          data-distort-anchor="0.74,0.58"
          data-distort-weight="1.1"
          className="conv-lamp-wrap conv-reveal opacity-0 relative w-full md:w-[48%] flex justify-center md:justify-end items-end self-end pb-[4vh] md:pb-[7vh]"
        >
          <AurenLamp
            className="w-[220px] sm:w-[270px] md:w-[370px] lg:w-[430px] aspect-[420/520]"
            glowIntensity={1.0}
            withEcho
          />
        </div>
      </section>
    </div>
  )
}
