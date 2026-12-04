/**
 * MonologueTwo — Act 05: Two-Stage Physical Light Awakening
 *
 * - Full-bleed living room illumination 1:1 aligned with ExtraordinaryWebsite.tsx:
 *   1. Global exposure ramp (t = 0.00 -> 0.94): brightness(0.08 -> 1.0), contrast(1.25 -> 1.0), saturate(0.75 -> 1.0)
 *   2. Directional downward cone under the shade (t = 0.00 -> 0.35, fading to 0 by t = 0.90)
 * - Three crisp, thesis-aligned beats in the left dark shadow pocket using chiaroscuro focus animations
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import extraordinaryLampHero from '../assets/extraordinary-lamp-hero.webp'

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
  const coneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!rootRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })

      // Beat 1 (t = 0.02 -> 0.32)
      if (reducedMotion) {
        tl.fromTo('.m2-b1', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.02)
          .to('.m2-b1', { opacity: 0, duration: 0.045 }, 0.275)
      } else {
        tl.fromTo(
          '.m2-b1',
          { opacity: 0, y: 12, filter: 'blur(5px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.06, ease: 'power3.out' },
          0.02
        ).to(
          '.m2-b1',
          { opacity: 0, y: -10, filter: 'blur(4px)', duration: 0.05, ease: 'power2.in' },
          0.27
        )
      }

      // Beat 2 (t = 0.34 -> 0.64)
      if (reducedMotion) {
        tl.fromTo('.m2-b2', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.34)
          .to('.m2-b2', { opacity: 0, duration: 0.045 }, 0.595)
      } else {
        tl.fromTo(
          '.m2-b2',
          { opacity: 0, y: 12, filter: 'blur(5px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.06, ease: 'power3.out' },
          0.34
        ).to(
          '.m2-b2',
          { opacity: 0, y: -10, filter: 'blur(4px)', duration: 0.05, ease: 'power2.in' },
          0.59
        )
      }

      // Beat 3 (t = 0.66 -> 0.94)
      if (reducedMotion) {
        tl.fromTo('.m2-b3', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.66)
          .to('.m2-b3', { opacity: 0, duration: 0.05 }, 0.89)
      } else {
        tl.fromTo(
          '.m2-b3',
          { opacity: 0, y: 12, filter: 'blur(5px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.06, ease: 'power3.out' },
          0.66
        ).to(
          '.m2-b3',
          { opacity: 0, y: -10, filter: 'blur(4px)', duration: 0.05, ease: 'power2.in' },
          0.89
        )
      }

      let current = progressRef.current

      const applyVisuals = (t: number) => {
        tl.progress(t)

        // Stage 1: Global exposure ramp (t = 0.00 -> 0.94) + smooth opacity entry (t = 0.00 -> 0.08)
        const expT = smoothstep(0.0, 0.94, t)
        const imgOpacity = smoothstep(0.0, 0.08, t)
        if (heroImgRef.current) {
          const brightness = 0.14 + 0.86 * expT
          const contrast = 1.25 - 0.25 * expT
          const saturate = 0.75 + 0.25 * expT
          heroImgRef.current.style.opacity = imgOpacity.toFixed(3)
          heroImgRef.current.style.filter = `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)})`
        }

        // Stage 2: Directional downward cone under the shade (t = 0.00 -> 0.35, fading to 0 by t = 0.90)
        if (coneRef.current) {
          const coneIn = smoothstep(0.0, 0.35, t)
          const coneOut = 1 - smoothstep(0.45, 0.9, t)
          coneRef.current.style.opacity = (coneIn * coneOut * 0.48).toFixed(3)
        }
      }

      applyVisuals(current)

      const loop = () => {
        const target = progressRef.current
        if (reducedMotion) {
          current = target
        } else {
          current += (target - current) * 0.16
          if (Math.abs(target - current) > 0.035) {
            current = target - Math.sign(target - current) * 0.035
          }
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
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden bg-[#14100D] text-[#F2E5D2]"
    >
      {/* Full-bleed living room photo 1:1 aligned with ExtraordinaryWebsite.tsx */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-0 right-0 bottom-0 h-[48vh] md:inset-0 md:h-auto">
          <img
            ref={heroImgRef}
            src={extraordinaryLampHero}
            alt=""
            className="w-full h-full object-cover object-[76%_82%] md:object-[72%_66%]"
            style={{ opacity: 0, filter: 'brightness(0.14) contrast(1.25) saturate(0.75)' }}
          />
        </div>

        {/* Mobile top-edge feather so the photo melts seamlessly into #14100D */}
        <div
          className="md:hidden absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, #14100D 0%, #14100D 42%, rgba(20, 16, 13, 0.72) 52%, rgba(20, 16, 13, 0) 68%)',
          }}
        />

        {/* Directional downward warm cone under the lamp dome onto stem & plinth */}
        <div
          ref={coneRef}
          className="opacity-0 absolute right-[6%] md:right-[16%] bottom-[8%] md:top-[36%] w-[52vw] md:w-[26vw] h-[34vh] md:h-[52vh] mix-blend-screen pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 65% 85% at 50% 15%, rgba(231, 183, 117, 0.55) 0%, rgba(231, 183, 117, 0.18) 45%, rgba(231, 183, 117, 0) 78%)',
            filter: 'blur(24px)',
          }}
        />
      </div>

      {/* Left Dark Shadow Pocket — Three Chiaroscuro Narrative Beats */}
      <div className="absolute left-[6%] sm:left-[8%] top-[15%] sm:top-1/2 sm:-translate-y-1/2 w-[88vw] sm:w-[min(38vw,500px)] text-left">
        <h2 className="m2-b1 opacity-0 font-serif text-[clamp(1.9rem,7.2vw,3.15rem)] sm:text-[clamp(1.85rem,3.4vw,3.15rem)] leading-[1.12] tracking-[-0.02em] text-[#F2E5D2]">
          What if the <span className="italic text-[#E7B775]">formula</span>
          <br />
          stepped aside—
        </h2>

        <h2 className="m2-b2 opacity-0 absolute inset-x-0 top-0 font-serif text-[clamp(1.9rem,7.2vw,3.15rem)] sm:text-[clamp(1.85rem,3.4vw,3.15rem)] leading-[1.12] tracking-[-0.02em] text-[#F2E5D2]">
          —and the product shaped
          <br />
          the <span className="italic text-[#E7B775]">experience</span>?
        </h2>

        <h2 className="m2-b3 opacity-0 absolute inset-x-0 top-0 font-serif text-[clamp(1.9rem,7.2vw,3.15rem)] sm:text-[clamp(1.85rem,3.4vw,3.15rem)] leading-[1.12] tracking-[-0.02em] text-[#F2E5D2]">
          Same product.
          <br />
          Presented on its <span className="italic text-[#E7B775]">own terms.</span>
        </h2>
      </div>
    </div>
  )
}
