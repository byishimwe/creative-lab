import type { RefObject } from 'react'
import { experienceStore } from '../interaction/experienceStore'
import { useExperienceStore } from '../interaction/useExperienceStore'
import { soundEngine } from '../effects/audioManager'

export default function OverlayUI({ stage }: { stage: RefObject<HTMLDivElement | null> }) {
  const { phase, isMuted, totalDiscoveriesCount, matchesRemaining } = useExperienceStore()
  const ready = phase === 'READY' || phase === 'READY_NEXT'
  const holding = phase === 'HOLDING' || phase === 'STRIKING'
  const finale = phase === 'FINAL_REVEAL' || phase === 'COMPLETE'
  const exploring = !finale && matchesRemaining < 3

  let hint = ''
  if (ready) hint = phase === 'READY_NEXT' ? 'Take another match from the drawer.' : 'Take a match from the drawer.'
  if (holding) hint = 'Drag along the rough edge of the box.'
  if (phase === 'BURNING') hint = totalDiscoveriesCount < 3 ? 'Hold the light over the drawings.' : ''
  if (phase === 'EXTINGUISHING') hint = 'The flame goes out.'

  function activate() {
    soundEngine.unlock()
    if (ready) experienceStore.pickupMatch()
    else if (holding && experienceStore.ignite()) stage.current?.focus({ preventScroll: true })
  }

  return (
    <div className="study-interface" data-phase={phase.toLowerCase()} data-exploring={exploring}>
      <header className="study-header">
        <span className="match-wordmark">
          <svg aria-hidden="true" viewBox="0 0 18 18" fill="none">
            <path d="m4 15 7.5-8.5" stroke="currentColor" />
            <ellipse cx="12.2" cy="5.6" rx="2.5" ry="1.9" transform="rotate(-48 12.2 5.6)" fill="currentColor" />
          </svg>
          ONE MATCH
        </span>
        <button className="study-control sound-control" type="button" aria-pressed={!isMuted}
          aria-label="Sound" onClick={() => { soundEngine.unlock(); experienceStore.toggleMute() }}>
          <svg aria-hidden="true" viewBox="0 0 22 16" fill="none">
            <path d={isMuted ? 'M2 8h18' : 'M2 8h3l2-5 3 10 3-10 3 5h4'} stroke="currentColor" />
          </svg>
          SOUND {isMuted ? 'OFF' : 'ON'}
        </button>
      </header>

      <div className="study-heading" data-finale={finale}>
        <h1>{finale ? <>The night{' '}<br />kept a <i>garden.</i></> : <>One <i>Match.</i></>}</h1>
        {!finale && <p className="study-deck">A garden waits in the dark.</p>}
      </div>

      <footer className="study-footer">
        <div>
          <p className="study-hint" aria-hidden="true">{hint}</p>
          <p className="visually-hidden" id="study-instructions">
            Use Take a match and Strike a light for keyboard ignition. Once lit, explore the journal
            with the arrow keys or W, A, S and D. Hold the light over each of the three drawings.
            Press 1, 2 or 3 to move directly to the root, leaf or bloom.
          </p>
          <p className="visually-hidden" role="status">
            {hint} {matchesRemaining} {matchesRemaining === 1 ? 'match' : 'matches'} left.
            {' '}{totalDiscoveriesCount} of three studies discovered.
          </p>
        </div>
        {(ready || holding) && <button className="study-control action-control" type="button" onClick={activate}>
          {holding ? 'Strike a light' : 'Take a match'} <span aria-hidden="true">↗</span>
        </button>}
        {phase === 'COMPLETE' && <button className="study-control action-control replay-control" type="button"
          onClick={() => { experienceStore.resetExperience(); stage.current?.focus({ preventScroll: true }) }}>
          Begin again <span aria-hidden="true">↺</span>
        </button>}
      </footer>
    </div>
  )
}
