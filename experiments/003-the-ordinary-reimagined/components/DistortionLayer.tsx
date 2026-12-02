/**
 * DistortionLayer — Scroll-Driven 2D/2.5D Paper Crease & Facet Overlay
 *
 * Pointer movement NEVER causes distortion.
 * Renders:
 * 1. Crisp diagonal & intersecting crease network (0.00 -> 0.35)
 * 2. 7 angled folded-paper shard/facet overlays (0.18 -> 1.00)
 * driven strictly by `distortionEngine.smoothedCrumple`.
 */

import { useEffect, useRef } from 'react'
import { distortionEngine, getPaperFacetTransforms } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'

const CREASE_LINES: ReadonlyArray<{
  id: string
  top: string
  left: string
  width: string
  angle: number
  delay: number
}> = [
  { id: 'c1', top: '24%', left: '-10%', width: '125%', angle: -18, delay: 0.0 },
  { id: 'c2', top: '62%', left: '-12%', width: '130%', angle: 14, delay: 0.06 },
  { id: 'c3', top: '44%', left: '-15%', width: '135%', angle: -34, delay: 0.12 },
  { id: 'c4', top: '48%', left: '-15%', width: '135%', angle: 36, delay: 0.18 },
  { id: 'c5', top: '16%', left: '15%', width: '90%', angle: 76, delay: 0.24 },
]

export function DistortionLayer() {
  const creaseGroupRef = useRef<HTMLDivElement>(null)
  const facetRefs = useRef<(HTMLDivElement | null)[]>([])
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  useEffect(() => {
    if (reducedMotion) return
    let rafId = 0

    const render = () => {
      const f = distortionEngine.smoothedCrumple

      if (creaseGroupRef.current) {
        const creaseAlpha = Math.min(1, f / 0.35)
        creaseGroupRef.current.style.opacity = creaseAlpha.toFixed(3)
        const children = creaseGroupRef.current.children
        for (let i = 0; i < CREASE_LINES.length; i++) {
          const el = children[i] as HTMLElement | undefined
          if (!el) continue
          const localT = Math.max(0, Math.min(1, (f - CREASE_LINES[i].delay) / 0.22))
          el.style.opacity = localT.toFixed(3)
        }
      }

      const facets = getPaperFacetTransforms(f)
      for (let i = 0; i < facets.length; i++) {
        const el = facetRefs.current[i]
        const t = facets[i]
        if (!el) continue
        el.style.opacity = t.opacity.toFixed(3)
        el.style.transform = `perspective(1200px) translate3d(${t.translateX.toFixed(2)}vw, ${t.translateY.toFixed(2)}vh, 0) rotateX(${t.rotateX.toFixed(2)}deg) rotateY(${t.rotateY.toFixed(2)}deg) rotateZ(${t.rotateZ.toFixed(2)}deg) scale(${t.scale.toFixed(4)})`
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [reducedMotion])

  if (reducedMotion) {
    return null
  }

  const initialFacets = getPaperFacetTransforms(0)

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-25 pointer-events-none overflow-hidden"
    >
      {/* 1. Diagonal & intersecting crease network */}
      <div ref={creaseGroupRef} className="absolute inset-0 opacity-0">
        {CREASE_LINES.map((line) => (
          <div
            key={line.id}
            className="absolute h-[14px] origin-center opacity-0"
            style={{
              top: line.top,
              left: line.left,
              width: line.width,
              transform: `rotate(${line.angle}deg)`,
              background:
                'linear-gradient(180deg, rgba(20,16,13,0) 0%, rgba(20,16,13,0.16) 44%, rgba(255,252,247,0.85) 50%, rgba(20,16,13,0.11) 56%, rgba(20,16,13,0) 100%)',
            }}
          />
        ))}
      </div>

      {/* 2. 7 angled folded-paper shard/facet overlays */}
      {initialFacets.map((facet, idx) => (
        <div
          key={facet.id}
          ref={(el) => {
            facetRefs.current[idx] = el
          }}
          className="absolute inset-0 opacity-0 will-change-transform"
          style={{
            clipPath: facet.clipPath,
            background: facet.gradient,
            boxShadow: 'inset 0 0 0 1px rgba(255, 250, 242, 0.35)',
          }}
        />
      ))}
    </div>
  )
}
