/**
 * The Ordinary, Reimagined - Experiment 003
 * A complete narrative website experience exploring conventional vs extraordinary product presentation
 */

import { Prologue } from './components/Prologue'
import { Reset } from './components/Reset'
import { Question } from './components/Question'
import { ConventionalWebsite } from './components/ConventionalWebsite'
import { DistortionLayer } from './components/DistortionLayer'
import { Breaking } from './components/Breaking'
import { ExtraordinaryWebsite } from './components/ExtraordinaryWebsite'
import { useExperienceStore } from './experienceStore'

export default function App() {
  const { currentState } = useExperienceStore()
  
  return (
    <main className="relative w-full h-screen overflow-hidden bg-[#171310]">
      {/* Render current experience state */}
      {currentState === 'prologue' && <Prologue />}
      {currentState === 'reset' && <Reset />}
      {currentState === 'question' && <Question />}
      {(currentState === 'conventional' || currentState === 'stillness' || currentState === 'distortion') && <ConventionalWebsite />}
      {(currentState === 'distortion' || currentState === 'stillness') && <DistortionLayer />}
      {currentState === 'breaking' && <Breaking />}
      {(currentState === 'revelation' || currentState === 'final') && <ExtraordinaryWebsite />}
      
      {/* Accessibility: keyboard shortcut to skip to final state */}
      <button
        onClick={() => useExperienceStore.getState().transitionTo('revelation')}
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded"
        aria-label="Skip to alternative presentation"
      >
        Skip to alternative AUREN presentation
      </button>
    </main>
  )
}
