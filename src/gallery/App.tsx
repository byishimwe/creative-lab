import Lenis from 'lenis'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SoundEngine } from './audio/SoundEngine'
import { AboutOverlay } from './components/AboutOverlay'
import { EdgeChrome } from './components/EdgeChrome'
import { HeroSection } from './components/HeroSection'
import { IndexOverlay } from './components/IndexOverlay'
import { StudiesGrid, type StudyFilter } from './components/StudiesGrid'
import { StudyStage } from './components/StudyStage'
import {
  getExperimentHref,
  visibleExperiments,
  type ExperimentRecord,
} from './data/experiments'
import { getStudyTheme, SANCTUARY_HOME_THEME } from './data/studyThemes'
import { SanctuaryEngine } from './webgl/SanctuaryEngine'

type BaseRoute =
  | { kind: 'home' }
  | { kind: 'studies' }
  | { kind: 'study'; slug: string }

type OverlayMode = 'none' | 'index' | 'about'

function parseHashRoute(
  rawHash: string,
  prevBase: BaseRoute,
): { base: BaseRoute; overlay: OverlayMode } {
  const hash = rawHash.replace(/^#/, '')
  if (hash === '/index') {
    return { base: prevBase, overlay: 'index' }
  }
  if (hash === '/about') {
    return { base: prevBase, overlay: 'about' }
  }
  if (hash === '/studies') {
    return { base: { kind: 'studies' }, overlay: 'none' }
  }
  if (hash.startsWith('/study/')) {
    const slug = decodeURIComponent(hash.slice('/study/'.length).replace(/\/+$/, ''))
    const exists = visibleExperiments.some((e) => e.slug === slug)
    if (exists) {
      return { base: { kind: 'study', slug }, overlay: 'none' }
    }
  }
  return { base: { kind: 'home' }, overlay: 'none' }
}

function hashForBase(base: BaseRoute): string {
  if (base.kind === 'study') return `#/study/${base.slug}`
  if (base.kind === 'studies') return '#/studies'
  return '#/'
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const engineRef = useRef<SanctuaryEngine | null>(null)
  const pendingPlanesRef = useRef(
    new Map<string, { el: HTMLElement; cover: string | null }>(),
  )
  const lenisRef = useRef<Lenis | null>(null)
  const studiesSectionRef = useRef<HTMLElement | null>(null)
  const soundRef = useRef<SoundEngine | null>(null)
  if (!soundRef.current) {
    soundRef.current = new SoundEngine()
  }

  const initialParsed = useMemo(
    () => parseHashRoute(window.location.hash, { kind: 'home' }),
    [],
  )
  const [baseRoute, setBaseRoute] = useState<BaseRoute>(initialParsed.base)
  const [overlay, setOverlay] = useState<OverlayMode>(initialParsed.overlay)
  const baseRouteRef = useRef<BaseRoute>(initialParsed.base)
  baseRouteRef.current = baseRoute

  const [activeFilter, setActiveFilter] = useState<StudyFilter>('all')
  const [hoveredExperiment, setHoveredExperiment] = useState<ExperimentRecord | null>(null)
  const [activeSection, setActiveSection] = useState<'home' | 'studies'>(
    initialParsed.base.kind === 'studies' ? 'studies' : 'home',
  )
  const [scrollFactor, setScrollFactor] = useState(
    initialParsed.base.kind === 'studies' ? 1 : 0,
  )
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [webglFallback, setWebglFallback] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )

  const activeStudy = useMemo(() => {
    if (baseRoute.kind !== 'study') return null
    return visibleExperiments.find((e) => e.slug === baseRoute.slug) ?? null
  }, [baseRoute])

  const activeStudyTheme = useMemo(
    () => (activeStudy ? getStudyTheme(activeStudy) : null),
    [activeStudy],
  )

  const nextExperiment = useMemo(() => {
    if (!activeStudy || visibleExperiments.length < 2) return null
    const idx = visibleExperiments.findIndex((e) => e.slug === activeStudy.slug)
    return visibleExperiments[(idx + 1) % visibleExperiments.length] ?? null
  }, [activeStudy])

  // Watch prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Initialize persistent WebGL SanctuaryEngine once
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = new SanctuaryEngine(canvas, (fallback) => {
      setWebglFallback(fallback)
    })
    engineRef.current = engine
    for (const [slug, entry] of pendingPlanesRef.current.entries()) {
      engine.registerPlane(slug, entry.el, entry.cover)
    }
    return () => {
      engine.dispose()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion])

  // Initialize Lenis smooth scrolling for Home & Selected Studies
  useEffect(() => {
    const lenis = new Lenis({
      duration: reducedMotion ? 0.01 : 1.15,
      smoothWheel: !reducedMotion,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    })
    lenisRef.current = lenis

    const updateScrollMetrics = (scrollY: number, velocity: number) => {
      engineRef.current?.setScrollVelocity(velocity)
      const heroThreshold = Math.max(window.innerHeight * 0.65, 1)
      const factor = Math.min(1, Math.max(0, scrollY / heroThreshold))
      setScrollFactor(factor)
      setActiveSection(scrollY > window.innerHeight * 0.48 ? 'studies' : 'home')
    }

    lenis.on('scroll', ({ scroll, velocity }: { scroll: number; velocity: number }) => {
      updateScrollMetrics(scroll, velocity)
    })

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    // If loaded directly onto #/studies, scroll smoothly to the grid
    if (baseRouteRef.current.kind === 'studies' && studiesSectionRef.current) {
      lenis.scrollTo(studiesSectionRef.current, { immediate: true })
    }

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  // Pause Lenis vertical scrolling only while an overlay is open
  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (overlay !== 'none') {
      lenis.stop()
    } else {
      lenis.start()
    }
  }, [overlay])

  // Reset vertical scroll to top when entering or switching StudyStage
  useEffect(() => {
    if (!activeStudy) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }
  }, [activeStudy])

  // Sync URL hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash, baseRouteRef.current)
      setBaseRoute(parsed.base)
      setOverlay(parsed.overlay)
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Sync WebGL backdrop & fluid colors + drone harmonic with active view/hover
  useEffect(() => {
    const engine = engineRef.current
    if (activeStudy && activeStudyTheme) {
      engine?.setHoveredSlug(null)
      engine?.setVisualTarget({
        bgHex: activeStudyTheme.bgHex,
        lightTintHex: activeStudyTheme.lightTintHex,
        fluidColorA: activeStudyTheme.fluidColorA,
        fluidColorB: activeStudyTheme.fluidColorB,
        beamOpacity: 0.42,
        reflectionOpacity: 0,
        fluidIntensity: 0.9,
        stageMode: 1,
        fluidMode: 'stage',
        showFoldingPlanes: false,
      })
      soundRef.current?.setStudyFrequency(activeStudyTheme.droneFreqHz)
      return
    }

    const hoverTheme = hoveredExperiment ? getStudyTheme(hoveredExperiment) : null
    engine?.setHoveredSlug(hoveredExperiment?.slug ?? null)
    engine?.setVisualTarget({
      bgHex: SANCTUARY_HOME_THEME.bgHex,
      lightTintHex: hoverTheme ? hoverTheme.lightTintHex : SANCTUARY_HOME_THEME.lightTintHex,
      fluidColorA: hoverTheme ? hoverTheme.fluidColorA : SANCTUARY_HOME_THEME.fluidColorA,
      fluidColorB: hoverTheme ? hoverTheme.fluidColorB : SANCTUARY_HOME_THEME.fluidColorB,
      beamOpacity: 0.85 - scrollFactor * 0.42,
      reflectionOpacity: Math.max(0, 1 - scrollFactor * 1.45),
      fluidIntensity: 0.95 - scrollFactor * 0.2,
      stageMode: 0,
      fluidMode: activeSection === 'studies' ? 'studies' : 'home',
      showFoldingPlanes: overlay === 'none',
    })
    soundRef.current?.setStudyFrequency(
      hoverTheme ? hoverTheme.droneFreqHz : SANCTUARY_HOME_THEME.droneFreqHz,
    )
  }, [activeStudy, activeStudyTheme, hoveredExperiment, scrollFactor, activeSection, overlay])

  const navigateHash = useCallback((nextHash: string) => {
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    } else {
      const parsed = parseHashRoute(nextHash, baseRouteRef.current)
      setBaseRoute(parsed.base)
      setOverlay(parsed.overlay)
    }
  }, [])

  const scrollToStudies = useCallback(() => {
    const target = studiesSectionRef.current
    if (!target) return
    if (lenisRef.current) {
      lenisRef.current.start()
      lenisRef.current.scrollTo(target, { immediate: reducedMotion, duration: 1.15 })
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }, [reducedMotion])

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.start()
      lenisRef.current.scrollTo(0, { immediate: reducedMotion, duration: 1.0 })
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }, [reducedMotion])

  const handleToggleSound = useCallback(() => {
    const sound = soundRef.current
    if (!sound) return
    const next = sound.toggle()
    setSoundEnabled(next)
  }, [])

  const handleEnterStudies = useCallback(() => {
    const sound = soundRef.current
    if (sound) {
      sound.unlockIfNotMuted()
      setSoundEnabled(sound.isEnabled())
      sound.playAirSwell()
    }
    if (baseRoute.kind === 'study') {
      navigateHash('#/studies')
    } else {
      scrollToStudies()
    }
  }, [baseRoute.kind, navigateHash, scrollToStudies])

  const handleOpenStudyStage = useCallback(
    (experiment: ExperimentRecord) => {
      const theme = getStudyTheme(experiment)
      soundRef.current?.playApertureCut()
      setHoveredExperiment(null)

      const commit = () => {
        setOverlay('none')
        setBaseRoute({ kind: 'study', slug: experiment.slug })
        window.location.hash = `#/study/${experiment.slug}`
      }

      if (engineRef.current && !engineRef.current.isFallback()) {
        engineRef.current.triggerAperture({
          destColorHex: theme.bgHex,
          reducedMotion,
          onMidpoint: commit,
        })
      } else {
        commit()
      }
    },
    [reducedMotion],
  )

  const handleBackFromStage = useCallback(() => {
    soundRef.current?.playApertureCut()
    const commit = () => {
      setOverlay('none')
      setBaseRoute({ kind: 'studies' })
      window.location.hash = '#/studies'
      window.requestAnimationFrame(() => {
        scrollToStudies()
      })
    }

    if (engineRef.current && !engineRef.current.isFallback()) {
      engineRef.current.triggerAperture({
        destColorHex: SANCTUARY_HOME_THEME.bgHex,
        reducedMotion,
        onMidpoint: commit,
      })
    } else {
      commit()
    }
  }, [reducedMotion, scrollToStudies])

  const handleGoHome = useCallback(() => {
    if (baseRoute.kind === 'study') {
      soundRef.current?.playApertureCut()
      const commit = () => {
        setOverlay('none')
        setBaseRoute({ kind: 'home' })
        window.location.hash = '#/'
        window.requestAnimationFrame(() => scrollToTop())
      }
      if (engineRef.current && !engineRef.current.isFallback()) {
        engineRef.current.triggerAperture({
          destColorHex: SANCTUARY_HOME_THEME.bgHex,
          reducedMotion,
          onMidpoint: commit,
        })
      } else {
        commit()
      }
      return
    }
    setOverlay('none')
    navigateHash('#/')
    window.requestAnimationFrame(() => scrollToTop())
  }, [baseRoute.kind, navigateHash, reducedMotion, scrollToTop])

  const handleGoStudies = useCallback(() => {
    soundRef.current?.playAirSwell()
    setOverlay('none')
    if (baseRoute.kind === 'study') {
      handleBackFromStage()
      return
    }
    scrollToStudies()
  }, [baseRoute.kind, handleBackFromStage, scrollToStudies])

  const handleLaunchExperiment = useCallback(
    (experiment: ExperimentRecord) => {
      soundRef.current?.playApertureCut()
      const destination = getExperimentHref(experiment.slug)
      const commit = () => {
        window.location.assign(destination)
      }

      if (engineRef.current && !engineRef.current.isFallback()) {
        engineRef.current.triggerAperture({
          destColorHex: '#0A0A0C',
          reducedMotion,
          onMidpoint: commit,
        })
      } else {
        commit()
      }
    },
    [reducedMotion],
  )

  const handleOpenIndex = useCallback(() => {
    soundRef.current?.playAirSwell()
    navigateHash('#/index')
  }, [navigateHash])

  const handleOpenAbout = useCallback(() => {
    soundRef.current?.playAirSwell()
    navigateHash('#/about')
  }, [navigateHash])

  const handleCloseOverlay = useCallback(() => {
    soundRef.current?.playAirSwell()
    setOverlay('none')
    window.location.hash = hashForBase(baseRouteRef.current)
  }, [])

  const handleFilterChange = useCallback((nextFilter: StudyFilter) => {
    soundRef.current?.playAirSwell()
    setActiveFilter(nextFilter)
  }, [])

  const handleHoverStudy = useCallback((experiment: ExperimentRecord | null) => {
    setHoveredExperiment(experiment)
    if (experiment) {
      soundRef.current?.playHoverTick()
    }
  }, [])

  const handleRegisterPlane = useCallback(
    (slug: string, el: HTMLElement, cover: string | null) => {
      pendingPlanesRef.current.set(slug, { el, cover })
      engineRef.current?.registerPlane(slug, el, cover)
    },
    [],
  )

  const handleUnregisterPlane = useCallback((slug: string) => {
    pendingPlanesRef.current.delete(slug)
    engineRef.current?.unregisterPlane(slug)
  }, [])

  // Global keyboard shortcuts (Esc, I, M)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }

      if (event.key === 'Escape') {
        if (overlay !== 'none') {
          event.preventDefault()
          handleCloseOverlay()
        } else if (activeStudy) {
          event.preventDefault()
          handleBackFromStage()
        }
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'm' || event.key === 'M') {
        event.preventDefault()
        handleToggleSound()
      } else if (event.key === 'i' || event.key === 'I') {
        event.preventDefault()
        if (overlay === 'index') {
          handleCloseOverlay()
        } else {
          handleOpenIndex()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    activeStudy,
    handleBackFromStage,
    handleCloseOverlay,
    handleOpenIndex,
    handleToggleSound,
    overlay,
  ])

  const activeCssTheme = activeStudyTheme ?? SANCTUARY_HOME_THEME
  const rootStyle = {
    '--stage-bg': activeCssTheme.bgHex,
    '--stage-light': activeCssTheme.lightTintHex,
    '--stage-accent': activeStudyTheme
      ? activeStudyTheme.accentHex
      : SANCTUARY_HOME_THEME.fluidColorA,
    '--stage-accent-ink': activeStudyTheme ? activeStudyTheme.accentInkHex : '#0A0A0C',
  } as React.CSSProperties

  return (
    <div
      className="sanctuary-root"
      data-webgl={webglFallback ? 'fallback' : 'live'}
      style={rootStyle}
    >
      <canvas ref={canvasRef} className="sanctuary-canvas" aria-hidden="true" />
      <div className="sanctuary-fallback-bg" aria-hidden="true" />

      <EdgeChrome
        inStage={Boolean(activeStudy)}
        brandAccentColor={activeStudyTheme?.accentHex}
        stageHeaderLabel={activeStudyTheme?.headerLabel}
        activeSection={activeSection}
        soundEnabled={soundEnabled}
        onGoHome={handleGoHome}
        onGoStudies={handleGoStudies}
        onBackFromStage={handleBackFromStage}
        onOpenIndex={handleOpenIndex}
        onOpenAbout={handleOpenAbout}
        onToggleSound={handleToggleSound}
      />

      <main className="sanctuary-content">
        {activeStudy && activeStudyTheme ? (
          <StudyStage
            experiment={activeStudy}
            theme={activeStudyTheme}
            nextExperiment={nextExperiment}
            reducedMotion={reducedMotion}
            overlayOpen={overlay !== 'none'}
            onLaunchExperiment={handleLaunchExperiment}
            onSelectNextStudy={handleOpenStudyStage}
            onHoverInteractive={() => soundRef.current?.playHoverTick()}
          />
        ) : (
          <>
            <HeroSection
              reducedMotion={reducedMotion}
              onEnterStudies={handleEnterStudies}
              onHoverCta={() => soundRef.current?.playHoverTick()}
            />
            <StudiesGrid
              sectionRef={studiesSectionRef}
              experiments={visibleExperiments}
              activeFilter={activeFilter}
              onFilterChange={handleFilterChange}
              onSelectStudy={handleOpenStudyStage}
              onHoverStudy={handleHoverStudy}
              onRegisterPlane={handleRegisterPlane}
              onUnregisterPlane={handleUnregisterPlane}
            />
          </>
        )}
      </main>

      {overlay === 'index' && (
        <IndexOverlay
          experiments={visibleExperiments}
          onClose={handleCloseOverlay}
          onInspectStudy={handleOpenStudyStage}
          onLaunchExperiment={handleLaunchExperiment}
          onFilterChangeSound={() => soundRef.current?.playAirSwell()}
        />
      )}

      {overlay === 'about' && <AboutOverlay onClose={handleCloseOverlay} />}
    </div>
  )
}
