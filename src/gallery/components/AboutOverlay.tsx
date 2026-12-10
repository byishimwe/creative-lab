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
      <div className="overlay-topbar">
        <span className="overlay-brand">Creative Lab / About</span>
        <button type="button" className="overlay-close-btn" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="about-body">
        <h2 id="about-overlay-title" className="about-statement">
          An evolving exhibition of independent digital studies in motion, material, perception,
          and interaction.
        </h2>
        <p className="about-copy">
          Created by Prince Arnaud Ishimwe, Creative Lab treats each experiment as an autonomous
          artwork with its own route, assets, and interaction model. Rather than forcing a uniform
          template over the work, the gallery provides a calm encounter—a doorway into each study’s
          own world.
        </p>

        <div className="about-links">
          <a
            href="https://github.com/byishimwe/creative-lab"
            target="_blank"
            rel="noreferrer"
            className="about-link"
          >
            GitHub ↗
          </a>
          <a
            href="https://x.com/byishimwe"
            target="_blank"
            rel="noreferrer"
            className="about-link"
          >
            X ↗
          </a>
        </div>

        <div className="about-shortcuts" aria-label="Keyboard shortcuts">
          <span>
            <kbd>Esc</kbd> Close overlay or exit study
          </span>
          <span>
            <kbd>I</kbd> Open index
          </span>
          <span>
            <kbd>M</kbd> Toggle sound
          </span>
        </div>
      </div>
    </div>
  )
}
