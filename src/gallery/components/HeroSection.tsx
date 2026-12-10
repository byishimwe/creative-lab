import gsap from 'gsap'
import React, { useEffect, useRef, useState } from 'react'
import { formatStudyNumber } from '../data/experiments'

type HeroSectionProps = {
  publishedCount: number
  scrollFactor: number
  reducedMotion: boolean
  onExploreStudies: () => void
  onHoverCta: () => void
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  publishedCount,
  scrollFactor,
  reducedMotion,
  onExploreStudies,
  onHoverCta,
}) => {
  const rootRef = useRef<HTMLElement | null>(null)
  const [magnetic, setMagnetic] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const el = rootRef.current
    if (!el || reducedMotion) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-headline', { y: 18, opacity: 0, duration: 0.7 }, 0.08)
        .from('.hero-subtitle', { y: 14, opacity: 0, duration: 0.65 }, 0.18)
        .from('.hero-cta', { y: 12, opacity: 0, duration: 0.55 }, 0.28)
        .from('.hero-bottom-meta', { opacity: 0, duration: 0.6 }, 0.35)
    }, el)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleCtaMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 10
    const dy = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 6
    setMagnetic({ x: Number(dx.toFixed(2)), y: Number(dy.toFixed(2)) })
  }

  const handleCtaLeave = () => setMagnetic({ x: 0, y: 0 })

  const scrollCueOpacity = Math.max(0, 1 - scrollFactor * 3.5)

  return (
    <section ref={rootRef} className="hero-section" aria-label="Creative Lab introduction">
      <div className="hero-center">
        <h1 className="hero-headline">
          Digital things,
          <br />
          made to be explored.
        </h1>
        <p className="hero-subtitle">
          An ongoing collection of independent interactive studies in motion, material, and
          perception.
        </p>
        <button
          type="button"
          className="hero-cta"
          onClick={onExploreStudies}
          onMouseEnter={onHoverCta}
          onPointerMove={handleCtaMove}
          onPointerLeave={handleCtaLeave}
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `translate3d(${magnetic.x}px, ${magnetic.y}px, 0)`,
                }
          }
        >
          <span>Explore studies</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="hero-bottom-meta" style={{ opacity: scrollCueOpacity }}>
        <span className="hero-count">
          {formatStudyNumber(publishedCount)} {publishedCount === 1 ? 'study' : 'studies'} · Ongoing
        </span>
        <span className="hero-scroll-cue" aria-hidden="true">
          <span>Scroll to explore</span>
          <span className="hero-scroll-arrow">↓</span>
        </span>
      </div>
    </section>
  )
}
