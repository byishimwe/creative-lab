import React from 'react'

type SpeakerIconProps = {
  enabled: boolean
}

function SpeakerIcon({ enabled }: SpeakerIconProps) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 6.2H5.8L9.2 3.4V12.6L5.8 9.8H3V6.2Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {enabled ? (
        <>
          <path
            d="M11.6 5.6C12.3 6.3 12.7 7.1 12.7 8C12.7 8.9 12.3 9.7 11.6 10.4"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M13.5 3.9C14.6 5 15.2 6.4 15.2 8C15.2 9.6 14.6 11 13.5 12.1"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          d="M11.6 6L14.6 10M14.6 6L11.6 10"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

type EdgeChromeProps = {
  inStage: boolean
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
    <header className={inStage ? 'edge-top edge-top--stage' : 'edge-top'}>
      <button
        type="button"
        className="edge-brand"
        onClick={onGoHome}
      >
        Creative Lab
      </button>

      {inStage ? (
        <nav className="edge-nav" aria-label="Study navigation">
          <button type="button" className="edge-nav-link" onClick={onBackFromStage}>
            ← Back
          </button>
          <button type="button" className="edge-nav-link" onClick={onOpenIndex}>
            Index
          </button>
          <button
            type="button"
            className="edge-sound-link"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Mute sound (M)' : 'Enable ambient sound (M)'}
          >
            <span>{soundEnabled ? 'Sound on' : 'Sound off'}</span>
            <SpeakerIcon enabled={soundEnabled} />
          </button>
        </nav>
      ) : (
        <nav className="edge-nav" aria-label="Primary navigation">
          <button
            type="button"
            className="edge-nav-link"
            data-active={activeSection === 'studies' ? 'true' : 'false'}
            onClick={onGoStudies}
          >
            Studies
          </button>
          <button type="button" className="edge-nav-link" onClick={onOpenIndex}>
            Index
          </button>
          <button type="button" className="edge-nav-link" onClick={onOpenAbout}>
            About
          </button>
          <button
            type="button"
            className="edge-sound-link"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Mute sound (M)' : 'Enable ambient sound (M)'}
          >
            <span>{soundEnabled ? 'Sound on' : 'Sound off'}</span>
            <SpeakerIcon enabled={soundEnabled} />
          </button>
        </nav>
      )}
    </header>
  )
}
