import type { RefObject } from 'react'
import { experienceStore } from '../interaction/experienceStore'
import { useExperienceStore } from '../interaction/useExperienceStore'
import { soundEngine } from '../effects/audioManager'

export default function OverlayUI({ stage }: { stage: RefObject<HTMLDivElement | null> }) {
  const { phase, isMuted, totalDiscoveriesCount, matchesRemaining, ending } = useExperienceStore()
  const ready = phase === 'READY' || phase === 'READY_NEXT'
  const holding = phase === 'HOLDING' || phase === 'STRIKING'
  const finished = phase === 'COMPLETE'
  const showOpening = phase === 'ARRIVAL' || phase === 'READY' || (holding && matchesRemaining === 3)
  const recovering = phase === 'EXTINGUISHING' && matchesRemaining > 0
  const readyNext = phase === 'READY_NEXT'
  const complete = ending === 'complete'

  let hint = ''
  if (phase === 'READY') hint = 'Take a Match From the Box.'
  if (holding) hint = 'Strike It Along the Edge.'
  if (phase === 'BURNING' && totalDiscoveriesCount === 0) hint = 'Carry the Light Into the Theatre.'

  function activate() {
    soundEngine.unlock()
    if (ready) experienceStore.pickupMatch()
    else if (holding && experienceStore.ignite()) stage.current?.focus({ preventScroll: true })
  }

  return (
    <div className="study-interface" data-phase={phase.toLowerCase()}>
      <header className="study-header">
        <span className="match-wordmark">
          <svg aria-hidden="true" viewBox="0 0 18 18" fill="none">
            <path d="m4 15 7.5-8.5" stroke="currentColor" />
            <ellipse cx="12.2" cy="5.6" rx="2.5" ry="1.9" transform="rotate(-48 12.2 5.6)" fill="currentColor" />
          </svg>
          One Match
        </span>
        <button className="study-control sound-control" type="button" aria-pressed={!isMuted}
          aria-label="Sound" onClick={() => { soundEngine.unlock(); experienceStore.toggleMute() }}>
          <svg aria-hidden="true" viewBox="0 0 22 16" fill="none">
            <path d={isMuted ? 'M2 8h18' : 'M2 8h3l2-5 3 10 3-10 3 5h4'} stroke="currentColor" />
          </svg>
          Sound {isMuted ? 'Off' : 'On'}
        </button>
      </header>

      {finished ? (
        <div key="ending" className="study-heading" data-ending={ending ?? undefined}>
          <h1>{complete ? <>The Night<br />Kept a <i>Garden.</i></>
            : <>Some Things<br />Stayed in the <i>Dark.</i></>}</h1>
        </div>
      ) : (
        <div key="opening" className="study-heading" aria-hidden={!showOpening}>
          <h1>One <i>Match.</i></h1>
          <p className="study-deck">A Garden Waits in the Dark.</p>
        </div>
      )}
      {(recovering || readyNext) && (
        <p className="study-recovery" aria-hidden="true">There’s More to Discover.</p>
      )}

      <footer className="study-footer">
        <div>
          <p className="study-hint" aria-hidden="true">{hint}</p>
          <p className="visually-hidden" id="study-instructions">
            To explore the Shadow Theatre with a keyboard, activate Take a Match, then Strike a Light.
            Move the flame with the arrow keys or W, A, S and D. Hold the light near a detail to remember it.
            Press 1, 2 or 3 to visit the flowers, bridge or pavilion.
          </p>
          <p className="visually-hidden" role="status">
            {finished ? (complete ? 'The night kept a garden.' : 'Some things stayed in the dark.') : readyNext ? 'There’s more to discover.' : hint}
            {' '}{matchesRemaining} {matchesRemaining === 1 ? 'match' : 'matches'} left.
            {' '}{totalDiscoveriesCount} of three landmarks discovered.
          </p>
        </div>
        {(ready || holding) && <button className="study-control action-control" type="button" onClick={activate}>
          {holding ? 'Strike a Light' : readyNext ? 'Take Another Match' : 'Take a Match'} <span aria-hidden="true">↗</span>
        </button>}
        {finished && <button className="study-control action-control replay-control" type="button"
          onClick={() => { experienceStore.resetExperience(); stage.current?.focus({ preventScroll: true }) }}>
          Begin Again <span aria-hidden="true">↺</span>
        </button>}
      </footer>
    </div>
  )
}
