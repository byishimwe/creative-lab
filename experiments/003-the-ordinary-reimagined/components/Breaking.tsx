/**
 * Breaking — Moment 08: The Familiar Presentation Gives Way
 *
 * Orchestrates the continuous architectural transition between
 * ConventionalWebsite (still mounted while collapsing) and ExtraordinaryWebsite.
 * Coordinates with Scene.tsx's camera sweep and lighting shift into deep umber.
 */

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'

export function Breaking() {
  const rootRef = useRef<HTMLDivElement>(null)
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const config = useExperienceStore((s) => s.config)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (!rootRef.current) return

    const ctx = gsap.context(() => {
      const totalSec = reducedMotion ? 0.85 : config.breakingDuration / 1000
      const tl = gsap.timeline({
        onComplete: () => {
          transitionTo('revelation')
        },
      })

      if (reducedMotion) {
        tl.fromTo(
          '.break-veil',
          { opacity: 0 },
          { opacity: 0.72, duration: totalSec * 0.45, ease: 'power2.inOut' }
        ).to('.break-veil', { opacity: 0, duration: totalSec * 0.55, ease: 'power2.out' })
        return
      }

      // Architectural shear planes sweep across & part to unveil the dark Light as Space room
      tl.fromTo(
        '.break-slab-top',
        { yPercent: -100, opacity: 0.92 },
        { yPercent: 0, opacity: 0.92, duration: totalSec * 0.36, ease: 'power4.inOut' }
      )
        .fromTo(
          '.break-slab-bottom',
          { yPercent: 100, opacity: 0.92 },
          { yPercent: 0, opacity: 0.92, duration: totalSec * 0.36, ease: 'power4.inOut' },
          '<'
        )
        // Warm amber light seam emerges from the lamp's illumination
        .fromTo(
          '.break-amber-seam',
          { scaleX: 0.15, opacity: 0 },
          { scaleX: 1, opacity: 0.85, duration: totalSec * 0.28, ease: 'power2.out' },
          '-=0.18'
        )
        // Architectural slabs part, revealing the newly swept Light as Space 3D environment
        .to('.break-slab-top', {
          yPercent: -105,
          opacity: 0,
          duration: totalSec * 0.42,
          ease: 'power3.inOut',
        })
        .to(
          '.break-slab-bottom',
          {
            yPercent: 105,
            opacity: 0,
            duration: totalSec * 0.42,
            ease: 'power3.inOut',
          },
          '<'
        )
        .to(
          '.break-amber-seam',
          {
            opacity: 0,
            scaleY: 8,
            duration: totalSec * 0.38,
            ease: 'power2.out',
          },
          '<'
        )
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [transitionTo, config.breakingDuration, reducedMotion])

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
    >
      <div className="break-veil opacity-0 absolute inset-0 bg-[#171310]" />
      <div className="break-slab-top absolute top-0 left-0 right-0 h-1/2 bg-[#171310] will-change-transform" />
      <div className="break-slab-bottom absolute bottom-0 left-0 right-0 h-1/2 bg-[#171310] will-change-transform" />
      <div
        className="break-amber-seam opacity-0 absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, rgba(231,183,117,0) 0%, rgba(231,183,117,0.9) 28%, rgba(242,229,210,0.95) 55%, rgba(231,183,117,0) 100%)',
        }}
      />
    </div>
  )
}
