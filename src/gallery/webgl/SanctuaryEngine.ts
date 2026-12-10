import * as THREE from 'three'
import { ApertureTransition, type ApertureOptions } from './ApertureTransition'
import { FluidSimulation, type FluidMode } from './FluidSimulation'
import { FoldingPlanes } from './FoldingPlanes'
import { SanctuaryBackdrop } from './SanctuaryBackdrop'

export type SanctuaryVisualTarget = {
  bgHex: string
  lightTintHex: string
  fluidColorA: string
  fluidColorB: string
  beamOpacity: number
  reflectionOpacity: number
  fluidIntensity: number
  stageMode: number
  fluidMode: FluidMode
  showFoldingPlanes: boolean
}

export class SanctuaryEngine {
  private canvas: HTMLCanvasElement
  private renderer: THREE.WebGLRenderer | null = null
  private fluid: FluidSimulation | null = null
  private backdrop: SanctuaryBackdrop | null = null
  private folding: FoldingPlanes | null = null
  private aperture: ApertureTransition | null = null
  private sceneTarget: THREE.WebGLRenderTarget | null = null

  private width = 1
  private height = 1
  private dpr = 1
  private rafId: number | null = null
  private lastTime = 0
  private elapsed = 0
  private disposed = false
  private fallbackActive = false

  private scrollVelocity = 0
  private hoveredSlug: string | null = null
  private reducedMotion = false

  // Target visual state smoothly lerped in RAF
  private targetBg = new THREE.Color('#0A0A0C')
  private targetLight = new THREE.Color('#E8DFD1')
  private targetFluidA = new THREE.Color('#E8DFD1')
  private targetFluidB = new THREE.Color('#D9B68C')
  private targetBeamOpacity = 0.85
  private targetReflectionOpacity = 1.0
  private targetFluidIntensity = 0.95
  private targetStageMode = 0.0

  private lastPointerX = -1
  private lastPointerY = -1
  private pointerClientX = 0
  private pointerClientY = 0
  private onFallbackChange: (fallback: boolean) => void

  constructor(canvas: HTMLCanvasElement, onFallbackChange: (fallback: boolean) => void) {
    this.canvas = canvas
    this.onFallbackChange = onFallbackChange

    this.width = Math.max(window.innerWidth, 1)
    this.height = Math.max(window.innerHeight, 1)
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)

    try {
      const renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
      renderer.setPixelRatio(this.dpr)
      renderer.setSize(this.width, this.height, false)
      renderer.autoClear = false

      this.renderer = renderer
      this.fluid = new FluidSimulation(renderer, this.width, this.height)
      this.backdrop = new SanctuaryBackdrop(this.width, this.height)
      this.folding = new FoldingPlanes(this.width, this.height)
      this.aperture = new ApertureTransition(this.width, this.height)

      this.sceneTarget = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(this.width * this.dpr)),
        Math.max(1, Math.floor(this.height * this.dpr)),
        {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          format: THREE.RGBAFormat,
          depthBuffer: true,
          stencilBuffer: false,
        },
      )

      const u = this.backdrop.uniforms
      u.uDyeTex.value = this.fluid.dyeTexture
      u.uVelocityTex.value = this.fluid.velocityTexture
      u.uFluidTexelSize.value.set(1 / this.fluid.resolution, 1 / this.fluid.resolution)

      this.onFallbackChange(false)
    } catch {
      this.activateFallback()
    }

    this.handleResize = this.handleResize.bind(this)
    this.handlePointerMove = this.handlePointerMove.bind(this)
    this.handleVisibility = this.handleVisibility.bind(this)
    this.handleContextLost = this.handleContextLost.bind(this)
    this.handleContextRestored = this.handleContextRestored.bind(this)
    this.tick = this.tick.bind(this)

    window.addEventListener('resize', this.handleResize, { passive: true })
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true })
    document.addEventListener('visibilitychange', this.handleVisibility)
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost)
    this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored)

    if (!this.fallbackActive && !document.hidden) {
      this.startLoop()
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced
  }

  public setScrollVelocity(velocity: number): void {
    this.scrollVelocity = velocity
  }

  public setHoveredSlug(slug: string | null): void {
    this.hoveredSlug = slug
  }

  public setVisualTarget(target: SanctuaryVisualTarget): void {
    this.targetBg.set(target.bgHex)
    this.targetLight.set(target.lightTintHex)
    this.targetFluidA.set(target.fluidColorA)
    this.targetFluidB.set(target.fluidColorB)
    this.targetBeamOpacity = target.beamOpacity
    this.targetReflectionOpacity = target.reflectionOpacity
    this.targetFluidIntensity = target.fluidIntensity
    this.targetStageMode = target.stageMode
    this.fluid?.setMode(target.fluidMode)
    this.folding?.setEnabled(target.showFoldingPlanes)
  }

  public registerPlane(slug: string, element: HTMLElement, coverSrc: string | null): void {
    this.folding?.registerPlane(slug, element, coverSrc)
  }

  public unregisterPlane(slug: string): void {
    this.folding?.unregisterPlane(slug)
  }

  public triggerAperture(options: ApertureOptions): void {
    if (this.fallbackActive || !this.aperture || !this.renderer) {
      options.onMidpoint()
      options.onComplete?.()
      return
    }
    this.aperture.trigger(options)
  }

  public isFallback(): boolean {
    return this.fallbackActive
  }

  public dispose(): void {
    this.disposed = true
    this.stopLoop()
    window.removeEventListener('resize', this.handleResize)
    window.removeEventListener('pointermove', this.handlePointerMove)
    document.removeEventListener('visibilitychange', this.handleVisibility)
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost)
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored)

    this.fluid?.dispose()
    this.backdrop?.dispose()
    this.folding?.dispose()
    this.aperture?.dispose()
    this.sceneTarget?.dispose()
    this.renderer?.dispose()

    this.fluid = null
    this.backdrop = null
    this.folding = null
    this.aperture = null
    this.sceneTarget = null
    this.renderer = null
  }

  private activateFallback(): void {
    this.fallbackActive = true
    this.stopLoop()
    this.onFallbackChange(true)
  }

  private handleContextLost(event: Event): void {
    event.preventDefault()
    this.activateFallback()
  }

  private handleContextRestored(): void {
    if (this.disposed || !this.renderer) return
    this.fallbackActive = false
    this.onFallbackChange(false)
    if (!document.hidden) this.startLoop()
  }

  private handleVisibility(): void {
    if (document.hidden) {
      this.stopLoop()
    } else if (!this.fallbackActive && !this.disposed) {
      this.lastTime = performance.now()
      this.startLoop()
    }
  }

  private handleResize(): void {
    if (this.disposed || this.fallbackActive || !this.renderer) return
    this.width = Math.max(window.innerWidth, 1)
    this.height = Math.max(window.innerHeight, 1)
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)

    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(this.width, this.height, false)

    this.fluid?.resize(this.width, this.height)
    if (this.fluid) {
      this.backdrop?.resize(this.width, this.height, this.fluid.resolution)
    }
    this.folding?.resize(this.width, this.height)
    this.aperture?.resize(this.width, this.height)
    this.sceneTarget?.setSize(
      Math.max(1, Math.floor(this.width * this.dpr)),
      Math.max(1, Math.floor(this.height * this.dpr)),
    )
  }

  private handlePointerMove(event: PointerEvent): void {
    this.pointerClientX = event.clientX
    this.pointerClientY = event.clientY
    if (this.fallbackActive || this.reducedMotion || !this.fluid) return
    const nx = event.clientX / Math.max(this.width, 1)
    const ny = 1 - event.clientY / Math.max(this.height, 1)
    if (this.lastPointerX < 0) {
      this.lastPointerX = nx
      this.lastPointerY = ny
      return
    }
    const dx = nx - this.lastPointerX
    const dy = ny - this.lastPointerY
    this.lastPointerX = nx
    this.lastPointerY = ny
    this.fluid.pointerMove(nx, ny, dx, dy)
  }

  private startLoop(): void {
    if (this.rafId !== null) return
    this.lastTime = performance.now()
    this.rafId = window.requestAnimationFrame(this.tick)
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }

  private tick(now: number): void {
    if (this.disposed || this.fallbackActive || document.hidden) {
      this.rafId = null
      return
    }

    const dt = Math.min((now - this.lastTime) / 1000, 0.05)
    this.lastTime = now
    if (!this.reducedMotion) {
      this.elapsed += dt
    }

    const renderer = this.renderer
    const fluid = this.fluid
    const backdrop = this.backdrop
    const folding = this.folding
    const aperture = this.aperture

    if (!renderer || !fluid || !backdrop || !folding || !aperture) return

    // Step fluid solver
    fluid.update(dt, this.elapsed, this.reducedMotion)

    // Smoothly interpolate backdrop uniforms
    const lerpRate = this.reducedMotion ? 1 : Math.min(1, dt * 5.2)
    const u = backdrop.uniforms
    u.uTime.value = this.elapsed
    ;(u.uBgColor.value as THREE.Color).lerp(this.targetBg, lerpRate)
    ;(u.uLightTint.value as THREE.Color).lerp(this.targetLight, lerpRate)
    ;(u.uFluidColorA.value as THREE.Color).lerp(this.targetFluidA, lerpRate)
    ;(u.uFluidColorB.value as THREE.Color).lerp(this.targetFluidB, lerpRate)
    u.uBeamOpacity.value += (this.targetBeamOpacity - u.uBeamOpacity.value) * lerpRate
    u.uReflectionOpacity.value += (this.targetReflectionOpacity - u.uReflectionOpacity.value) * lerpRate
    u.uFluidIntensity.value += (this.targetFluidIntensity - u.uFluidIntensity.value) * lerpRate
    u.uStageMode.value += (this.targetStageMode - u.uStageMode.value) * lerpRate
    u.uDyeTex.value = fluid.dyeTexture
    u.uVelocityTex.value = fluid.velocityTexture
    u.uFluidTexelSize.value.set(1 / fluid.resolution, 1 / fluid.resolution)

    // Sync DOM-anchored folding planes
    folding.update(
      this.scrollVelocity,
      this.hoveredSlug,
      this.pointerClientX,
      this.pointerClientY,
      this.elapsed,
      this.reducedMotion,
      this.width,
      this.height,
    )

    // Render either directly to screen or via post-process Aperture Cut target
    if (aperture.isActive && this.sceneTarget) {
      renderer.setRenderTarget(this.sceneTarget)
      renderer.clear(true, true, false)
      backdrop.render(renderer)
      folding.render(renderer)
      aperture.render(renderer, this.sceneTarget.texture)
    } else {
      renderer.setRenderTarget(null)
      renderer.clear(true, true, false)
      backdrop.render(renderer)
      folding.render(renderer)
    }

    this.rafId = window.requestAnimationFrame(this.tick)
  }
}
