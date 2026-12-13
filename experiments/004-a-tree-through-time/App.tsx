import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ACESFilmicToneMapping } from 'three'
import Scene from './Scene.tsx'
import { getStageAt, type TimelineStageId } from './timeline/constants.ts'
import { clamp01 } from './utils/rng.ts'

gsap.registerPlugin(ScrollTrigger)

class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? (
      <div className="flex h-full w-full items-center justify-center bg-[#dce3e4] px-6 text-center text-[#1f221c]" role="alert">
        <p className="max-w-md text-sm leading-relaxed">
          A Tree Through Time requires WebGL to render the three-dimensional clearing. Enable hardware acceleration and reload to enter.
        </p>
      </div>
    ) : (
      this.props.children
    )
  }
}

function getInitialQueryProgress(): number | null {
  if (typeof window === 'undefined') return null
  const raw = new URLSearchParams(window.location.search).get('progress')
  if (raw === null) return null
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? clamp01(parsed) : null
}

function detectLowPower(): boolean {
  if (typeof window === 'undefined') return false
  const narrow = window.matchMedia?.('(max-width: 767px)').matches ?? false
  const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
  return narrow || lowCores
}

export default function App() {
  const runwayRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<number>(getInitialQueryProgress() ?? 0)
  const introRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)
  const lastStageRef = useRef<TimelineStageId>(getStageAt(progressRef.current).id)

  const [stageAnnouncement, setStageAnnouncement] = useState<string>(
    () => getStageAt(progressRef.current).announcement,
  )
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [isLowPower, setIsLowPower] = useState<boolean>(() => detectLowPower())

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqNarrow = window.matchMedia('(max-width: 767px)')
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    const onResize = () => setIsLowPower(detectLowPower())
    mqMotion.addEventListener('change', onMotion)
    mqNarrow.addEventListener('change', onResize)
    return () => {
      mqMotion.removeEventListener('change', onMotion)
      mqNarrow.removeEventListener('change', onResize)
    }
  }, [])

  useEffect(() => {
    const syncOverlay = (p: number) => {
      if (introRef.current) {
        const introOpacity = clamp01(1 - p / 0.045)
        introRef.current.style.opacity = String(introOpacity)
        introRef.current.style.visibility = introOpacity <= 0.01 ? 'hidden' : 'visible'
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleY(${p})`
      }
      const stage = getStageAt(p)
      if (stage.id !== lastStageRef.current) {
        lastStageRef.current = stage.id
        setStageAnnouncement(stage.announcement)
      }
    }

    const initialQuery = getInitialQueryProgress()
    if (initialQuery !== null) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      window.scrollTo({ top: Math.round(maxScroll * initialQuery), behavior: 'instant' as ScrollBehavior })
      progressRef.current = initialQuery
      syncOverlay(initialQuery)
    } else {
      syncOverlay(progressRef.current)
    }

    const ctx = gsap.context(() => {
      if (!runwayRef.current) return
      ScrollTrigger.create({
        trigger: runwayRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reducedMotion ? true : 0.45,
        onUpdate: (self) => {
          progressRef.current = self.progress
          syncOverlay(self.progress)
        },
      })
    }, runwayRef)

    return () => {
      ctx.revert()
    }
  }, [reducedMotion])

  return (
    <main ref={runwayRef} className="relative h-[800vh] w-full bg-[#dce3e4]">
      <div
        className="sticky top-0 h-dvh min-h-[360px] w-full overflow-hidden"
        role="region"
        aria-label="A Tree Through Time — interactive three-dimensional Japanese maple"
      >
        <StageBoundary>
          <Canvas
            shadows
            dpr={isLowPower ? [1, 1.4] : [1, 1.85]}
            camera={{ position: [0.15, 3.45, 15.6], fov: 38, near: 0.2, far: 140 }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: 'high-performance',
              toneMapping: ACESFilmicToneMapping,
              toneMappingExposure: 1.02,
            }}
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-[#dce3e4] px-6 text-center text-[#1f221c]">
                <p className="max-w-md text-sm">WebGL is required to experience A Tree Through Time.</p>
              </div>
            }
          >
            <Suspense fallback={null}>
              <Scene
                progressRef={progressRef}
                isLowPower={isLowPower}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </Canvas>
        </StageBoundary>

        {/* Restrained opening title & scroll cue — fades out as growth begins */}
        <div
          ref={introRef}
          className="tree-title-shadow pointer-events-none absolute inset-x-0 top-10 z-10 flex flex-col items-center px-6 text-center transition-opacity duration-200 md:top-12"
        >
          <h1 className="text-xl font-normal tracking-wide text-[#1f221c]/85 md:text-2xl">
            A Tree Through Time
          </h1>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[#1f221c]/55">
            Scroll
          </p>
        </div>

        {/* Ultra-subtle 2px hairline progress indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 z-10 h-28 w-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-[#1f221c]/12 md:right-6"
        >
          <div
            ref={progressFillRef}
            className="h-full w-full origin-top bg-[#8d1d1a]/65"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>

        {/* Polite screen-reader stage announcements */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {stageAnnouncement}
        </div>
      </div>
    </main>
  )
}
