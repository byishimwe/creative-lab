import React, { useEffect, useRef, useState } from 'react'
import { SIMULATION_CONFIG, TEXT_CONFIG } from './engine/constants.ts'
import { integrateForces } from './engine/forces.ts'
import { GestureRecognizer } from './engine/gestures.ts'
import { ParticleSystem } from './engine/particles.ts'
import { AftertypeRenderer } from './engine/renderer.ts'
import { sampleTextTargets } from './engine/text.ts'

export interface SceneProps {
  text: string
  isIntro: boolean
  reducedMotion?: boolean
  onFirstInteraction?: () => void
  canvasRefCallback?: (canvas: HTMLCanvasElement | null) => void
  stageRef?: React.RefObject<HTMLDivElement | null>
}

// Track lifetime renderer constructions for continuous engine verification
declare global {
  interface Window {
    __AFTERTYPE_RENDERER_COUNT__?: number
    __AFTERTYPE_DEBUG__?: {
      getRendererCount: () => number
      getActiveCount: () => number
      getParticlePositions: () => Float32Array | null
      getParticleTargets: () => Float32Array | null
      getParticleAlphas: () => Float32Array | null
      getGestureState: () => unknown
      getRendererInfo?: () => unknown
    }
  }
}

export function Scene({
  text,
  isIntro,
  reducedMotion = false,
  onFirstInteraction,
  canvasRefCallback,
  stageRef,
}: SceneProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [webglFailed, setWebglFailed] = useState<boolean>(false)
  const [retryTrigger, setRetryTrigger] = useState<number>(0)

  const fontLoadVersion = useRef<number>(0)
  const canvasCallbackRef = useRef(canvasRefCallback)
  canvasCallbackRef.current = canvasRefCallback

  const onFirstInteractionRef = useRef(onFirstInteraction)
  onFirstInteractionRef.current = onFirstInteraction

  const engineRef = useRef<{
    renderer: AftertypeRenderer | null
    particles: ParticleSystem | null
    gesture: GestureRecognizer | null
    animationFrameId: number | null
    isFirstInteractionFired: boolean
    currentText: string
    isIntro: boolean
    reducedMotion: boolean
    width: number
    height: number
    isReady: boolean
  }>({
    renderer: null,
    particles: null,
    gesture: null,
    animationFrameId: null,
    isFirstInteractionFired: false,
    currentText: text,
    isIntro,
    reducedMotion,
    width: 1000,
    height: 800,
    isReady: false,
  })

  // Synchronize mutable props directly without triggering re-initialization
  engineRef.current.currentText = text
  engineRef.current.isIntro = isIntro
  engineRef.current.reducedMotion = reducedMotion

  // 1. One-time WebGL Engine Mount & Lifecycle
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    canvasCallbackRef.current?.(canvas)

    let renderer: AftertypeRenderer | null = null
    let particles: ParticleSystem | null = null
    let gesture: GestureRecognizer | null = null
    const engine = engineRef.current

    try {
      const rect = container.getBoundingClientRect()
      const width = Math.max(300, Math.floor(rect.width))
      const height = Math.max(300, Math.floor(rect.height))

      const isMobile = width < 768
      const particleCount = isMobile
        ? SIMULATION_CONFIG.mobileParticleCount
        : SIMULATION_CONFIG.desktopParticleCount

      particles = new ParticleSystem(particleCount)
      gesture = new GestureRecognizer(width, height)
      renderer = new AftertypeRenderer(canvas, width, height, particles)

      // Debug counter tracking
      if (typeof window !== 'undefined') {
        window.__AFTERTYPE_RENDERER_COUNT__ = (window.__AFTERTYPE_RENDERER_COUNT__ || 0) + 1
        window.__AFTERTYPE_DEBUG__ = {
          getRendererCount: () => window.__AFTERTYPE_RENDERER_COUNT__ || 0,
          getActiveCount: () => particles?.activeCount || 0,
          getParticlePositions: () => particles ? new Float32Array(particles.positions) : null,
          getParticleTargets: () => particles ? new Float32Array(particles.targets) : null,
          getParticleAlphas: () => particles ? new Float32Array(particles.alphas) : null,
          getGestureState: () => gesture?.getState() || null,
          getRendererInfo: () => renderer ? {
            pointsRendered: renderer.renderer.info.render.points,
            calls: renderer.renderer.info.render.calls,
            frustumCulled: renderer.points.frustumCulled,
            boundingSphere: renderer.geometry.boundingSphere ? {
              center: [
                renderer.geometry.boundingSphere.center.x,
                renderer.geometry.boundingSphere.center.y,
                renderer.geometry.boundingSphere.center.z,
              ],
              radius: renderer.geometry.boundingSphere.radius,
            } : null,
          } : null,
        }
      }

      engine.renderer = renderer
      engine.particles = particles
      engine.gesture = gesture
      engine.width = width
      engine.height = height
      setWebglFailed(false)
    } catch (err) {
      console.error('Aftertype WebGL initialization failed:', err)
      setWebglFailed(true)
      return
    }

    // Context loss listeners
    const handleContextLost = (e: Event) => {
      e.preventDefault()
      console.warn('Aftertype WebGL context lost')
    }
    const handleContextRestored = () => {
      console.info('Aftertype WebGL context restored')
      setRetryTrigger((prev) => prev + 1)
    }

    canvas.addEventListener('webglcontextlost', handleContextLost)
    canvas.addEventListener('webglcontextrestored', handleContextRestored)

    // Version-guarded target sampling
    const currentVersion = ++fontLoadVersion.current
    const applyTargets = (initialIntro = false) => {
      if (currentVersion !== fontLoadVersion.current || !engine.particles) return
      const phrase = engine.isIntro ? TEXT_CONFIG.introPhrase : engine.currentText
      const layout = sampleTextTargets(phrase, {
        stageWidth: engine.width,
        stageHeight: engine.height,
        targetCount: engine.particles.maxCount,
        isIntro: engine.isIntro,
      })

      if (initialIntro) {
        engine.particles.initializeIntroPositions(layout.targets, layout.activeCount, engine.width, engine.height)
      } else {
        engine.particles.retarget(layout.targets, layout.activeCount)
      }
      engine.isReady = true
    }

    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready
        .then(() => applyTargets(engine.isIntro))
        .catch(() => applyTargets(engine.isIntro))
    } else {
      applyTargets(engine.isIntro)
    }

    // High performance RAF simulation loop
    let lastTimestamp = performance.now()
    const loop = (timestamp: number) => {
      const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05)
      lastTimestamp = timestamp

      if (!document.hidden && particles && renderer && gesture) {
        gesture.tick(timestamp, dt)
        integrateForces(
          particles,
          gesture.getState(),
          dt,
          engine.width,
          engine.height,
          engine.reducedMotion
        )
        renderer.render()
      }

      engine.animationFrameId = requestAnimationFrame(loop)
    }

    engine.animationFrameId = requestAnimationFrame(loop)

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current || !renderer || !gesture) return
      const newRect = containerRef.current.getBoundingClientRect()
      const nw = Math.max(300, Math.floor(newRect.width))
      const nh = Math.max(300, Math.floor(newRect.height))
      engine.width = nw
      engine.height = nh
      gesture.resize(nw, nh)
      renderer.resize(nw, nh)

      if (particles) {
        const phrase = engine.isIntro ? TEXT_CONFIG.introPhrase : engine.currentText
        const layout = sampleTextTargets(phrase, {
          stageWidth: nw,
          stageHeight: nh,
          targetCount: particles.maxCount,
          isIntro: engine.isIntro,
        })
        particles.retarget(layout.targets, layout.activeCount)
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      canvas.removeEventListener('webglcontextrestored', handleContextRestored)

      if (engine.animationFrameId) cancelAnimationFrame(engine.animationFrameId)
      renderer?.dispose()
      engine.renderer = null
      engine.particles = null
      engine.gesture = null
      canvasCallbackRef.current?.(null)
    }
  }, [retryTrigger])

  // 2. Smooth Particle Retargeting on Text / Mode Change (NEVER RECREATES WEBGL)
  useEffect(() => {
    const engine = engineRef.current
    if (!engine.particles || !engine.isReady) return

    const phrase = isIntro ? TEXT_CONFIG.introPhrase : text
    const layout = sampleTextTargets(phrase, {
      stageWidth: engine.width,
      stageHeight: engine.height,
      targetCount: engine.particles.maxCount,
      isIntro,
    })

    engine.particles.retarget(layout.targets, layout.activeCount)
  }, [text, isIntro])

  // Pointer event handlers with accurate stage coordinates
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = rect.height / 2 - (e.clientY - rect.top)

    try {
      if (!canvas.hasPointerCapture(e.pointerId)) {
        canvas.setPointerCapture(e.pointerId)
      }
    } catch {
      // Ignored if capture unsupported
    }

    engineRef.current.gesture?.onPointerDown(e.pointerId, x, y, performance.now())

    if (!engineRef.current.isFirstInteractionFired) {
      engineRef.current.isFirstInteractionFired = true
      onFirstInteractionRef.current?.()
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = rect.height / 2 - (e.clientY - rect.top)

    engineRef.current.gesture?.onPointerMove(e.pointerId, x, y, performance.now())

    if (!engineRef.current.isFirstInteractionFired && e.buttons > 0) {
      engineRef.current.isFirstInteractionFired = true
      onFirstInteractionRef.current?.()
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = rect.height / 2 - (e.clientY - rect.top)

    try {
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignored
    }

    engineRef.current.gesture?.onPointerUp(e.pointerId, x, y, performance.now())
  }

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    engineRef.current.gesture?.onPointerCancel(e.pointerId)
  }

  // Pointer leave should only reset if pointer is NOT currently captured
  const handlePointerLeave = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      return // Continue tracking through pointer capture
    }
    engineRef.current.gesture?.onBlur()
  }

  // Keyboard accessibility controls on stage
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const gesture = engineRef.current.gesture
    if (!gesture) return

    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      gesture.moveVirtualCursor(-1, 0, e.shiftKey)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      gesture.moveVirtualCursor(1, 0, e.shiftKey)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      gesture.moveVirtualCursor(0, 1, e.shiftKey)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      gesture.moveVirtualCursor(0, -1, e.shiftKey)
    } else if (e.key === ' ') {
      e.preventDefault()
      gesture.pulseVirtualCursor()
    }
  }

  if (webglFailed) {
    return (
      <div
        role="alert"
        className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#090A0A] text-[#F3F1EA] space-y-4"
      >
        <h2 className="text-xl font-medium tracking-wide">WebGL Acceleration Required</h2>
        <p className="max-w-md text-sm text-[#A4A5A0] leading-relaxed">
          AFTERTYPE transforms typography into thousands of living particles using WebGL. Please enable hardware
          acceleration or reload the page to explore.
        </p>
        <button
          onClick={() => setRetryTrigger((c) => c + 1)}
          className="px-5 py-2 rounded-full bg-[#F3F1EA] text-[#090A0A] text-xs font-semibold hover:bg-[#D8C9AD] transition-colors"
        >
          Retry initialization
        </button>
      </div>
    )
  }

  return (
    <div
      ref={(el) => {
        containerRef.current = el
        if (stageRef) (stageRef as React.MutableRefObject<HTMLDivElement | null>).current = el
      }}
      tabIndex={0}
      role="region"
      aria-label="Interactive typography particle stage. Use arrow keys to explore, space to pulse, shift+arrow to gather."
      onKeyDown={handleKeyDown}
      className="absolute inset-0 w-full h-full outline-none focus:ring-1 focus:ring-[#D8C9AD]/40 select-none overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerLeave}
        className="interactive-stage w-full h-full block cursor-crosshair touch-none"
      />
    </div>
  )
}
