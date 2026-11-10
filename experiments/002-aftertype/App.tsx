import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Scene } from './Scene.tsx'
import { exportCanvasPng } from './engine/capture.ts'
import { TEXT_CONFIG } from './engine/constants.ts'
import { deleteLastGrapheme, normalizeText } from './engine/text.ts'

export default function App(): React.JSX.Element {
  const [phrase, setPhrase] = useState<string>(TEXT_CONFIG.introSequence[0].text)
  const [isIntro, setIsIntro] = useState<boolean>(true)
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false)
  const [reducedMotion, setReducedMotion] = useState<boolean>(false)

  const inputRef = useRef<HTMLInputElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const introTimersRef = useRef<number[]>([])
  const isIntroSequenceActiveRef = useRef<boolean>(true)

  // Stable callback for canvas reference
  const handleCanvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas
  }, [])

  // Detect OS reduced motion preference on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      setReducedMotion(mq.matches)
      const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
      mq.addEventListener('change', handler)
      return () => mq.removeEventListener('change', handler)
    }
  }, [])

  // Helper to cancel pending intro sequence timers
  const cancelIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((id) => clearTimeout(id))
    introTimersRef.current = []
    isIntroSequenceActiveRef.current = false
  }, [])

  // Start or restart the 10-second choreographed intro sequence:
  // a. "Words" (first)
  // b. "Are Made" (second)
  // c. "To Move" (third)
  // d. passes a bit more time than others
  // e. "Type Anything" (lastly)
  const startIntroSequence = useCallback(() => {
    cancelIntroTimers()
    isIntroSequenceActiveRef.current = true

    // Step a: "Words"
    setPhrase(TEXT_CONFIG.introSequence[0].text)
    setIsIntro(true)

    // Step b: "Are Made" at 1800ms
    const timer1 = window.setTimeout(() => {
      setPhrase(TEXT_CONFIG.introSequence[1].text)
      setIsIntro(true)
    }, 1800)

    // Step c: "To Move" at 3600ms
    const timer2 = window.setTimeout(() => {
      setPhrase(TEXT_CONFIG.introSequence[2].text)
      setIsIntro(true)
    }, 3600)

    // Step d & e: Lingers on "To Move" for 2600ms, then "Type Anything" arrives at 6200ms (<10s total)
    const timer3 = window.setTimeout(() => {
      setPhrase(TEXT_CONFIG.introSequence[3].text)
      setIsIntro(false)
      isIntroSequenceActiveRef.current = false
      if (inputRef.current) {
        inputRef.current.value = TEXT_CONFIG.introSequence[3].text
      }
    }, 6200)

    introTimersRef.current = [timer1, timer2, timer3]
  }, [cancelIntroTimers])

  useEffect(() => {
    startIntroSequence()
    return () => cancelIntroTimers()
  }, [startIntroSequence, cancelIntroTimers])

  // Global keyboard input listener for seamless typing without visible input boxes
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Allow browser shortcuts (e.g. Ctrl+R, Cmd+C, Cmd+Option+I)
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return

      const target = e.target as HTMLElement | null
      if (target?.tagName === 'BUTTON') {
        // Let Enter/Space activate focused buttons (e.g. Save image or Aftertype)
        if (e.key === ' ' || e.key === 'Enter') return
      }

      // Handle Backspace (delete last character/grapheme)
      if (e.key === 'Backspace') {
        e.preventDefault()
        const wasSequenceActive = isIntroSequenceActiveRef.current
        cancelIntroTimers()
        setIsIntro(false)

        setPhrase((prev) => {
          // If still in the intro sequence or displaying default "Type Anything", clear to empty on backspace
          if ((wasSequenceActive && ['Words', 'Are Made', 'To Move'].includes(prev)) || prev === 'Type Anything') {
            if (inputRef.current) inputRef.current.value = ''
            return ''
          }
          const next = deleteLastGrapheme(prev)
          if (inputRef.current) inputRef.current.value = next
          return next
        })
        return
      }

      // Handle printable characters (letters, numbers, punctuation, spaces, emojis)
      if (e.key.length === 1) {
        e.preventDefault()
        const wasSequenceActive = isIntroSequenceActiveRef.current
        cancelIntroTimers()
        setIsIntro(false)

        setPhrase((prev) => {
          // If user begins typing while intro words or the default "Type Anything" are showing, start fresh with the typed key
          if ((wasSequenceActive && ['Words', 'Are Made', 'To Move'].includes(prev)) || prev === 'Type Anything') {
            const initial = normalizeText(e.key, TEXT_CONFIG.maxGraphemes)
            if (inputRef.current) inputRef.current.value = initial
            return initial
          }
          // Otherwise continue / append to current phrase (allowing whatever case user wants)
          const next = normalizeText(prev + e.key, TEXT_CONFIG.maxGraphemes)
          if (inputRef.current) inputRef.current.value = next
          return next
        })
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [cancelIntroTimers])

  // Native input change for mobile virtual keyboards & IME input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    cancelIntroTimers()
    setIsIntro(false)
    const val = e.target.value
    // If the input was "Type Anything" and user typed a character, or typed from fresh
    if (phrase === 'Type Anything' && val !== 'Type Anything') {
      // If user typed one character while it was "Type Anything"
      const typedChar = val.replace('Type Anything', '')
      const freshVal = typedChar.length > 0 ? typedChar : val
      const next = normalizeText(freshVal, TEXT_CONFIG.maxGraphemes)
      setPhrase(next)
      if (inputRef.current) inputRef.current.value = next
      return
    }
    const next = normalizeText(val, TEXT_CONFIG.maxGraphemes)
    setPhrase(next)
  }

  // Tapping canvas or stage focuses the hidden input (opens virtual keyboard on mobile)
  const handleStageClick = () => {
    inputRef.current?.focus()
  }

  // Save image capture
  const handleSaveImage = () => {
    if (!canvasRef.current) return
    const success = exportCanvasPng(canvasRef.current, `aftertype-${phrase || 'artwork'}.png`)
    if (success) {
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 2400)
    }
  }

  return (
    <main
      className="relative w-screen h-[100dvh] overflow-hidden bg-[#090A0A] text-[#F3F1EA] select-none"
      onClick={handleStageClick}
    >
      {/* Semantic accessible header for screen readers */}
      <h1 className="sr-only">Aftertype — Words are made to move.</h1>
      <div className="sr-only" aria-live="polite">
        {phrase ? `Displaying: ${phrase}` : 'Empty canvas'}
      </div>

      {/* Hidden input for mobile virtual keyboards & accessibility (no visual box or hints) */}
      <input
        ref={inputRef}
        type="text"
        value={phrase}
        onChange={handleInputChange}
        aria-label="Text to render as particles"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
        className="fixed opacity-0 pointer-events-none -top-96 -left-96 w-1 h-1"
      />

      {/* Particle Stage */}
      <Scene
        text={phrase}
        isIntro={isIntro}
        reducedMotion={reducedMotion}
        canvasRefCallback={handleCanvasRef}
        stageRef={stageRef}
      />

      {/* Top Navigation Bar: Title-case project name + Primary Save button only */}
      <header className="absolute top-0 left-0 right-0 p-6 md:p-8 flex justify-between items-center pointer-events-none z-10">
        <div className="flex items-center space-x-3 pointer-events-auto">
          <button
            onClick={startIntroSequence}
            aria-label="Aftertype home"
            className="text-sm font-semibold tracking-wide text-[#F3F1EA] hover:text-[#D8C9AD] transition-colors focus:outline-none"
          >
            Aftertype
          </button>
        </div>

        <div className="flex items-center pointer-events-auto">
          <button
            onClick={handleSaveImage}
            aria-label="Save artwork image as PNG"
            className="px-5 py-2.5 rounded-full bg-[#F3F1EA] text-[#090A0A] font-semibold text-xs md:text-sm hover:bg-[#D8C9AD] transition-all shadow-lg active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D8C9AD]"
          >
            {saveSuccess ? 'Saved PNG' : 'Save image'}
          </button>
        </div>
      </header>
    </main>
  )
}
