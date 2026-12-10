import React, { useEffect, useMemo, useState } from 'react'
import {
  formatIndexCode,
  formatStudyNumber,
  getExperimentHref,
  type ExperimentRecord,
} from '../data/experiments'
import { getStudyTheme } from '../data/studyThemes'
import type { StudyFilter } from './StudiesGrid'

type IndexOverlayProps = {
  experiments: ExperimentRecord[]
  onClose: () => void
  onInspectStudy: (experiment: ExperimentRecord) => void
  onLaunchExperiment: (experiment: ExperimentRecord) => void
  onFilterChangeSound: () => void
}

export const IndexOverlay: React.FC<IndexOverlayProps> = ({
  experiments,
  onClose,
  onInspectStudy,
  onLaunchExperiment,
  onFilterChangeSound,
}) => {
  const [filter, setFilter] = useState<StudyFilter>('all')

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  const counts = useMemo(() => {
    return {
      all: experiments.length,
      webgl: experiments.filter((e) => e.type === 'webgl').length,
      hybrid: experiments.filter((e) => e.type === 'hybrid').length,
      dom: experiments.filter((e) => e.type === 'dom').length,
    }
  }, [experiments])

  const filtered = useMemo(() => {
    if (filter === 'all') return experiments
    return experiments.filter((e) => e.type === filter)
  }, [experiments, filter])

  const dormantSlots = useMemo(() => {
    const maxExistingId = experiments.reduce((max, item) => Math.max(max, item.id), 0)
    return [1, 2, 3]
      .map((offset) => maxExistingId + offset)
      .filter((id) => id <= 20)
  }, [experiments])

  const tabs: Array<{ id: StudyFilter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'webgl', label: 'WebGL', count: counts.webgl },
    { id: 'hybrid', label: 'Hybrid', count: counts.hybrid },
  ]
  if (counts.dom > 0) {
    tabs.push({ id: 'dom', label: 'DOM', count: counts.dom })
  }

  const typeLabels: Record<ExperimentRecord['type'], string> = {
    webgl: 'WebGL',
    hybrid: 'Hybrid',
    dom: 'DOM',
  }

  return (
    <div
      className="index-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="index-overlay-title"
    >
      <div className="index-topbar">
        <span className="edge-brand" style={{ cursor: 'default' }}>
          Creative Lab®
        </span>
        <button type="button" className="pill-frosted" onClick={onClose}>
          Close <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="index-hero">
        <h2 id="index-overlay-title" className="index-title">
          <span>All Studies</span>
          <sup className="index-sup">({formatStudyNumber(experiments.length)} / 20)</sup>
        </h2>

        <div className="index-tabs" role="group" aria-label="Filter archive by medium">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className="index-tab"
              data-active={filter === tab.id ? 'true' : 'false'}
              aria-pressed={filter === tab.id}
              onClick={() => {
                setFilter(tab.id)
                onFilterChangeSound()
              }}
            >
              {tab.label} ({formatStudyNumber(tab.count)})
            </button>
          ))}
        </div>
      </div>

      <div className="index-grid">
        {filtered.map((exp) => {
          const theme = getStudyTheme(exp)
          return (
            <article key={exp.slug} className="index-cell">
              <div className="index-cell__head">
                <span>
                  {formatIndexCode(exp.id)} / {typeLabels[exp.type]}
                </span>
                <span>{theme.year}</span>
              </div>

              {exp.cover && (
                <div className="index-cell__thumb">
                  <img src={exp.cover} alt={`${exp.title} thumbnail`} loading="lazy" />
                </div>
              )}

              <div>
                <h3 className="index-cell__title">{exp.title}</h3>
                <p className="index-cell__desc">{exp.description}</p>
              </div>

              <div className="index-cell__actions">
                <button
                  type="button"
                  className="index-action-btn"
                  onClick={() => onInspectStudy(exp)}
                >
                  Inspect
                </button>
                <a
                  href={getExperimentHref(exp.slug)}
                  className="index-action-btn index-action-btn--primary"
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    onLaunchExperiment(exp)
                  }}
                >
                  Launch <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          )
        })}

        {filter === 'all' &&
          dormantSlots.map((slotId) => (
            <div key={`dormant-${slotId}`} className="index-cell index-cell--dormant" aria-hidden="true">
              <div className="index-cell__head">
                <span>{formatIndexCode(slotId)} / Upcoming</span>
                <span className="index-reg-mark">+</span>
              </div>
              <div className="index-dormant-cross">
                <span className="index-reg-mark">+</span>
              </div>
              <div className="index-cell__head">
                <span>In Preparation</span>
                <span>+</span>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
