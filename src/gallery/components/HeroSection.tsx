import gsap from 'gsap'
import React, { useEffect, useRef } from 'react'

type HeroSectionProps = {
  reducedMotion: boolean
  onEnterStudies: () => void
  onHoverCta: () => void
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  reducedMotion,
  onEnterStudies,
  onHoverCta,
}) => {
  const rootRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el || reducedMotion) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-eyebrow', { y: 12, opacity: 0, duration: 0.55 }, 0.05)
        .from('.hero-line-serif', { yPercent: 105, duration: 0.72 }, 0.12)
        .from('.hero-line-sans', { yPercent: 105, duration: 0.75 }, 0.22)
        .from('.hero-cta', { y: 14, opacity: 0, duration: 0.55 }, 0.38)
    }, el)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section ref={rootRef} className="hero-section" aria-label="The Optical Sanctuary">
      <p className="hero-eyebrow">INDEPENDENT INTERACTIVE STUDIES</p>
      <h1 className="hero-title">
        <span className="hero-line-wrap">
          <span className="hero-line-serif">Studies in</span>
        </span>
        <span className="hero-line-wrap">
          <span className="hero-line-sans">living light.</span>
        </span>
      </h1>
      <button
        type="button"
        className="hero-cta"
        onClick={onEnterStudies}
        onMouseEnter={onHoverCta}
      >
        <span>Enter Studies</span>
        <span aria-hidden="true">↘</span>
      </button>
    </section>
  )
}
