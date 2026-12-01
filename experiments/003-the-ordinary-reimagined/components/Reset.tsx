/**
 * Reset — Moment 02: Nothing Remains
 *
 * Complete, intentional blank dark-umber viewport separating
 * the prologue from the central narrative question.
 */

import { useEffect } from 'react'
import { useExperienceStore } from '../experienceStore'

export function Reset() {
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    const duration = reducedMotion ? 800 : 1400
    const timer = window.setTimeout(() => {
      transitionTo('question')
    }, duration)

    return () => window.clearTimeout(timer)
  }, [transitionTo, reducedMotion])

  return <div aria-hidden="true" className="fixed inset-0 z-20 bg-[#14100D]" />
}
