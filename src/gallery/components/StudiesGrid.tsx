import React, { useEffect, useMemo, useRef } from 'react'
import { formatStudyNumber, type ExperimentRecord } from '../data/experiments'
import { getStudyTheme } from '../data/studyThemes'

type StudyPlateProps = {
  experiment: ExperimentRecord
  onSelect: (experiment: ExperimentRecord) => void
  onHover: (experiment: ExperimentRecord | null) => void
  onRegisterPlane: (slug: string, el: HTMLElement, cover: string | null) => void
  onUnregisterPlane: (slug: string) => void
}

const StudyPlate: React.FC<StudyPlateProps> = ({
  experiment,
  onSelect,
  onHover,
  onRegisterPlane,
  onUnregisterPlane,
}) => {
  const mediaRef = useRef<HTMLDivElement | null>(null)
  const theme = useMemo(() => getStudyTheme(experiment), [experiment])

  useEffect(() => {
    const el = mediaRef.current
    if (!el) return
    onRegisterPlane(experiment.slug, el, experiment.cover)
    return () => {
      onUnregisterPlane(experiment.slug)
    }
  }, [experiment.slug, experiment.cover, onRegisterPlane, onUnregisterPlane])

  return (
    <article className="study-band">
      <button
        type="button"
        className="study-band__trigger"
        onClick={() => onSelect(experiment)}
        onMouseEnter={() => onHover(experiment)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(experiment)}
        onBlur={() => onHover(null)}
        aria-label={`Open ${experiment.title} — ${theme.premise}`}
      >
        <div ref={mediaRef} className="study-band__media">
          {experiment.cover ? (
            <img
              className="study-band__img"
              src={experiment.cover}
              alt={`${experiment.title} — ${theme.premise}`}
              loading="lazy"
            />
          ) : (
            <div className="study-band__placeholder" aria-hidden="true">
              {formatStudyNumber(experiment.id)}
            </div>
          )}
          {experiment.status === 'draft' && (
            <span className="study-band__draft">Local draft</span>
          )}
        </div>

        <div className="study-caption-bar">
          <div className="study-caption-bar__left">
            <span className="study-caption-bar__num">{formatStudyNumber(experiment.id)}</span>
            <span className="study-caption-bar__title">{experiment.title}</span>
            <span className="study-caption-bar__premise">— {theme.premise}</span>
          </div>
          <span className="study-caption-bar__cta">Open study →</span>
        </div>
      </button>
    </article>
  )
}

type StudiesGridProps = {
  sectionRef: React.RefObject<HTMLElement | null>
  experiments: ExperimentRecord[]
  onSelectStudy: (experiment: ExperimentRecord) => void
  onHoverStudy: (experiment: ExperimentRecord | null) => void
  onRegisterPlane: (slug: string, el: HTMLElement, cover: string | null) => void
  onUnregisterPlane: (slug: string) => void
  onBackToTop: () => void
}

export const StudiesGrid: React.FC<StudiesGridProps> = ({
  sectionRef,
  experiments,
  onSelectStudy,
  onHoverStudy,
  onRegisterPlane,
  onUnregisterPlane,
  onBackToTop,
}) => {
  return (
    <section
      id="studies"
      ref={sectionRef}
      className="studies-section"
      aria-label="Published studies"
    >
      <div className="studies-stack">
        {experiments.map((exp) => (
          <StudyPlate
            key={exp.slug}
            experiment={exp}
            onSelect={onSelectStudy}
            onHover={onHoverStudy}
            onRegisterPlane={onRegisterPlane}
            onUnregisterPlane={onUnregisterPlane}
          />
        ))}
      </div>

      <footer className="departure-band" aria-label="Collection departure">
        <p className="departure-headline">The collection is still taking shape.</p>
        <p className="departure-sub">New studies arrive as they are made.</p>
        <div className="departure-links">
          <a
            href="https://github.com/byishimwe/creative-lab"
            target="_blank"
            rel="noreferrer"
            className="departure-link"
          >
            GitHub ↗
          </a>
          <a
            href="https://x.com/byishimwe"
            target="_blank"
            rel="noreferrer"
            className="departure-link"
          >
            X ↗
          </a>
          <button type="button" className="departure-link" onClick={onBackToTop}>
            Back to top ↑
          </button>
        </div>
      </footer>
    </section>
  )
}
