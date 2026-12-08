import React from 'react'

type SoundToggleButtonProps = {
  enabled: boolean
  inline?: boolean
  onToggle: () => void
}

export function SoundToggleButton({ enabled, inline = false, onToggle }: SoundToggleButtonProps) {
  return (
    <button
      type="button"
      className={inline ? 'sound-toggle sound-toggle--inline' : 'sound-toggle'}
      data-active={enabled ? 'true' : 'false'}
      onClick={onToggle}
      aria-label={enabled ? 'Mute sanctuary soundscape' : 'Enable sanctuary soundscape'}
      aria-pressed={enabled}
      title={enabled ? 'Mute audio (M)' : 'Enable ambient audio (M)'}
    >
      <span className="sound-bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </button>
  )
}

type EdgeChromeProps = {
  inStage: boolean
  brandAccentColor?: string
  activeSection: 'home' | 'studies'
  soundEnabled: boolean
  onGoHome: () => void
  onGoStudies: () => void
  onBackFromStage: () => void
  onOpenIndex: () => void
  onOpenAbout: () => void
  onToggleSound: () => void
}

export const EdgeChrome: React.FC<EdgeChromeProps> = ({
  inStage,
  brandAccentColor,
  activeSection,
  soundEnabled,
  onGoHome,
  onGoStudies,
  onBackFromStage,
  onOpenIndex,
  onOpenAbout,
  onToggleSound,
}) => {
  return (
    <>
      <header className={inStage ? 'edge-top edge-top--stage' : 'edge-top'}>
        <button
          type="button"
          className="edge-brand"
          style={inStage && brandAccentColor ? { color: brandAccentColor } : undefined}
          onClick={onGoHome}
          aria-label="Creative Lab home"
        >
          CREATIVE LAB®
        </button>

        {inStage ? (
          <div className="edge-stage-actions">
            <button type="button" className="pill-light" onClick={onBackFromStage}>
              <span aria-hidden="true">←</span> BACK
            </button>
            <SoundToggleButton enabled={soundEnabled} inline onToggle={onToggleSound} />
            <button type="button" className="pill-frosted" onClick={onOpenIndex}>
              INDEX
            </button>
          </div>
        ) : (
          <nav className="edge-nav" aria-label="Primary gallery navigation">
            <button
              type="button"
              className="edge-nav-link"
              data-hide-mobile="true"
              onClick={onOpenIndex}
            >
              Index
            </button>
            <button
              type="button"
              className="edge-nav-link"
              data-active={activeSection === 'studies' ? 'true' : 'false'}
              data-hide-mobile="true"
              onClick={onGoStudies}
            >
              Studies
            </button>
            <button
              type="button"
              className="edge-nav-link"
              data-hide-mobile="true"
              onClick={onOpenAbout}
            >
              About
            </button>
            <button
              type="button"
              className="edge-dots-btn"
              onClick={onOpenIndex}
              aria-label="Open full studies index"
              title="Open Index (I)"
            >
              <span className="edge-dots-pair" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </nav>
        )}
      </header>

      {!inStage && (
        <>
          <SoundToggleButton enabled={soundEnabled} onToggle={onToggleSound} />
          <div className="edge-year" aria-hidden="true">
            ©2026
          </div>
        </>
      )}
    </>
  )
}
