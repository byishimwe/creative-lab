import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Scene } from './Scene.tsx'
import { exportCanvasPng } from './engine/capture.ts'
import { TEXT_CONFIG } from './engine/constants.ts'
import { countGraphemes, normalizeText } from './engine/text.ts'

export type AppState = 'intro' | 'active'

export function App(): React.JSX.Element {
  const [appState, setAppState] = useState<AppState>('intro')
  const [phrase, setPhrase] = useState<string>(TEXT_CONFIG.samplePhrase)
  const [showHelp, setShowHelp] = useState<boolean>(false)
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false)
  const [reducedMotion, setReducedMotion] = useState<boolean>(false)
  const [viewportBottomOffset, setViewportBottomOffset] = useState<number>(32)

  const inputRef = useRef<HTMLInputElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const invokingHelpBtnRef = useRef<HTMLButtonElement | null>(null)
  const helpCloseBtnRef = useRef<HTMLButtonElement | null>(null)
  const helpDialogRef = useRef<HTMLDivElement | null>(null)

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

  // Track visual viewport to lift controls above virtual keyboard on mobile
  useEffect(() => {
    if (typeof window !== 'undefined' && window.visualViewport) {
      const handleVisualResize = () => {
        const vv = window.visualViewport
        if (!vv) return
        const kbOffset = window.innerHeight - vv.height
        setViewportBottomOffset(Math.max(32, kbOffset + 16))
      }
      window.visualViewport.addEventListener('resize', handleVisualResize)
      window.visualViewport.addEventListener('scroll', handleVisualResize)
      return () => {
        window.visualViewport?.removeEventListener('resize', handleVisualResize)
        window.visualViewport?.removeEventListener('scroll', handleVisualResize)
      }
    }
  }, [])

  // Global listener for direct typing from intro (without hijacking buttons or inputs)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // If help modal is open, let its focus trap handle keys
      if (showHelp) {
        if (e.key === 'Escape') {
          e.preventDefault()
          closeHelp()
        }
        return
      }

      // Never intercept keys when focus is inside interactive elements
      const target = e.target as HTMLElement | null
      const isInteractive =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if (isInteractive || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) {
        return
      }

      // If in intro and a printable non-whitespace character is typed
      if (appState === 'intro' && e.key.length === 1 && e.key.trim().length > 0) {
        e.preventDefault()
        const initialChar = normalizeText(e.key)
        setPhrase(initialChar)
        setAppState('active')
        setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.focus()
            inputRef.current.setSelectionRange(initialChar.length, initialChar.length)
          }
        }, 15)
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [appState, showHelp])

  // Open Help with focus save
  const openHelp = (e: React.MouseEvent<HTMLButtonElement>) => {
    invokingHelpBtnRef.current = e.currentTarget
    setShowHelp(true)
    setTimeout(() => {
      helpCloseBtnRef.current?.focus()
    }, 20)
  }

  // Close Help with focus restoration
  const closeHelp = () => {
    setShowHelp(false)
    setTimeout(() => {
      invokingHelpBtnRef.current?.focus()
    }, 20)
  }

  // Focus trap inside Help dialog
  const handleHelpKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeHelp()
      return
    }

    if (e.key === 'Tab') {
      const dialog = helpDialogRef.current
      if (!dialog) return
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault()
          last.focus()
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
  }

  // Entry pathway A: Click "Start playing"
  const handleStartPlaying = () => {
    setPhrase(TEXT_CONFIG.samplePhrase)
    setAppState('active')
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.select()
      }
    }, 25)
  }

  // Live input change with strict grapheme ceiling
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = normalizeText(e.target.value, TEXT_CONFIG.maxGraphemes)
    setPhrase(next)
  }

  // Enter commits and blurs input, returning focus to stage without clearing
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
      stageRef.current?.focus()
    }
  }

  // Explicit Clear
  const handleClear = () => {
    setPhrase('')
    inputRef.current?.focus()
  }

  // Explicit About
  const handleAbout = () => {
    setAppState('intro')
  }

  // Save image capture
  const handleSaveImage = () => {
    if (!canvasRef.current) return
    const success = exportCanvasPng(canvasRef.current, `aftertype-${phrase || 'empty'}.png`)
    if (success) {
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 2400)
    }
  }

  const graphemeCount = countGraphemes(phrase)
  const isIntro = appState === 'intro'

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#090A0A] text-[#F3F1EA] select-none">
      {/* Semantic accessible header for screen readers */}
      <h1 className="sr-only">AFTERTYPE — Words are made to move. Interactive Typography Playground</h1>
      <div className="sr-only" aria-live="polite">
        {isIntro
          ? 'Introduction: Words are made to move.'
          : phrase
          ? `Displaying: ${phrase}`
          : 'Type something to create your typography.'}
      </div>

      {/* Particle Stage */}
      <Scene
        text={phrase}
        isIntro={isIntro}
        reducedMotion={reducedMotion}
        canvasRefCallback={handleCanvasRef}
        stageRef={stageRef}
      />

      {/* Top Navigation Bar */}
      <header className="absolute top-0 left-0 right-0 p-6 md:p-8 flex justify-between items-center pointer-events-none z-10">
        <div className="flex items-center space-x-3 pointer-events-auto">
          <button
            onClick={handleAbout}
            aria-label="AFTERTYPE home"
            className="text-sm font-semibold tracking-widest text-[#F3F1EA] hover:text-[#D8C9AD] transition-colors focus:outline-none"
          >
            AFTERTYPE
          </button>
        </div>

        <div className="flex items-center space-x-4 pointer-events-auto">
          {appState === 'active' && (
            <>
              <button
                onClick={handleSaveImage}
                aria-label="Save artwork image as PNG"
                className="text-xs text-[#A4A5A0] hover:text-[#F3F1EA] transition-colors focus:outline-none"
              >
                {saveSuccess ? 'Saved PNG' : 'Save image'}
              </button>
              <button
                onClick={handleAbout}
                aria-label="About Aftertype"
                className="text-xs text-[#A4A5A0] hover:text-[#F3F1EA] transition-colors focus:outline-none"
              >
                About
              </button>
            </>
          )}

          <button
            onClick={openHelp}
            aria-label="Help and gesture guide"
            className="text-xs text-[#A4A5A0] hover:text-[#F3F1EA] transition-colors focus:outline-none"
          >
            Help
          </button>
        </div>
      </header>

      {/* Intro Presentation Layer */}
      {isIntro && (
        <div className="absolute inset-0 flex flex-col justify-between items-center py-16 md:py-20 px-6 pointer-events-none z-10">
          <div className="pt-4 md:pt-8 text-center">
            <span className="text-xs tracking-widest text-[#A4A5A0] uppercase font-mono">
              Interactive Typography Playground
            </span>
          </div>

          {/* Central space reserved for particle headline "Words are made to move." */}
          <div className="my-auto h-32 md:h-44" aria-hidden="true" />

          {/* Bottom CTA Block */}
          <div className="flex flex-col items-center space-y-4 max-w-md text-center pointer-events-auto pb-4">
            <p className="text-xs md:text-sm text-[#A4A5A0] leading-relaxed">
              Turn anything you type into thousands of living particles. Push them, pull them, scatter them — and watch them return.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                onClick={handleStartPlaying}
                className="px-6 py-2.5 rounded-full bg-[#F3F1EA] text-[#090A0A] font-semibold text-xs md:text-sm hover:bg-[#D8C9AD] transition-colors shadow-lg focus:outline-none"
              >
                Start playing
              </button>
              <span className="text-xs text-[#676A68] italic">
                Or just start typing
              </span>
            </div>

            <div className="pt-3 text-[10px] md:text-xs tracking-wider text-[#676A68] uppercase font-mono">
              Type to create · Move to disturb · Drag to reshape · Release to reform
            </div>
          </div>
        </div>
      )}

      {/* Active Play Interface */}
      {appState === 'active' && (
        <div
          className="absolute left-0 right-0 flex flex-col items-center px-4 pointer-events-none z-10 transition-all duration-150"
          style={{ bottom: `${viewportBottomOffset}px` }}
        >
          <div className="w-full max-w-md flex items-center bg-[#090A0A]/85 backdrop-blur-md border border-[#676A68]/40 rounded-full px-4 py-2 pointer-events-auto shadow-2xl focus-within:border-[#D8C9AD]">
            <input
              ref={inputRef}
              type="text"
              value={phrase}
              onChange={handleInputChange}
              onKeyDown={handleInputKeyDown}
              placeholder="Type something."
              aria-label="Text to render as particles"
              className="flex-1 bg-transparent border-none text-sm text-[#F3F1EA] placeholder-[#676A68] focus:outline-none px-2"
            />

            {phrase.length > 0 && (
              <button
                onClick={handleClear}
                aria-label="Clear text"
                className="text-xs text-[#A4A5A0] hover:text-[#F3F1EA] px-2 py-1 transition-colors focus:outline-none"
              >
                Clear
              </button>
            )}

            <span className="text-[10px] text-[#676A68] pl-2 border-l border-[#676A68]/30 font-mono">
              {graphemeCount}/{TEXT_CONFIG.maxGraphemes}
            </span>
          </div>

          <div className="mt-3 text-[10px] tracking-wider text-[#676A68] uppercase font-mono pointer-events-none">
            {phrase ? 'Move · Drag · Hold · Circle · Flick · Release' : 'Type something to begin'}
          </div>
        </div>
      )}

      {/* Accessible Help Modal with Focus Trap */}
      {showHelp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-title"
          ref={helpDialogRef}
          onKeyDown={handleHelpKeyDown}
          className="absolute inset-0 bg-[#090A0A]/90 backdrop-blur-md flex items-center justify-center p-6 z-50 pointer-events-auto"
        >
          <div className="max-w-md w-full bg-[#090A0A] border border-[#676A68]/50 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-[#676A68]/30 pb-4">
              <h2 id="help-title" className="text-base font-semibold tracking-wide text-[#F3F1EA]">
                How to play with AFTERTYPE
              </h2>
              <button
                ref={helpCloseBtnRef}
                onClick={closeHelp}
                aria-label="Close help"
                className="text-sm text-[#A4A5A0] hover:text-[#F3F1EA] p-1 focus:outline-none"
              >
                ✕
              </button>
            </div>

            <ul className="space-y-3 text-xs md:text-sm text-[#A4A5A0] leading-relaxed">
              <li><strong className="text-[#F3F1EA]">Type</strong> — make your own words.</li>
              <li><strong className="text-[#F3F1EA]">Move</strong> — gently push particles apart.</li>
              <li><strong className="text-[#F3F1EA]">Drag</strong> — stretch words into ribbons.</li>
              <li><strong className="text-[#F3F1EA]">Hold</strong> — gather particles toward your finger or cursor.</li>
              <li><strong className="text-[#F3F1EA]">Circle</strong> — create a swirl.</li>
              <li><strong className="text-[#F3F1EA]">Flick</strong> — scatter a little more.</li>
              <li><strong className="text-[#F3F1EA]">Release</strong> — let everything reform.</li>
            </ul>

            <div className="pt-2 border-t border-[#676A68]/30 flex justify-between items-center">
              <button
                onClick={() => setReducedMotion((prev) => !prev)}
                className="text-xs text-[#A4A5A0] hover:text-[#F3F1EA] transition-colors focus:outline-none"
              >
                {reducedMotion ? 'Enable full motion' : 'Reduce motion'}
              </button>

              <button
                onClick={closeHelp}
                className="px-4 py-1.5 rounded-full bg-[#F3F1EA] text-[#090A0A] text-xs font-semibold hover:bg-[#D8C9AD] transition-colors focus:outline-none"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default App
