import React, { useEffect, useRef } from 'react'
import { SIMULATION_CONFIG, TEXT_CONFIG } from './engine/constants'
import { integrateForces } from './engine/forces'
import { GestureRecognizer } from './engine/gestures'
import { ParticleSystem } from './engine/particles'
import { AftertypeRenderer } from './engine/renderer'
import { sampleTextTargets } from './engine/text'

export interface SceneProps {
  text: string
  isIntro: boolean
  reducedMotion?: boolean
  onFirstInteraction?: () => void
  canvasRefCallback?: (canvas: HTMLCanvasElement | null) => void
  stageRef?: React.RefObject<HTMLDivElement | null>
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

  const engineRef = useRef<{
    renderer: AftertypeRenderer | null
    particles: ParticleSystem | null
    gesture: GestureRecognizer | null
    animationFrameId: number | null
    lastTime: number
    isFirstInteractionFired: boolean
    currentText: string
    isIntro: boolean
    width: number
    height: number
  }>({
    renderer: null,
    particles: null,
    gesture: null,
    animationFrameId: null,
    lastTime: performance.now(),
    isFirstInteractionFired: false,
    currentText: text,
    isIntro,
    width: 1000,
    height: 800,
  })

  // Keep engineRef state up-to-date
  engineRef.current.currentText = text
  engineRef.current.isIntro = isIntro

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    canvasRefCallback?.(canvas)

    const rect = container.getBoundingClientRect()
    const width = Math.max(300, Math.floor(rect.width))
    const height = Math.max(300, Math.floor(rect.height))

    const isMobile = width < 768
    const particleCount = isMobile
      ? SIMULATION_CONFIG.mobileParticleCount
      : SIMULATION_CONFIG.desktopParticleCount

    const particles = new ParticleSystem(particleCount)
    const gesture = new GestureRecognizer(width, height)
    const renderer = new AftertypeRenderer(canvas, width, height, particles)

    const engine = engineRef.current
    engine.renderer = renderer
    engine.particles = particles
    engine.gesture = gesture
    engine.width = width
    engine.height = height

    // Target sampling function
    const updateTargets = (initialIntro = false) => {
      const phrase = engine.isIntro ? TEXT_CONFIG.introPhrase : engine.currentText
      const layout = sampleTextTargets(phrase, {
        stageWidth: engine.width,
        stageHeight: engine.height,
        targetCount: particles.maxCount,
        isIntro: engine.isIntro,
      })

      if (initialIntro) {
        particles.initializeIntroPositions(layout.targets, layout.activeCount, engine.width, engine.height)
      } else {
        particles.retarget(layout.targets, layout.activeCount)
      }
    }

    // Wait for fonts then sample targets
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        updateTargets(isIntro)
      }).catch(() => {
        updateTargets(isIntro)
      })
    } else {
      updateTargets(isIntro)
    }

    // Main animation loop
    let lastTimestamp = performance.now()
    const loop = (timestamp: number) => {
      const dt = (timestamp - lastTimestamp) / 1000
      lastTimestamp = timestamp

      if (!document.hidden) {
        gesture.tick(timestamp)
        integrateForces(particles, gesture.getState(), dt, engine.width, engine.height, reducedMotion)
        renderer.render()
      }

      engine.animationFrameId = requestAnimationFrame(loop)
    }

    engine.animationFrameId = requestAnimationFrame(loop)

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current) return
      const newRect = containerRef.current.getBoundingClientRect()
      const nw = Math.max(300, Math.floor(newRect.width))
      const nh = Math.max(300, Math.floor(newRect.height))
      engine.width = nw
      engine.height = nh
      gesture.resize(nw, nh)
      renderer.resize(nw, nh)
      updateTargets(false)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (engine.animationFrameId) cancelAnimationFrame(engine.animationFrameId)
      renderer.dispose()
      canvasRefCallback?.(null)
    }
  }, [canvasRefCallback, isIntro, reducedMotion])

  // Update targets when text or isIntro changes
  useEffect(() => {
    const engine = engineRef.current
    if (!engine.particles) return

    const phrase = isIntro ? TEXT_CONFIG.introPhrase : text
    const layout = sampleTextTargets(phrase, {
      stageWidth: engine.width,
      stageHeight: engine.height,
      targetCount: engine.particles.maxCount,
      isIntro,
    })

    engine.particles.retarget(layout.targets, layout.activeCount)
  }, [text, isIntro])

  // Pointer event handlers with coordinate translation
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX - rect.left) - rect.width / 2
    const y = rect.height / 2 - (e.clientY - rect.top)

    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {
      // Ignored if capture unsupported
    }

    engineRef.current.gesture?.onPointerDown(e.pointerId, x, y, performance.now())

    if (!engineRef.current.isFirstInteractionFired) {
      engineRef.current.isFirstInteractionFired = true
      onFirstInteraction?.()
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX - rect.left) - rect.width / 2
    const y = rect.height / 2 - (e.clientY - rect.top)

    engineRef.current.gesture?.onPointerMove(e.pointerId, x, y, performance.now())

    if (!engineRef.current.isFirstInteractionFired && e.buttons > 0) {
      engineRef.current.isFirstInteractionFired = true
      onFirstInteraction?.()
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX - rect.left) - rect.width / 2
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

  // Keyboard navigation on stage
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
      className="absolute inset-0 w-full h-full outline-none focus:ring-1 focus:ring-[#D8C9AD]/40 select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={() => engineRef.current.gesture?.onBlur()}
        className="interactive-stage w-full h-full block cursor-crosshair touch-none"
      />
    </div>
  )
}
