import { useEffect, useState } from 'react'
import { experienceStore, useExperienceStore } from '../interaction/experienceStore'
import { soundEngine } from '../effects/audioManager'

export default function OverlayUI({
  onKeyboardMove,
}: {
  onKeyboardMove: (dx: number, dy: number) => void
}) {
  const state = useExperienceStore()
  const [hintVisible, setHintVisible] = useState(true)

  // Sound toggle
  const toggleSound = () => {
    const isMuted = experienceStore.toggleMute()
    soundEngine.setMuted(isMuted)
  }

  // Fade hint gently on text changes
  useEffect(() => {
    setHintVisible(false)
    const t = setTimeout(() => setHintVisible(true), 250)
    return () => clearTimeout(t)
  }, [state.hintText])

  // Keyboard navigation & strike triggers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Space or Enter to strike if holding
      if (e.code === 'Space' || e.code === 'Enter') {
        if (state.phase === 'READY' || state.phase === 'READY_NEXT') {
          experienceStore.pickupMatch()
          soundEngine.playPickup()
        } else if (state.phase === 'HOLDING') {
          soundEngine.playStrikeFriction(1.0)
          experienceStore.triggerIgnition()
        }
      }

      // Arrow keys or WASD to navigate when burning
      const step = 0.12
      if (e.key === 'ArrowLeft' || e.key === 'KeyA') onKeyboardMove(-step, 0)
      if (e.key === 'ArrowRight' || e.key === 'KeyD') onKeyboardMove(step, 0)
      if (e.key === 'ArrowUp' || e.key === 'KeyW') onKeyboardMove(0, step)
      if (e.key === 'ArrowDown' || e.key === 'KeyS') onKeyboardMove(0, -step)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.phase, onKeyboardMove])

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 select-none overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-xl sm:text-2xl font-light tracking-[0.25em] text-[#eedec5]">
              ONE MATCH
            </h1>
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#d4a86a]/60 border border-[#d4a86a]/30 px-1.5 py-0.5 rounded-sm">
              EXP. 001
            </span>
          </div>
          <p className="font-serif italic text-xs tracking-wider text-[#a89882]/70">
            A study of what light leaves behind.
          </p>
        </div>

        {/* Right Controls: Sound & Match Indicator */}
        <div className="flex items-center gap-6 pointer-events-auto">
          {/* Matches remaining physical indicator */}
          <div
            className="flex items-center gap-1.5 text-xs text-[#a89882]/80"
            title={`${state.matchesRemaining} match${state.matchesRemaining === 1 ? '' : 'es'} remaining`}
            aria-label={`${state.matchesRemaining} matches remaining`}
          >
            <span className="font-mono text-[10px] tracking-widest text-[#a89882]/60 uppercase mr-1">
              Matches
            </span>
            {[1, 2, 3].map(num => {
              const available = num <= state.matchesRemaining
              return (
                <div
                  key={num}
                  className={`w-1.5 h-4 rounded-full transition-all duration-500 ${
                    available
                      ? 'bg-[#f4ab41] shadow-[0_0_8px_rgba(244,171,65,0.7)]'
                      : 'bg-white/10'
                  }`}
                />
              )
            })}
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={state.isMuted ? 'Unmute sound' : 'Mute sound'}
            className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#eedec5]/70 hover:text-[#eedec5] transition-colors border border-white/10 hover:border-white/30 px-2.5 py-1 rounded bg-[#0a0806]/60 backdrop-blur-xs cursor-pointer"
          >
            {state.isMuted ? 'Sound: Off' : 'Sound: On'}
          </button>
        </div>
      </header>

      {/* Middle Contextual Hint */}
      <div className="flex justify-center items-center my-auto">
        {state.hintText && (
          <div
            className={`transition-opacity duration-700 max-w-md text-center px-4 py-2 rounded-full bg-[#0a0806]/40 backdrop-blur-xs border border-white/5 ${
              hintVisible ? 'opacity-90' : 'opacity-0'
            }`}
          >
            <p className="font-serif italic text-xs sm:text-sm tracking-wide text-[#dcd0b8]/80">
              {state.hintText}
            </p>
          </div>
        )}
      </div>

      {/* Accessible Strike Action Button for Keyboard / Screen Readers */}
      {state.phase === 'HOLDING' && (
        <div className="pointer-events-auto flex justify-center mb-6">
          <button
            type="button"
            onClick={() => {
              soundEngine.playStrikeFriction(1.0)
              experienceStore.triggerIgnition()
            }}
            className="font-serif text-xs tracking-[0.2em] uppercase text-[#100d0a] bg-[#f4ab41] hover:bg-[#ffc166] px-5 py-2 rounded shadow-[0_0_15px_rgba(244,171,65,0.6)] cursor-pointer transition-all transform hover:scale-105 active:scale-95"
          >
            Strike Match [Space / Click]
          </button>
        </div>
      )}

      {/* Bottom Footer / Discovery Status */}
      <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[#8a7a68]/70 text-[11px]">
        {/* Discovered Specimen Counter */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#a89882]/50">
            Specimens Uncovered:
          </span>
          <div className="flex gap-2">
            {(['root', 'leaf', 'bloom'] as const).map(key => {
              const disc = state.discoveries[key]
              return (
                <span
                  key={key}
                  className={`font-serif tracking-wider uppercase text-[10px] px-2 py-0.5 rounded border transition-colors duration-500 ${
                    disc.discovered
                      ? 'border-[#d4a86a]/60 text-[#f4ab41] bg-[#f4ab41]/10'
                      : 'border-white/10 text-white/30'
                  }`}
                >
                  {key}
                </span>
              )
            })}
          </div>
        </div>

        {/* Burn Progress Bar (during BURNING) */}
        {state.phase === 'BURNING' && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#a89882]/60">
              Flame:
            </span>
            <div className="w-24 sm:w-32 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#f4ab41] to-[#c8491c] transition-all duration-100"
                style={{ width: `${Math.max(0, (1 - state.burnProgress) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </footer>

      {/* FINALE FULLSCREEN CINEMATIC OVERLAY */}
      {(state.phase === 'FINAL_REVEAL' || state.phase === 'COMPLETE') && (
        <div className="pointer-events-auto absolute inset-0 z-30 flex flex-col items-center justify-center p-8 text-center animate-fade-in bg-gradient-to-t from-[#080706]/85 via-transparent to-[#080706]/75">
          <div className="max-w-xl space-y-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#d4a86a]/80">
              STUDY NO. 001 · COMPLETED
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-light tracking-[0.18em] text-[#fff1ce] drop-shadow-[0_2px_12px_rgba(244,171,65,0.4)]">
              THE NIGHT KEPT A GARDEN.
            </h2>
            <p className="font-serif italic text-sm sm:text-base text-[#d5c3a0]/85 max-w-md mx-auto leading-relaxed">
              Three sparks in darkness. The delicate roots, leaves, and nocturnal blossoms are preserved forever in ink and memory.
            </p>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => experienceStore.resetExperience()}
                className="font-serif tracking-[0.25em] text-xs uppercase px-8 py-3 rounded border border-[#d4a86a]/40 bg-[#16120e]/80 text-[#eedec5] hover:text-[#fff1ce] hover:border-[#d4a86a] hover:bg-[#201a14] transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.5)] cursor-pointer"
              >
                Begin again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
