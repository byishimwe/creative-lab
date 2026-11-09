import type { RefObject } from 'react'
import { experienceStore } from '../interaction/experienceStore'
import { useExperienceStore } from '../interaction/useExperienceStore'
import { soundEngine } from '../effects/audioManager'

export default function OverlayUI({ stage }: { stage: RefObject<HTMLDivElement | null> }) {
  const { phase, isMuted, totalDiscoveriesCount, matchesRemaining } = useExperienceStore()
  const ready = phase === 'READY' || phase === 'READY_NEXT'
  const holding = phase === 'HOLDING' || phase === 'STRIKING'
  const finale = phase === 'FINAL_REVEAL' || phase === 'COMPLETE'

  let hint = ''
  if (ready) hint = phase === 'READY_NEXT' ? 'Take another match from the drawer.' : 'Take a match from the drawer.'
  if (holding) hint = 'Drag along the rough edge of the box.'
  if (phase === 'BURNING') hint = totalDiscoveriesCount < 3 ? 'Hold the light over the engravings.' : ''
  if (phase === 'EXTINGUISHING') hint = 'The flame goes out.'

  function activate() {
    soundEngine.unlock()
    if (ready) experienceStore.pickupMatch()
    else if (holding && experienceStore.ignite()) stage.current?.focus({ preventScroll: true })
  }

  return (
    <div className="study-interface" data-phase={phase.toLowerCase()}>
      <header className="study-header">
        <a className="lab-mark" href="/" aria-label="Creative Lab gallery"><span aria-hidden="true">✳</span> CREATIVE LAB</a>
        <button className="study-control sound-control" type="button" aria-pressed={!isMuted}
          aria-label="Sound" onClick={() => { soundEngine.unlock(); experienceStore.toggleMute() }}>
          <svg aria-hidden="true" viewBox="0 0 22 16" fill="none">
            <path d={isMuted ? 'M2 8h18' : 'M2 8h3l2-5 3 10 3-10 3 5h4'} stroke="currentColor" />
          </svg>
          SOUND {isMuted ? 'OFF' : 'ON'}
        </button>
      </header>

      <div className="study-heading" data-finale={finale}>
        <p className="study-index"><span /> {finale ? 'STUDY NO. 001' : 'EXPERIMENT 001  /  LIGHT STUDIES'}</p>
        <h1>{finale ? <>The night{' '}<br />kept a <i>garden.</i></> : <>One <i>Match.</i></>}</h1>
        {!finale && <p className="study-deck">A study of what light leaves behind.</p>}
      </div>

      <footer className="study-footer">
        <div>
          <p className="study-hint" aria-hidden="true">{hint}</p>
          <p className="visually-hidden" id="study-instructions">
            Use Take a match and Strike a light for keyboard ignition. Once lit, explore the specimen
            table with the arrow keys or W, A, S and D. Hold the light over each of the three engravings.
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
        {finale && <button className="study-control action-control replay-control" type="button"
          onClick={() => { experienceStore.resetExperience(); stage.current?.focus({ preventScroll: true }) }}>
          Begin again <span aria-hidden="true">↺</span>
        </button>}
      </footer>
    </div>
  )
}
