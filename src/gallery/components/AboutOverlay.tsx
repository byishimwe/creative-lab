import React, { useEffect } from 'react'

type AboutOverlayProps = {
  onClose: () => void
}

export const AboutOverlay: React.FC<AboutOverlayProps> = ({ onClose }) => {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  return (
    <div
      className="about-overlay"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-overlay-title"
    >
      <div className="index-topbar index-topbar--sticky">
        <span className="edge-brand" style={{ cursor: 'default' }}>
          Creative Lab®
        </span>
        <button type="button" className="pill-frosted" onClick={onClose}>
          Close <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="about-body">
        <p className="stage-tag">About the Exhibition</p>
        <h2 id="about-overlay-title" className="about-statement">
          Independent explorations of light, motion, space, and tactile interaction.
        </h2>
        <p className="about-copy">
          Creative Lab is an evolving series of twenty standalone digital studies crafted by
          byishimwe. Each experiment lives as an autonomous world with its own physics, shaders,
          and interaction grammar—framed here inside The Optical Sanctuary.
        </p>

        <div className="about-links">
          <a
            href="https://github.com/byishimwe/creative-lab"
            target="_blank"
            rel="noreferrer"
            className="index-action-btn index-action-btn--primary"
          >
            GitHub Repository <span aria-hidden="true">↗</span>
          </a>
          <a
            href="https://x.com/byishimwe"
            target="_blank"
            rel="noreferrer"
            className="index-action-btn"
          >
            @byishimwe <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="about-shortcuts" aria-label="Keyboard shortcuts">
          <span>
            <kbd>Esc</kbd> Close overlay / Exit stage
          </span>
          <span>
            <kbd>I</kbd> Open Index
          </span>
          <span>
            <kbd>M</kbd> Toggle Audio
          </span>
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Scroll exhibition
          </span>
        </div>
      </div>

      <div className="index-cell__head">
        <span>The Optical Sanctuary</span>
        <span>Code × Motion × Interaction</span>
      </div>
    </div>
  )
}
