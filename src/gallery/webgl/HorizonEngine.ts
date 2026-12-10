import * as THREE from 'three'
import { MonolithField } from './MonolithField'
import { SkyAtmosphere } from './SkyAtmosphere'
import { StudyPlanes } from './StudyPlanes'
import { TransitionFilter, type TransitionOptions } from './TransitionFilter'
import { WaterSimulation } from './WaterSimulation'
import { WaterSurface } from './WaterSurface'

export type HorizonViewState = {
  inStage: boolean
  stageBgHex: string
  scrollFactor: number
  showStudyPlanes: boolean
}

export class HorizonEngine {
  private canvas: HTMLCanvasElement
  private renderer: THREE.WebGLRenderer | null = null
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private reflectCamera: THREE.PerspectiveCamera
  private reflectMatrix = new THREE.Matrix4()

  private sky: SkyAtmosphere | null = null
  private monoliths: MonolithField | null = null
  private waterSim: WaterSimulation | null = null
  private waterSurface: WaterSurface | null = null
  private studyPlanes: StudyPlanes | null = null
  private transition: TransitionFilter | null = null

  private reflectionTarget: THREE.WebGLRenderTarget | null = null
  private sceneTarget: THREE.WebGLRenderTarget | null = null

  private raycaster = new THREE.Raycaster()
  private pointerNdc = new THREE.Vector2()
  private waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  private rayHitPoint = new THREE.Vector3()
  private lastWaterHit: THREE.Vector3 | null = null

  private width = 1
  private height = 1
  private dpr = 1
  private rafId: number | null = null
  private lastTime = 0
  private elapsed = 0
  private disposed = false
  private fallbackActive = false

  private reducedMotion = false
  private hoveredSlug: string | null = null
  private pointerClientX = 0
  private pointerClientY = 0
  private targetParallaxX = 0
  private targetParallaxY = 0
  private currentParallaxX = 0
  private currentParallaxY = 0

  private viewState: HorizonViewState = {
    inStage: false,
    stageBgHex: '#EDE9E2',
    scrollFactor: 0,
    showStudyPlanes: true,
  }
  private smoothScrollFactor = 0
  private stageColor = new THREE.Color('#EDE9E2')

  private onFallbackChange: (fallback: boolean) => void
  private onWaterClickCallback?: () => void

  constructor(
    canvas: HTMLCanvasElement,
    onFallbackChange: (fallback: boolean) => void,
    onWaterClick?: () => void,
  ) {
    this.canvas = canvas
    this.onFallbackChange = onFallbackChange
    this.onWaterClickCallback = onWaterClick

    this.width = Math.max(window.innerWidth, 1)
    this.height = Math.max(window.innerHeight, 1)
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(44, this.width / this.height, 0.1, 150)
    this.camera.position.set(0, 1.55, 4.8)
    this.camera.lookAt(0, 1.25, -8)

    this.reflectCamera = new THREE.PerspectiveCamera(44, this.width / this.height, 0.1, 150)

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
      this.sky = new SkyAtmosphere()
      this.sky.addTo(this.scene)

      this.monoliths = new MonolithField()
      this.monoliths.addTo(this.scene)

      this.waterSim = new WaterSimulation(renderer, this.width, this.monoliths.specs)
      this.waterSurface = new WaterSurface()
      this.waterSurface.addTo(this.scene)

      this.studyPlanes = new StudyPlanes(this.width, this.height)
      this.transition = new TransitionFilter()

      const reflW = Math.max(2, Math.floor(this.width * 0.5))
      const reflH = Math.max(2, Math.floor(this.height * 0.5))
      this.reflectionTarget = new THREE.WebGLRenderTarget(reflW, reflH, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
      })

      this.sceneTarget = new THREE.WebGLRenderTarget(
        Math.max(2, Math.floor(this.width * this.dpr)),
        Math.max(2, Math.floor(this.height * this.dpr)),
        {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          format: THREE.RGBAFormat,
          depthBuffer: true,
        },
      )

      this.onFallbackChange(false)
    } catch {
      this.activateFallback()
    }

    this.handleResize = this.handleResize.bind(this)
    this.handlePointerMove = this.handlePointerMove.bind(this)
    this.handlePointerDown = this.handlePointerDown.bind(this)
    this.handleVisibility = this.handleVisibility.bind(this)
    this.handleContextLost = this.handleContextLost.bind(this)
    this.handleContextRestored = this.handleContextRestored.bind(this)
    this.tick = this.tick.bind(this)

    window.addEventListener('resize', this.handleResize, { passive: true })
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', this.handlePointerDown, { passive: true })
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

  public setHoveredSlug(slug: string | null): void {
    this.hoveredSlug = slug
  }

  public setViewState(next: HorizonViewState): void {
    this.viewState = next
    this.stageColor.set(next.stageBgHex)
    this.studyPlanes?.setEnabled(next.showStudyPlanes && !next.inStage)
  }

  public registerPlane(slug: string, element: HTMLElement, coverSrc: string | null): void {
    this.studyPlanes?.registerPlane(slug, element, coverSrc)
  }

  public unregisterPlane(slug: string): void {
    this.studyPlanes?.unregisterPlane(slug)
  }

  public triggerTransition(options: TransitionOptions): void {
    if (this.fallbackActive || !this.transition || !this.renderer) {
      options.onMidpoint()
      options.onComplete?.()
      return
    }
    this.transition.trigger(options)
  }

  public isFallback(): boolean {
    return this.fallbackActive
  }

  public dispose(): void {
    this.disposed = true
    this.stopLoop()
    window.removeEventListener('resize', this.handleResize)
    window.removeEventListener('pointermove', this.handlePointerMove)
    window.removeEventListener('pointerdown', this.handlePointerDown)
    document.removeEventListener('visibilitychange', this.handleVisibility)
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost)
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored)

    this.sky?.dispose()
    this.monoliths?.dispose()
    this.waterSim?.dispose()
    this.waterSurface?.dispose()
    this.studyPlanes?.dispose()
    this.transition?.dispose()
    this.reflectionTarget?.dispose()
    this.sceneTarget?.dispose()
    this.renderer?.dispose()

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

    this.camera.aspect = this.width / this.height
    this.camera.updateProjectionMatrix()

    this.reflectCamera.aspect = this.width / this.height
    this.reflectCamera.updateProjectionMatrix()

    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(this.width, this.height, false)

    this.waterSim?.resize(this.width)
    this.studyPlanes?.resize(this.width, this.height)

    this.reflectionTarget?.setSize(
      Math.max(2, Math.floor(this.width * 0.5)),
      Math.max(2, Math.floor(this.height * 0.5)),
    )
    this.sceneTarget?.setSize(
      Math.max(2, Math.floor(this.width * this.dpr)),
      Math.max(2, Math.floor(this.height * this.dpr)),
    )
  }

  private raycastWater(clientX: number, clientY: number): THREE.Vector3 | null {
    this.pointerNdc.set(
      (clientX / Math.max(this.width, 1)) * 2 - 1,
      -(clientY / Math.max(this.height, 1)) * 2 + 1,
    )
    this.raycaster.setFromCamera(this.pointerNdc, this.camera)
    const hit = this.raycaster.ray.intersectPlane(this.waterPlane, this.rayHitPoint)
    return hit
  }

  private handlePointerMove(event: PointerEvent): void {
    this.pointerClientX = event.clientX
    this.pointerClientY = event.clientY
    if (this.fallbackActive || this.reducedMotion) return

    const nx = event.clientX / Math.max(this.width, 1) - 0.5
    const ny = 0.5 - event.clientY / Math.max(this.height, 1)
    this.targetParallaxX = nx * 0.64 // ±0.32
    this.targetParallaxY = ny * 0.24 // ±0.12

    if (this.viewState.inStage || !this.viewState.showStudyPlanes || !this.waterSim) return

    const hit = this.raycastWater(event.clientX, event.clientY)
    if (!hit) {
      this.lastWaterHit = null
      return
    }
    if (this.lastWaterHit) {
      const dist = hit.distanceTo(this.lastWaterHit)
      if (dist > 0.04) {
        const strength = THREE.MathUtils.clamp(dist * 0.12, 0.04, 0.16)
        this.waterSim.injectWorldImpulse(hit.x, hit.z, strength, 0.017, false)
        this.lastWaterHit.copy(hit)
      }
    } else {
      this.lastWaterHit = hit.clone()
    }
  }

  private handlePointerDown(event: PointerEvent): void {
    if (this.fallbackActive || this.reducedMotion || this.viewState.inStage || !this.waterSim) {
      return
    }
    const target = event.target as HTMLElement | null
    if (target?.closest('a, button, [role="dialog"]')) return

    const hit = this.raycastWater(event.clientX, event.clientY)
    if (hit) {
      this.waterSim.injectWorldImpulse(hit.x, hit.z, 0.24, 0.026, true)
      this.onWaterClickCallback?.()
    }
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

  private renderWorld(target: THREE.WebGLRenderTarget | null): void {
    const renderer = this.renderer
    const sky = this.sky
    const monoliths = this.monoliths
    const waterSim = this.waterSim
    const waterSurface = this.waterSurface
    const studyPlanes = this.studyPlanes
    if (!renderer || !sky || !monoliths || !waterSim || !waterSurface || !studyPlanes) return

    if (this.viewState.inStage) {
      renderer.setRenderTarget(target)
      renderer.setClearColor(this.stageColor, 1)
      renderer.clear(true, true, false)
      return
    }

    // Smooth camera parallax + scroll glide across the water horizon
    const lerpRate = this.reducedMotion ? 1 : 0.08
    this.currentParallaxX += (this.targetParallaxX - this.currentParallaxX) * lerpRate
    this.currentParallaxY += (this.targetParallaxY - this.currentParallaxY) * lerpRate
    this.smoothScrollFactor += (this.viewState.scrollFactor - this.smoothScrollFactor) * 0.1

    const camX = this.reducedMotion ? 0 : this.currentParallaxX
    const camY = (this.reducedMotion ? 0 : this.currentParallaxY) + 1.55 + this.smoothScrollFactor * 0.28
    const camZ = 4.8 - this.smoothScrollFactor * 2.2
    const lookY = 1.25 - this.smoothScrollFactor * 0.22
    const lookZ = -8.0 - this.smoothScrollFactor * 2.5

    this.camera.position.set(camX, camY, camZ)
    this.camera.lookAt(camX * 0.35, lookY, lookZ)
    this.camera.updateMatrixWorld()

    // 1. Planar Reflection Pass (mirrored camera across y = 0)
    if (this.reflectionTarget) {
      this.reflectCamera.position.set(camX, -camY, camZ)
      this.reflectCamera.up.set(0, 1, 0)
      this.reflectCamera.lookAt(camX * 0.35, -lookY, lookZ)
      this.reflectCamera.updateMatrixWorld()
      this.reflectMatrix.multiplyMatrices(
        this.reflectCamera.projectionMatrix,
        this.reflectCamera.matrixWorldInverse,
      )

      waterSurface.meshObject.visible = false
      sky.update(this.elapsed, this.reflectCamera.position, this.smoothScrollFactor)
      monoliths.setPassState(this.reflectCamera.position, true, this.smoothScrollFactor)

      renderer.setRenderTarget(this.reflectionTarget)
      renderer.clear(true, true, false)
      renderer.render(this.scene, this.reflectCamera)
      waterSurface.meshObject.visible = true
    }

    // 2. Main 3D World Pass (Sky + Monoliths + Water Surface + Study Planes)
    sky.update(this.elapsed, this.camera.position, this.smoothScrollFactor)
    monoliths.setPassState(this.camera.position, false, this.smoothScrollFactor)
    if (this.reflectionTarget) {
      waterSurface.update(
        this.elapsed,
        this.reducedMotion,
        this.camera.position,
        waterSim.texture,
        waterSim.resolution,
        this.reflectionTarget.texture,
        this.reflectMatrix,
      )
    }

    studyPlanes.update(
      this.hoveredSlug,
      this.pointerClientX,
      this.pointerClientY,
      this.elapsed,
      this.reducedMotion,
      this.width,
      this.height,
    )

    renderer.setRenderTarget(target)
    renderer.clear(true, true, false)
    renderer.render(this.scene, this.camera)
    studyPlanes.render(renderer)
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

    if (!this.viewState.inStage) {
      this.waterSim?.update(this.elapsed, this.reducedMotion)
    }

    if (this.transition?.isActive && this.sceneTarget && this.renderer) {
      this.renderWorld(this.sceneTarget)
      this.transition.render(this.renderer, this.sceneTarget.texture)
    } else {
      this.renderWorld(null)
    }

    this.rafId = window.requestAnimationFrame(this.tick)
  }
}
