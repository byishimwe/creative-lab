import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  formatStudyNumber,
  getExperimentHref,
  getExperimentSourceUrl,
  type ExperimentRecord,
} from '../data/experiments'
import type { StudyTheme } from '../data/studyThemes'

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
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const targetXRef = useRef(0)
  const currentXRef = useRef(0)
  const maxScrollRef = useRef(0)
  const dragStateRef = useRef({ active: false, startX: 0, startTarget: 0, moved: false })
  const [progress, setProgress] = useState(0)

  const measureBounds = useCallback(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return 0
    const maxScroll = Math.max(0, track.scrollWidth - viewport.clientWidth)
    maxScrollRef.current = maxScroll
    targetXRef.current = Math.min(targetXRef.current, maxScroll)
    currentXRef.current = Math.min(currentXRef.current, maxScroll)
    return maxScroll
  }, [])

  // Reset horizontal track on study change
  useEffect(() => {
    targetXRef.current = 0
    currentXRef.current = 0
    setProgress(0)
    if (trackRef.current) {
      trackRef.current.style.transform = 'translate3d(0px, 0, 0)'
    }
    if (viewportRef.current) {
      viewportRef.current.scrollLeft = 0
    }
    measureBounds()
  }, [experiment.slug, measureBounds])

  // Desktop damped horizontal inertia loop
  useEffect(() => {
    let rafId: number | null = null
    let lastProgress = -1

    const updateLoop = () => {
      const isMobile = window.innerWidth < 768
      if (!isMobile && trackRef.current) {
        const maxScroll = measureBounds()
        if (reducedMotion) {
          currentXRef.current = targetXRef.current
        } else {
          currentXRef.current += (targetXRef.current - currentXRef.current) * 0.12
        }
        trackRef.current.style.transform = `translate3d(${-currentXRef.current.toFixed(2)}px, 0, 0)`
        const nextProg = maxScroll > 0 ? Math.min(1, Math.max(0, currentXRef.current / maxScroll)) : 0
        if (Math.abs(nextProg - lastProgress) > 0.004) {
          lastProgress = nextProg
          setProgress(nextProg)
        }
      }
      rafId = window.requestAnimationFrame(updateLoop)
    }

    rafId = window.requestAnimationFrame(updateLoop)
    window.addEventListener('resize', measureBounds, { passive: true })

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', measureBounds)
    }
  }, [measureBounds, reducedMotion])

  // Convert wheel vertical scroll into horizontal track travel on desktop
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (overlayOpen || window.innerWidth < 768) return
      const maxScroll = measureBounds()
      if (maxScroll <= 0) return

      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      if (Math.abs(delta) < 0.5) return

      event.preventDefault()
      targetXRef.current = Math.min(maxScroll, Math.max(0, targetXRef.current + delta * 1.1))
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [measureBounds, overlayOpen])

  // Keyboard left/right arrow navigation inside StudyStage
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (overlayOpen) return
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return

      const direction = event.key === 'ArrowRight' ? 1 : -1
      const step = Math.min(540, Math.max(300, window.innerWidth * 0.42))

      if (window.innerWidth < 768 && viewportRef.current) {
        viewportRef.current.scrollBy({
          left: direction * step,
          behavior: reducedMotion ? 'auto' : 'smooth',
        })
        return
      }

      const maxScroll = measureBounds()
      targetXRef.current = Math.min(maxScroll, Math.max(0, targetXRef.current + direction * step))
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [measureBounds, overlayOpen, reducedMotion])

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768) return
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startTarget: targetXRef.current,
      moved: false,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || window.innerWidth < 768) return
    const dx = event.clientX - dragStateRef.current.startX
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true
    }
    const maxScroll = measureBounds()
    targetXRef.current = Math.min(maxScroll, Math.max(0, dragStateRef.current.startTarget - dx * 1.25))
  }

  const handlePointerUp = () => {
    dragStateRef.current.active = false
  }

  const handleNativeScroll = () => {
    if (window.innerWidth >= 768 || !viewportRef.current) return
    const el = viewportRef.current
    const max = Math.max(1, el.scrollWidth - el.clientWidth)
    setProgress(Math.min(1, Math.max(0, el.scrollLeft / max)))
  }

  return (
    <section
      className="stage-view"
      aria-label={`${experiment.title} exhibition stage`}
    >
      <div className="stage-left">
        <p className="stage-tag">{theme.tagLabel}</p>
        <h1 className="stage-title">{experiment.title}</h1>
        <p className="stage-description">{theme.stageDescription}</p>

        <div className="stage-specs" aria-label="Study metadata">
          <div className="stage-spec-row">
            <span className="stage-spec-key">MEDIUM:</span>
            <span className="stage-spec-val">{theme.medium}</span>
          </div>
          <div className="stage-spec-row">
            <span className="stage-spec-key">YEAR:</span>
            <span className="stage-spec-val">{theme.year}</span>
          </div>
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
            Source ↗
          </a>
        </div>
      </div>

      <div className="stage-right">
        <div
          ref={viewportRef}
          className="stage-viewport"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onScroll={handleNativeScroll}
        >
          <div ref={trackRef} className="stage-track">
            {theme.frames.map((frame) => (
              <figure key={frame.id} className="stage-frame">
                <div className="stage-frame__inner">
                  {frame.kind === 'image' && frame.src ? (
                    <img
                      className="stage-frame__img"
                      src={frame.src}
                      alt={frame.alt}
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

                  <figcaption className="stage-frame__caption">
                    <span className="stage-frame__cap-code">{frame.caption}</span>
                    {frame.detailNote && (
                      <span className="stage-frame__cap-note">{frame.detailNote}</span>
                    )}
                  </figcaption>
                </div>
              </figure>
            ))}

            {nextExperiment && (
              <button
                type="button"
                className="stage-next-frame"
                onMouseEnter={onHoverInteractive}
                onClick={() => {
                  if (dragStateRef.current.moved) return
                  onSelectNextStudy(nextExperiment)
                }}
              >
                <span className="stage-next-eyebrow">
                  NEXT STUDY • {formatStudyNumber(nextExperiment.id)}
                </span>
                <div>
                  <div className="stage-next-title">{nextExperiment.title}</div>
                  <p className="index-cell__desc">{nextExperiment.description}</p>
                </div>
                <span className="stage-next-cta">
                  Next Study <span aria-hidden="true">→</span>
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="stage-progress-bar-wrap" aria-hidden="true">
          <span className="stage-progress-label">SCROLL HORIZONTALLY →</span>
          <div className="stage-progress-track">
            <div
              className="stage-progress-fill"
              style={{ width: `${Math.max(18, Math.round(progress * 100))}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
