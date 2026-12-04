/**
 * MonologueTwo — Act 05: The Physical Dimmer (0% -> 100%)
 *
 * Pure tactile light awakening directly into ExtraordinaryWebsite:
 * - Full-bleed living room illumination 1:1 aligned with ExtraordinaryWebsite.tsx
 *   (dark radial shadow mask expanding from the lamp dome/stem + brightness/contrast exposure)
 * - Minimal architectural dimmer scale (1px vertical track on desktop, compact horizontal on mobile)
 *   with warm #E7B775 fill, 5px indicator dot, and tabular-nums mono readout (0% · 1800K -> 100% · 2700K)
 * - Three crisp narrative beats anchored in the left dark shadow pocket using masked baseline rises
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import extraordinaryLampHero from '../assets/extraordinary-lamp-hero.jpg'

interface MonologueTwoProps {
  /** Monologue 2 normalized progress ref (0..1), updated at 60fps by Act 2 orchestrator */
  progressRef: MutableRefObject<number>
  reducedMotion: boolean
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export function MonologueTwo({ progressRef, reducedMotion }: MonologueTwoProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const heroImgRef = useRef<HTMLImageElement>(null)
  const shadowMaskRef = useRef<HTMLDivElement>(null)
  const dimmerDesktopRef = useRef<HTMLDivElement>(null)
  const dimmerFillDesktopRef = useRef<HTMLDivElement>(null)
  const dimmerDotDesktopRef = useRef<HTMLDivElement>(null)
  const dimmerReadoutDesktopRef = useRef<HTMLSpanElement>(null)
  const dimmerMobileRef = useRef<HTMLDivElement>(null)
  const dimmerFillMobileRef = useRef<HTMLDivElement>(null)
  const dimmerDotMobileRef = useRef<HTMLDivElement>(null)
  const dimmerReadoutMobileRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!rootRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })

      // Beat 1 (t = 0.00 -> 0.32)
      if (reducedMotion) {
        tl.fromTo('.m2-b1-wrap', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.0)
          .to('.m2-b1-wrap', { opacity: 0, duration: 0.04 }, 0.28)
      } else {
        tl.set('.m2-b1-wrap', { opacity: 1 }, 0.0)
          .fromTo(
            '.m2-b1-line',
            { yPercent: 108, opacity: 0.001 },
            { yPercent: 0, opacity: 1, duration: 0.05, ease: 'power3.out' },
            0.0
          )
          .to(
            '.m2-b1-line',
            { yPercent: -105, opacity: 0, duration: 0.045, ease: 'power2.in' },
            0.275
          )
      }

      // Beat 2 (t = 0.33 -> 0.65)
      if (reducedMotion) {
        tl.fromTo('.m2-b2-wrap', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.33)
          .to('.m2-b2-wrap', { opacity: 0, duration: 0.04 }, 0.61)
      } else {
        tl.set('.m2-b2-wrap', { opacity: 1 }, 0.33)
          .fromTo(
            '.m2-b2-line',
            { yPercent: 108, opacity: 0.001 },
            { yPercent: 0, opacity: 1, duration: 0.05, ease: 'power3.out' },
            0.33
          )
          .to(
            '.m2-b2-line',
            { yPercent: -105, opacity: 0, duration: 0.045, ease: 'power2.in' },
            0.605
          )
      }

      // Beat 3 (t = 0.66 -> 0.94 — completely tucked out to opacity 0 by t = 0.94)
      if (reducedMotion) {
        tl.fromTo('.m2-b3-wrap', { opacity: 0 }, { opacity: 1, duration: 0.04 }, 0.66)
          .to('.m2-b3-wrap', { opacity: 0, duration: 0.04 }, 0.90)
      } else {
        tl.set('.m2-b3-wrap', { opacity: 1 }, 0.66)
          .fromTo(
            '.m2-b3-line',
            { yPercent: 108, opacity: 0.001 },
            { yPercent: 0, opacity: 1, duration: 0.05, stagger: 0.012, ease: 'power3.out' },
            0.66
          )
          .to(
            '.m2-b3-line',
            { yPercent: -105, opacity: 0, duration: 0.045, stagger: 0.008, ease: 'power2.in' },
            0.895
          )
      }

      let current = progressRef.current
      let lastPct = -1

      const applyVisuals = (t: number) => {
        tl.progress(t)

        // 1. Living room light awakening (t = 0.00 -> 0.92)
        const lightT = smoothstep(0.0, 0.92, t)
        if (heroImgRef.current) {
          const brightness = 0.18 + 0.82 * lightT
          const contrast = 1.12 - 0.12 * lightT
          heroImgRef.current.style.filter = `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)})`
        }

        if (shadowMaskRef.current) {
          const innerClear = lightT * 115
          const outerDark = 10 + lightT * 155
          const darkAlpha = 0.985 * (1 - smoothstep(0.55, 0.95, lightT))
          const midAlpha = 0.88 * (1 - smoothstep(0.4, 0.92, lightT))
          shadowMaskRef.current.style.background = `radial-gradient(circle at 68% 52%, rgba(14, 11, 9, ${(0.18 * (1 - lightT)).toFixed(3)}) ${innerClear.toFixed(1)}%, rgba(14, 11, 9, ${midAlpha.toFixed(3)}) ${(innerClear + (outerDark - innerClear) * 0.45).toFixed(1)}%, rgba(14, 11, 9, ${darkAlpha.toFixed(3)}) ${outerDark.toFixed(1)}%)`
        }

        // 2. Dimmer scale fade (0.00 -> 0.04 in, 0.91 -> 0.97 out) & fill/readout
        const dimmerIn = smoothstep(0.0, 0.04, t)
        const dimmerOut = 1 - smoothstep(0.91, 0.97, t)
        const dimmerOpacity = (dimmerIn * dimmerOut).toFixed(3)

        const pct = clamp01(t / 0.94) * 100
        const pctRounded = Math.round(pct)

        if (dimmerDesktopRef.current) dimmerDesktopRef.current.style.opacity = dimmerOpacity
        if (dimmerMobileRef.current) dimmerMobileRef.current.style.opacity = dimmerOpacity

        if (dimmerFillDesktopRef.current) dimmerFillDesktopRef.current.style.height = `${pct.toFixed(2)}%`
        if (dimmerDotDesktopRef.current) dimmerDotDesktopRef.current.style.bottom = `${pct.toFixed(2)}%`
        if (dimmerReadoutDesktopRef.current) {
          dimmerReadoutDesktopRef.current.style.bottom = `${pct.toFixed(2)}%`
        }

        if (dimmerFillMobileRef.current) dimmerFillMobileRef.current.style.width = `${pct.toFixed(2)}%`
        if (dimmerDotMobileRef.current) dimmerDotMobileRef.current.style.left = `${pct.toFixed(2)}%`

        if (pctRounded !== lastPct) {
          lastPct = pctRounded
          const label = `${pctRounded}% · ${Math.round(1800 + pctRounded * 9)}K`
          if (dimmerReadoutDesktopRef.current) dimmerReadoutDesktopRef.current.textContent = label
          if (dimmerReadoutMobileRef.current) dimmerReadoutMobileRef.current.textContent = label
        }
      }

      applyVisuals(current)

      const loop = () => {
        const target = progressRef.current
        if (reducedMotion) {
          current = target
        } else {
          current += (target - current) * 0.14
        }
        applyVisuals(clamp01(current))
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
      {/* Full-bleed living room photo 1:1 aligned with ExtraordinaryWebsite.tsx */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-0 right-0 bottom-0 h-[50vh] md:inset-0 md:h-auto">
          <img
            ref={heroImgRef}
            src={extraordinaryLampHero}
            alt=""
            className="w-full h-full object-cover object-[76%_82%] md:object-[72%_66%]"
            style={{ filter: 'brightness(0.18) contrast(1.12)' }}
          />
        </div>

        {/* Expanding radial shadow enclosure centered on the lamp dome/stem */}
        <div ref={shadowMaskRef} className="absolute inset-0 pointer-events-none" />
      </div>

      {/* Desktop Architectural Dimmer Scale */}
      <div
        ref={dimmerDesktopRef}
        aria-hidden="true"
        className="hidden sm:flex opacity-0 absolute left-[47%] lg:left-[49%] top-1/2 -translate-y-1/2 flex-col items-center"
      >
        <div className="relative w-[1px] h-[38vh] sm:h-[44vh] bg-[#F2E5D2]/18">
          <div
            ref={dimmerFillDesktopRef}
            className="absolute bottom-0 inset-x-0 bg-[#E7B775]"
            style={{ height: '0%' }}
          />
          <div
            ref={dimmerDotDesktopRef}
            className="absolute left-1/2 -translate-x-1/2 translate-y-1/2 w-[5px] h-[5px] rounded-full bg-[#E7B775]"
            style={{ bottom: '0%' }}
          />
          <span
            ref={dimmerReadoutDesktopRef}
            className="absolute left-4 translate-y-1/2 font-mono text-[11px] tracking-[0.12em] text-[#F2E5D2]/55 tabular-nums whitespace-nowrap"
            style={{ bottom: '0%' }}
          >
            0% · 1800K
          </span>
        </div>
      </div>

      {/* Mobile Compact Horizontal Dimmer Scale */}
      <div
        ref={dimmerMobileRef}
        aria-hidden="true"
        className="flex sm:hidden opacity-0 absolute bottom-7 left-1/2 -translate-x-1/2 flex-col items-center gap-2.5 w-[58vw] max-w-[240px]"
      >
        <div className="relative h-[1px] w-full bg-[#F2E5D2]/18">
          <div
            ref={dimmerFillMobileRef}
            className="absolute left-0 inset-y-0 bg-[#E7B775]"
            style={{ width: '0%' }}
          />
          <div
            ref={dimmerDotMobileRef}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[5px] h-[5px] rounded-full bg-[#E7B775]"
            style={{ left: '0%' }}
          />
        </div>
        <span
          ref={dimmerReadoutMobileRef}
          className="font-mono text-[11px] tracking-[0.12em] text-[#F2E5D2]/55 tabular-nums whitespace-nowrap"
        >
          0% · 1800K
        </span>
      </div>

      {/* Left Dark Shadow Pocket — Three Crisp Narrative Beats */}
      <div className="absolute left-[6%] sm:left-[8%] top-[22%] sm:top-1/2 sm:-translate-y-1/2 w-[88vw] sm:w-[min(36vw,480px)] sm:max-w-[36vw] text-left">
        {/* Beat 1 */}
        <div className="m2-b1-wrap opacity-0">
          <h2 className="font-serif text-[clamp(1.85rem,3.4vw,3.15rem)] leading-[1.12] tracking-[-0.02em] text-[#F2E5D2]">
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-3">
              <span className="m2-b1-line opacity-0 block">
                What if the <span className="italic text-[#E7B775]">formula</span>
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-3">
              <span className="m2-b1-line opacity-0 block">stepped aside—</span>
            </span>
          </h2>
        </div>

        {/* Beat 2 */}
        <div className="m2-b2-wrap opacity-0 absolute inset-x-0 top-0">
          <h2 className="font-serif text-[clamp(1.85rem,3.4vw,3.15rem)] leading-[1.12] tracking-[-0.02em] text-[#F2E5D2]">
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-3">
              <span className="m2-b2-line opacity-0 block">—and the product itself</span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-3">
              <span className="m2-b2-line opacity-0 block">
                shaped the <span className="italic text-[#E7B775]">presentation</span>?
              </span>
            </span>
          </h2>
        </div>

        {/* Beat 3 */}
        <div className="m2-b3-wrap opacity-0 absolute inset-x-0 top-0">
          <h2 className="font-serif text-[clamp(1.85rem,3.4vw,3.15rem)] leading-[1.12] tracking-[-0.02em] text-[#F2E5D2]">
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-3">
              <span className="m2-b3-line opacity-0 block">Same product.</span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-3">
              <span className="m2-b3-line opacity-0 block">
                Presented in its <span className="italic text-[#E7B775]">own light.</span>
              </span>
            </span>
          </h2>
        </div>
      </div>
    </div>
  )
}
