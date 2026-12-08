import gsap from 'gsap'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  formatStudyNumber,
  getExperimentHref,
  getExperimentSourceUrl,
  type ExperimentRecord,
} from '../data/experiments'
import { getStudyTheme, type StudyStageFrame, type StudyTheme } from '../data/studyThemes'

type StudyStageProps = {
  experiment: ExperimentRecord
  theme: StudyTheme
  nextExperiment: ExperimentRecord | null
  reducedMotion: boolean
  overlayOpen: boolean
  onLaunchExperiment: (experiment: ExperimentRecord) => void
  onSelectNextStudy: (experiment: ExperimentRecord) => void
  onHoverInteractive: () => void
}

function CinemaPlate({
  frame,
  className = '',
  reducedMotion,
}: {
  frame: StudyStageFrame
  className?: string
  reducedMotion: boolean
}) {
  const frameRef = useRef<HTMLDivElement | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !frameRef.current) return
    const rect = frameRef.current.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5
    setTilt({
      rx: Number((-ny * 3.2).toFixed(2)),
      ry: Number((nx * 3.2).toFixed(2)),
    })
  }

  const handleLeave = () => setTilt({ rx: 0, ry: 0 })

  return (
    <figure className={`editorial-plate ${className}`.trim()}>
      <div
        ref={frameRef}
        className="editorial-plate__frame"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={
          reducedMotion
            ? undefined
            : {
                transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }
        }
      >
        {frame.kind === 'image' && frame.src ? (
          <img
            className="editorial-plate__img"
            src={frame.src}
            alt={frame.alt}
            loading="lazy"
            style={{
              objectPosition: frame.cropPosition ?? '50% 50%',
              transform: frame.zoom ? `scale(${frame.zoom})` : undefined,
            }}
          />
        ) : (
          <div className="stage-specimen">
            <div className="stage-specimen__grid">
              {(frame.specimenWords ?? []).map((word) => (
                <span key={word} className="stage-specimen__word">
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <figcaption className="editorial-plate__caption">
        <span className="editorial-plate__code">{frame.caption}</span>
        {frame.detailNote && <span className="editorial-plate__note">{frame.detailNote}</span>}
      </figcaption>
    </figure>
  )
}

export const StudyStage: React.FC<StudyStageProps> = ({
  experiment,
  theme,
  nextExperiment,
  reducedMotion,
  overlayOpen,
  onLaunchExperiment,
  onSelectNextStudy,
  onHoverInteractive,
}) => {
  const rootRef = useRef<HTMLElement | null>(null)
  const portalRef = useRef<HTMLElement | null>(null)
  const [medallionTilt, setMedallionTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 })
  const [portalProgress, setPortalProgress] = useState(0)
  const triggeredNextRef = useRef(false)

  const nextTheme = useMemo(
    () => (nextExperiment ? getStudyTheme(nextExperiment) : null),
    [nextExperiment],
  )

  useEffect(() => {
    triggeredNextRef.current = false
    setPortalProgress(0)
  }, [experiment.slug])

  // Subtle hero entrance choreography
  useEffect(() => {
    const el = rootRef.current
    if (!el || reducedMotion) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.stage-hero-eyebrow', { y: 12, opacity: 0, duration: 0.5 }, 0.05)
        .from('.stage-hero-title', { y: 24, opacity: 0, duration: 0.7 }, 0.12)
        .from('.stage-medallion', { scale: 0.92, opacity: 0, duration: 0.8 }, 0.16)
        .from('.stage-hero-accent', { y: 18, opacity: 0, duration: 0.65 }, 0.22)
        .from('.stage-hero-bottom', { y: 14, opacity: 0, duration: 0.55 }, 0.3)
    }, el)

    return () => ctx.revert()
  }, [experiment.slug, reducedMotion])

  // Keep-scrolling portal progression at bottom of StudyStage
  useEffect(() => {
    if (!nextExperiment || overlayOpen) return

    let decayTimer: number | null = null

    const handleWheel = (event: WheelEvent) => {
      if (triggeredNextRef.current || overlayOpen) return
      const docEl = document.documentElement
      const atBottom = window.scrollY + window.innerHeight >= docEl.scrollHeight - 48
      if (!atBottom || event.deltaY <= 0) return

      setPortalProgress((prev) => {
        const next = Math.min(1, prev + Math.min(0.28, event.deltaY / 520))
        if (next >= 1 && !triggeredNextRef.current) {
          triggeredNextRef.current = true
          onSelectNextStudy(nextExperiment)
        }
        return next
      })

      if (decayTimer !== null) window.clearTimeout(decayTimer)
      decayTimer = window.setTimeout(() => {
        if (!triggeredNextRef.current) setPortalProgress(0)
      }, 650)
    }

    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => {
      window.removeEventListener('wheel', handleWheel)
      if (decayTimer !== null) window.clearTimeout(decayTimer)
    }
  }, [nextExperiment, onSelectNextStudy, overlayOpen])

  const handleHeroMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion) return
    const nx = event.clientX / Math.max(window.innerWidth, 1) - 0.5
    const ny = event.clientY / Math.max(window.innerHeight, 1) - 0.5
    setMedallionTilt({
      rx: Number((-ny * 8).toFixed(2)),
      ry: Number((nx * 8).toFixed(2)),
      px: Number((nx * 18).toFixed(2)),
      py: Number((ny * 18).toFixed(2)),
    })
  }

  const ringCircumference = 2 * Math.PI * 19
  const ringOffset = ringCircumference * (1 - portalProgress)

  return (
    <article
      ref={rootRef}
      className="stage-vertical"
      aria-label={`${experiment.title} vertical study`}
    >
      {/* Section A: Full-Viewport Split Editorial Hero (Unseen BlueYard x Lusion) */}
      <section className="stage-hero" onPointerMove={handleHeroMove}>
        <div className="stage-hero__grid">
          <div className="stage-hero__top-left">
            <p className="stage-hero-eyebrow">
              STUDY {formatStudyNumber(experiment.id)} /
            </p>
            <h1 className="stage-hero-title">{experiment.title}</h1>
          </div>

          <div className="stage-hero__center">
            <div
              className="stage-medallion"
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `translate3d(${medallionTilt.px}px, ${medallionTilt.py}px, 0) perspective(900px) rotateX(${medallionTilt.rx}deg) rotateY(${medallionTilt.ry}deg)`,
                    }
              }
            >
              {experiment.cover && (
                <img
                  src={experiment.cover}
                  alt={`${experiment.title} aperture preview`}
                  className="stage-medallion__img"
                />
              )}
              <div className="stage-medallion__ring" aria-hidden="true" />
            </div>
          </div>

          <div className="stage-hero__bottom-right">
            <div className="stage-hero-accent" aria-hidden="true">
              <span className="stage-hero-accent__sans">{theme.heroAccentTop}</span>
              <span className="stage-hero-accent__serif">{theme.heroAccentBottom}</span>
            </div>

            <div className="stage-actions">
              <a
                href={getExperimentHref(experiment.slug)}
                className="stage-launch-btn"
                onMouseEnter={onHoverInteractive}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  onLaunchExperiment(experiment)
                }}
              >
                <span>LAUNCH EXPERIMENT</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href={getExperimentSourceUrl(experiment.slug)}
                target="_blank"
                rel="noreferrer"
                className="stage-source-link"
              >
                SOURCE ↗
              </a>
            </div>
          </div>
        </div>

        <div className="stage-hero-bottom">
          <div className="stage-meta-col">
            <span className="stage-meta-label">STUDY OVERVIEW</span>
            <p className="stage-meta-copy">{theme.stageDescription}</p>
          </div>
          <div className="stage-meta-col">
            <span className="stage-meta-label">MEDIUM & CRAFT</span>
            <ul className="stage-meta-list">
              {theme.craftList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="stage-meta-col stage-meta-col--right">
            <div>
              <span className="stage-meta-label">YEAR</span>
              <p className="stage-meta-value">{theme.year}</p>
            </div>
            <span className="stage-scroll-cue" aria-hidden="true">
              SCROLL TO EXPLORE ↓
            </span>
          </div>
        </div>
      </section>

      {/* Section B1: 2-Column Editorial Thesis */}
      <section className="stage-editorial-band">
        <div className="stage-two-col">
          <h2 className="stage-editorial-headline">{theme.editorialHeadline}</h2>
          <div className="stage-editorial-body">
            {theme.editorialParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Section B2: Full-Width Unclipped Cinema Plates */}
      <section className="stage-plates-band" aria-label="Exhibition plates">
        {theme.frames.map((frame) => (
          <CinemaPlate key={frame.id} frame={frame} reducedMotion={reducedMotion} />
        ))}
      </section>

      {/* Section B3: Staggered 2-Frame Detail Pair */}
      <section className="stage-pair-band" aria-label="Comparative detail frames">
        <div className="stage-detail-pair">
          <CinemaPlate
            frame={theme.detailPair[0]}
            className="editorial-plate--pair"
            reducedMotion={reducedMotion}
          />
          <CinemaPlate
            frame={theme.detailPair[1]}
            className="editorial-plate--pair editorial-plate--offset"
            reducedMotion={reducedMotion}
          />
        </div>
      </section>

      {/* Section B4: Technical Craft Swiss Breakdown */}
      <section className="stage-craft-band" aria-label="Technical craft">
        <div className="stage-two-col">
          <div>
            <p className="stage-meta-label">TECHNICAL CRAFT</p>
            <h2 className="stage-editorial-headline stage-editorial-headline--sub">
              {theme.craftTitle}
            </h2>
          </div>
          <div className="stage-editorial-body">
            {theme.craftParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}

            <div className="stage-tech-table">
              {theme.techSpecs.map((spec) => (
                <div key={spec.label} className="stage-spec-row">
                  <span className="stage-spec-key">{spec.label}</span>
                  <span className="stage-spec-val">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section C: Unseen-Style Centered NEXT STUDY Orb Portal */}
      {nextExperiment && nextTheme && (
        <section ref={portalRef} className="stage-next-portal" aria-label="Next study portal">
          <button
            type="button"
            className="next-portal-trigger"
            onMouseEnter={onHoverInteractive}
            onClick={() => {
              if (triggeredNextRef.current) return
              triggeredNextRef.current = true
              onSelectNextStudy(nextExperiment)
            }}
            style={
              {
                '--next-accent': nextTheme.accentHex,
              } as React.CSSProperties
            }
          >
            <div className="next-portal-orb" aria-hidden="true">
              {nextExperiment.cover && (
                <img
                  src={nextExperiment.cover}
                  alt=""
                  className="next-portal-orb__img"
                />
              )}
              <div className="next-portal-orb__ring" />
              <div className="next-portal-orb__glow" />
            </div>

            <div className="next-portal-copy">
              <span className="next-portal-kicker">NEXT</span>
              <span className="next-portal-title">{nextExperiment.title.toUpperCase()}</span>
              <span className="next-portal-hint">
                <svg className="next-portal-progress" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
                  <circle
                    cx="22"
                    cy="22"
                    r="19"
                    fill="none"
                    stroke="rgba(242,239,233,0.18)"
                    strokeWidth="1.25"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r="19"
                    fill="none"
                    stroke="var(--next-accent)"
                    strokeWidth="1.5"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    strokeLinecap="round"
                    transform="rotate(-90 22 22)"
                  />
                </svg>
                <span>(CLICK OR KEEP SCROLLING)</span>
              </span>
            </div>
          </button>
        </section>
      )}
    </article>
  )
}
