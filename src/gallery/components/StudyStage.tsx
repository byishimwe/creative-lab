import React, { useEffect, useRef, useState } from 'react'
import {
  formatStudyNumber,
  getExperimentHref,
  getExperimentSourceUrl,
  type ExperimentRecord,
} from '../data/experiments'
import type { StudyStageFrame, StudyTheme } from '../data/studyThemes'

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

function StagePlate({
  frame,
  reducedMotion,
  eager = false,
}: {
  frame: StudyStageFrame
  reducedMotion: boolean
  eager?: boolean
}) {
  const frameRef = useRef<HTMLDivElement | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !frameRef.current) return
    const rect = frameRef.current.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5
    setTilt({
      rx: Number((-ny * 2.2).toFixed(2)),
      ry: Number((nx * 2.2).toFixed(2)),
    })
  }

  const handleLeave = () => setTilt({ rx: 0, ry: 0 })

  return (
    <figure className="stage-plate">
      <div
        ref={frameRef}
        className="stage-plate__frame"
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
            className="stage-plate__img"
            src={frame.src}
            alt={frame.alt}
            loading={eager ? 'eager' : 'lazy'}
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
      <figcaption className="stage-plate__caption">
        <span className="stage-plate__code">{frame.caption}</span>
        {frame.detailNote && <span className="stage-plate__note">{frame.detailNote}</span>}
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
  const [nextProgress, setNextProgress] = useState(0)
  const triggeredNextRef = useRef(false)

  useEffect(() => {
    triggeredNextRef.current = false
    setNextProgress(0)
  }, [experiment.slug])

  useEffect(() => {
    if (!nextExperiment || overlayOpen) return

    let decayTimer: number | null = null
    const handleWheel = (event: WheelEvent) => {
      if (triggeredNextRef.current || overlayOpen) return
      const docEl = document.documentElement
      const atBottom = window.scrollY + window.innerHeight >= docEl.scrollHeight - 48
      if (!atBottom || event.deltaY <= 0) return

      setNextProgress((prev) => {
        const next = Math.min(1, prev + Math.min(0.28, event.deltaY / 520))
        if (next >= 1 && !triggeredNextRef.current) {
          triggeredNextRef.current = true
          onSelectNextStudy(nextExperiment)
        }
        return next
      })

      if (decayTimer !== null) window.clearTimeout(decayTimer)
      decayTimer = window.setTimeout(() => {
        if (!triggeredNextRef.current) setNextProgress(0)
      }, 650)
    }

    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => {
      window.removeEventListener('wheel', handleWheel)
      if (decayTimer !== null) window.clearTimeout(decayTimer)
    }
  }, [nextExperiment, onSelectNextStudy, overlayOpen])

  const hasPair = theme.secondaryPlates.length === 2

  return (
    <article
      className="stage-vertical"
      aria-label={`${experiment.title} study`}
      style={
        {
          '--stage-bg': theme.bgHex,
          '--stage-accent': theme.accentHex,
          '--stage-accent-ink': theme.accentInkHex,
        } as React.CSSProperties
      }
    >
      {/* 1. Clean Study Hero + Primary Plate */}
      <section className="stage-hero-band">
        <div className="stage-hero-header">
          <div className="stage-hero-meta-row">
            <span>Study {formatStudyNumber(experiment.id)}</span>
            <span>·</span>
            <span>{theme.medium}</span>
            <span>·</span>
            <span>{theme.year}</span>
          </div>
          <h1 className="stage-hero-heading">{experiment.title}</h1>
          <p className="stage-hero-overview">{theme.stageDescription}</p>
          <div className="stage-hero-actions">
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
              <span>Launch experiment</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={getExperimentSourceUrl(experiment.slug)}
              target="_blank"
              rel="noreferrer"
              className="stage-source-link"
            >
              Source ↗
            </a>
          </div>
        </div>

        <StagePlate frame={theme.primaryPlate} reducedMotion={reducedMotion} eager />
      </section>

      {/* 2. Concept & Technical Craft */}
      <section className="stage-prose-band">
        <div className="stage-two-col">
          <div>
            <h2 className="stage-section-title">{theme.editorialHeadline}</h2>
            <div className="stage-section-copy">
              {theme.editorialParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div>
            <h2 className="stage-section-title">{theme.craftTitle}</h2>
            <div className="stage-section-copy">
              {theme.craftParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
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

      {/* 3. Distinct Secondary Plate(s) */}
      {theme.secondaryPlates.length > 0 && (
        <section className="stage-secondary-band" aria-label="Additional plates">
          {hasPair ? (
            <div className="stage-pair-grid">
              {theme.secondaryPlates.map((plate) => (
                <StagePlate key={plate.id} frame={plate} reducedMotion={reducedMotion} />
              ))}
            </div>
          ) : (
            <StagePlate
              frame={theme.secondaryPlates[0]}
              reducedMotion={reducedMotion}
            />
          )}
        </section>
      )}

      {/* 4. Clean Next Study Footer */}
      {nextExperiment && (
        <footer className="stage-next-footer" aria-label="Next study">
          <button
            type="button"
            className="stage-next-btn"
            onMouseEnter={onHoverInteractive}
            onClick={() => {
              if (triggeredNextRef.current) return
              triggeredNextRef.current = true
              onSelectNextStudy(nextExperiment)
            }}
          >
            <span className="stage-next-label">
              Next study · {formatStudyNumber(nextExperiment.id)}
            </span>
            <span className="stage-next-title">{nextExperiment.title} →</span>
            <span className="stage-next-bar" aria-hidden="true">
              <span
                className="stage-next-bar__fill"
                style={{ width: `${Math.round(nextProgress * 100)}%` }}
              />
            </span>
          </button>
        </footer>
      )}
    </article>
  )
}
