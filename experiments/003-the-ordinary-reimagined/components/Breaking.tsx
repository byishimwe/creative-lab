/**
 * Breaking — Scene 19: The Familiar Presentation Gives Way (Scroll-Driven)
 *
 * Orchestrates the motivated structural collapse of ConventionalWebsite
 * into the dark #14100D exhibition stage of the Interlude across p = 0.63 -> 0.67.
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { EDITORIAL_OUT, SOFT_IO } from '../motionTokens'

interface BreakingProps {
  /** Scroll-driven progress ref (0..1) across the Breaking runway */
  progressRef: MutableRefObject<number>
}

export function Breaking({ progressRef }: BreakingProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })

      if (reducedMotion) {
        tl.fromTo(
          '.break-veil',
          { opacity: 0 },
          { opacity: 1, duration: 0.7, ease: 'power2.inOut' },
          0
        )
      } else {
        // 1. Crisp warm-amber pressure fracture seam across the collapsing Ordinary site
        tl.fromTo(
          '.break-amber-seam',
          { scaleX: 0.08, opacity: 0 },
          { scaleX: 1, opacity: 0.95, duration: 0.28, ease: EDITORIAL_OUT },
          0
        )
          // 2. Structural compression veil settles over the fractured website into #14100D
          .fromTo(
            '.break-veil',
            { opacity: 0 },
            { opacity: 1, duration: 0.52, ease: SOFT_IO },
            0.16
          )
          // 3. Amber seam releases outward as the Interlude surface takes over
          .to(
            '.break-amber-seam',
            { opacity: 0, scaleY: 6, duration: 0.35, ease: EDITORIAL_OUT },
            0.5
          )
      }

      let current = progressRef.current
      tl.progress(current)

      const loop = () => {
        const target = progressRef.current
        if (reducedMotion) {
          current = target
        } else {
          current += (target - current) * 0.16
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
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
    >
      <div className="break-veil opacity-0 absolute inset-0 bg-[#14100D]" />
      <div
        className="break-amber-seam opacity-0 absolute top-1/2 left-0 right-0 h-[1.5px] -translate-y-1/2 will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, rgba(231,183,117,0) 0%, rgba(231,183,117,0.92) 30%, rgba(242,229,210,0.95) 55%, rgba(231,183,117,0) 100%)',
        }}
      />
    </div>
  )
}
