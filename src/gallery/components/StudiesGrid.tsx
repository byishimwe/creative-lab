import React, { useEffect, useMemo, useRef } from 'react'
import { formatStudyNumber, type ExperimentRecord, type ExperimentType } from '../data/experiments'
import { getStudyTheme } from '../data/studyThemes'

export type StudyFilter = 'all' | ExperimentType

const TYPE_LABELS: Record<ExperimentType, string> = {
  webgl: 'WebGL',
  hybrid: 'Hybrid',
  dom: 'DOM',
}

type StudyCardProps = {
  experiment: ExperimentRecord
  onSelect: (experiment: ExperimentRecord) => void
  onHover: (experiment: ExperimentRecord | null) => void
  onRegisterPlane: (slug: string, el: HTMLElement, cover: string | null) => void
  onUnregisterPlane: (slug: string) => void
}

const StudyCard: React.FC<StudyCardProps> = ({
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
    <article className="study-monument">
      <button
        type="button"
        className="study-monument__trigger"
        onClick={() => onSelect(experiment)}
        onMouseEnter={() => onHover(experiment)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(experiment)}
        onBlur={() => onHover(null)}
        aria-label={`Explore ${experiment.title} — ${theme.subtitle}`}
      >
        <div ref={mediaRef} className="study-monument__media">
          {experiment.cover ? (
            <img
              className="study-monument__img"
              src={experiment.cover}
              alt={`${experiment.title} — ${theme.subtitle}`}
              loading="lazy"
            />
          ) : (
            <div className="study-card__placeholder" aria-hidden="true">
              {formatStudyNumber(experiment.id)}
            </div>
          )}
          {experiment.status === 'draft' && (
            <span className="study-card__draft">Local draft</span>
          )}
        </div>

        <div className="study-placard">
          <div className="study-placard__left">
            <span className="study-card__num">{formatStudyNumber(experiment.id)} /</span>
            <span className="study-card__title">{experiment.title}</span>
            <span className="study-card__sep" aria-hidden="true">
              ·
            </span>
            <span className="study-card__sub">{theme.subtitle}</span>
          </div>

          <div className="study-placard__right">
            <span className="study-placard__meta">
              {TYPE_LABELS[experiment.type]} · {theme.year}
            </span>
            <span className="study-placard__cta">
              <span>Explore Study</span>
              <span className="study-card__arrow" aria-hidden="true">
                ↘
              </span>
            </span>
          </div>
        </div>
      </button>
    </article>
  )
}

type StudiesGridProps = {
  sectionRef: React.RefObject<HTMLElement | null>
  experiments: ExperimentRecord[]
  activeFilter: StudyFilter
  onFilterChange: (filter: StudyFilter) => void
  onSelectStudy: (experiment: ExperimentRecord) => void
  onHoverStudy: (experiment: ExperimentRecord | null) => void
  onRegisterPlane: (slug: string, el: HTMLElement, cover: string | null) => void
  onUnregisterPlane: (slug: string) => void
}

export const StudiesGrid: React.FC<StudiesGridProps> = ({
  sectionRef,
  experiments,
  activeFilter,
  onFilterChange,
  onSelectStudy,
  onHoverStudy,
  onRegisterPlane,
  onUnregisterPlane,
}) => {
  const counts = useMemo(() => {
    const webgl = experiments.filter((e) => e.type === 'webgl').length
    const hybrid = experiments.filter((e) => e.type === 'hybrid').length
    const dom = experiments.filter((e) => e.type === 'dom').length
    return { all: experiments.length, webgl, hybrid, dom }
  }, [experiments])

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return experiments
    return experiments.filter((e) => e.type === activeFilter)
  }, [experiments, activeFilter])

  const filterButtons: Array<{ id: StudyFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'webgl', label: 'WebGL', count: counts.webgl },
    { id: 'hybrid', label: 'Hybrid', count: counts.hybrid },
  ]
  if (counts.dom > 0) {
    filterButtons.push({ id: 'dom', label: 'DOM', count: counts.dom })
  }

  return (
    <section
      id="studies"
      ref={sectionRef}
      className="studies-section"
      aria-labelledby="selected-studies-heading"
    >
      <div className="studies-header">
        <h2 id="selected-studies-heading" className="studies-heading">
          Selected Studies
        </h2>
        <div className="studies-filters" role="group" aria-label="Filter studies by medium">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              className="filter-pill"
              data-active={activeFilter === btn.id ? 'true' : 'false'}
              aria-pressed={activeFilter === btn.id}
              onClick={() => onFilterChange(btn.id)}
            >
              <span>{btn.label}</span>
              <span className="filter-pill__count">{formatStudyNumber(btn.count)}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="studies-showcase">
          {filtered.map((exp) => (
            <StudyCard
              key={exp.slug}
              experiment={exp}
              onSelect={onSelectStudy}
              onHover={onHoverStudy}
              onRegisterPlane={onRegisterPlane}
              onUnregisterPlane={onUnregisterPlane}
            />
          ))}
        </div>
      ) : (
        <div className="study-card__placeholder" style={{ minHeight: '220px' }}>
          No studies in this medium yet
        </div>
      )}
    </section>
  )
}
