/**
 * Breaking — Scene 19: The Familiar Presentation Gives Way
 *
 * Orchestrates the motivated structural collapse of ConventionalWebsite
 * into the dark #14100D exhibition stage of the Interlude.
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { EDITORIAL_OUT, SOFT_IO } from '../motionTokens'

export function Breaking() {
  const rootRef = useRef<HTMLDivElement>(null)
  const enterInterlude = useExperienceStore((s) => s.enterInterlude)
  const config = useExperienceStore((s) => s.config)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return

    const ctx = gsap.context(() => {
      const totalSec = reducedMotion ? 0.65 : config.breakingDuration / 1000
      const tl = gsap.timeline({
        onComplete: () => {
          enterInterlude()
        },
      })

      if (reducedMotion) {
        tl.fromTo(
          '.break-veil',
          { opacity: 0 },
          { opacity: 1, duration: totalSec, ease: 'power2.inOut' }
        )
        return
      }

      // 1. Crisp warm-amber pressure fracture seam across the collapsing Ordinary site
      tl.fromTo(
        '.break-amber-seam',
        { scaleX: 0.08, opacity: 0 },
        { scaleX: 1, opacity: 0.95, duration: totalSec * 0.28, ease: EDITORIAL_OUT }
      )
        // 2. Structural compression veil settles over the fractured website into #14100D
        .fromTo(
          '.break-veil',
          { opacity: 0 },
          { opacity: 1, duration: totalSec * 0.52, ease: SOFT_IO },
          totalSec * 0.16
        )
        // 3. Amber seam releases outward as the Interlude surface takes over
        .to(
          '.break-amber-seam',
          { opacity: 0, scaleY: 6, duration: totalSec * 0.35, ease: EDITORIAL_OUT },
          totalSec * 0.5
        )
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [enterInterlude, config.breakingDuration, reducedMotion])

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
