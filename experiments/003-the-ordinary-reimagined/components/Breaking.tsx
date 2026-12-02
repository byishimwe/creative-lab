/**
 * Breaking — Clean #14100D Void Transition Veil
 *
 * Bridges the tightest crumpled paper core (p = 0.65) into the dark #14100D
 * Interlude surface without conflicting slab overlays.
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

interface BreakingProps {
  /** Scroll-driven progress ref (0..1) across the Breaking handoff */
  progressRef: MutableRefObject<number>
}

export function Breaking({ progressRef }: BreakingProps) {
  const veilRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!veilRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true })
      tl.fromTo(veilRef.current, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.inOut' }, 0)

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
    }, veilRef)

    return () => {
      window.cancelAnimationFrame(rafId)
      ctx.revert()
    }
  }, [progressRef, reducedMotion])

  return (
    <div
      ref={veilRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none bg-[#14100D] opacity-0"
    />
  )
}
