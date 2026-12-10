import React, { useEffect, useMemo, useState } from 'react'
import {
  formatStudyNumber,
  getExperimentSourceUrl,
  type ExperimentRecord,
} from '../data/experiments'
import { getStudyTheme } from '../data/studyThemes'

type IndexOverlayProps = {
  experiments: ExperimentRecord[]
  onClose: () => void
  onInspectStudy: (experiment: ExperimentRecord) => void
  onHoverRow: () => void
}

export const IndexOverlay: React.FC<IndexOverlayProps> = ({
  experiments,
  onClose,
  onInspectStudy,
  onHoverRow,
}) => {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null)
  const activeSlug = hoveredSlug ?? experiments[0]?.slug ?? null

  const activeExperiment = useMemo(
    () => experiments.find((e) => e.slug === activeSlug) ?? experiments[0] ?? null,
    [experiments, activeSlug],
  )
  const activeTheme = useMemo(
    () => (activeExperiment ? getStudyTheme(activeExperiment) : null),
    [activeExperiment],
  )

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  return (
    <div
      className="index-overlay"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Studies index"
    >
      <div className="overlay-topbar">
        <span className="overlay-brand">Creative Lab / Index</span>
        <button type="button" className="overlay-close-btn" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="index-split">
        <div
          className="index-list"
          data-has-hover={hoveredSlug ? 'true' : 'false'}
          onMouseLeave={() => setHoveredSlug(null)}
        >
          {experiments.map((exp) => {
            const theme = getStudyTheme(exp)
            const isHighlighted = hoveredSlug === exp.slug
            return (
              <button
                key={exp.slug}
                type="button"
                className="index-row"
                data-highlighted={isHighlighted ? 'true' : 'false'}
                onMouseEnter={() => {
                  setHoveredSlug(exp.slug)
                  onHoverRow()
                }}
                onFocus={() => setHoveredSlug(exp.slug)}
                onClick={() => onInspectStudy(exp)}
              >
                <div className="index-row__main">
                  <span className="index-row__num">{formatStudyNumber(exp.id)}</span>
                  <span className="index-row__title">{exp.title}</span>
                  <span className="index-row__premise">— {theme.premise}</span>
                </div>
                {exp.cover && (
                  <img
                    className="index-row__mobile-thumb"
                    src={exp.cover}
                    alt=""
                    loading="lazy"
                  />
                )}
              </button>
            )
          })}
        </div>

        {activeExperiment && activeTheme && (
          <div className="index-preview" aria-live="polite">
            <div className="index-preview__frame">
              {activeExperiment.cover ? (
                <img
                  key={activeExperiment.slug}
                  src={activeExperiment.cover}
                  alt={`${activeExperiment.title} — ${activeTheme.premise}`}
                  className="index-preview__img"
                />
              ) : (
                <div className="index-preview__empty">
                  {formatStudyNumber(activeExperiment.id)}
                </div>
              )}
            </div>

            <div className="index-preview__actions">
              <button
                type="button"
                className="index-preview__link"
                onClick={() => onInspectStudy(activeExperiment)}
              >
                Open study →
              </button>
              <a
                href={getExperimentSourceUrl(activeExperiment.slug)}
                target="_blank"
                rel="noreferrer"
                className="index-preview__link index-preview__link--muted"
              >
                Source ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
