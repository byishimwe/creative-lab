import * as THREE from 'three'
import type { MonolithSpec } from './MonolithField'

const BASE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const WAVE_STEP_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uState;
  uniform vec2 uTexelSize;

  void main() {
    vec2 center = texture2D(uState, vUv).rg;
    float hCurr = center.r;
    float hPrev = center.g;

    float hL = texture2D(uState, vUv - vec2(uTexelSize.x, 0.0)).r;
    float hR = texture2D(uState, vUv + vec2(uTexelSize.x, 0.0)).r;
    float hT = texture2D(uState, vUv + vec2(0.0, uTexelSize.y)).r;
    float hB = texture2D(uState, vUv - vec2(0.0, uTexelSize.y)).r;

    float laplacian = (hL + hR + hT + hB) * 0.25 - hCurr;
    float hNext = (2.0 * hCurr - hPrev + laplacian * 0.88) * 0.986;

    // Gentle edge damping so waves never reflect harshly off simulation border
    float edgeFade = smoothstep(0.0, 0.06, vUv.x)
      * smoothstep(1.0, 0.94, vUv.x)
      * smoothstep(0.0, 0.06, vUv.y)
      * smoothstep(1.0, 0.94, vUv.y);
    hNext *= mix(0.85, 1.0, edgeFade);

    gl_FragColor = vec4(clamp(hNext, -1.0, 1.0), hCurr, 0.0, 1.0);
  }
`

const IMPULSE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uState;
  uniform vec2 uPoint;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uRing;

  void main() {
    vec2 center = texture2D(uState, vUv).rg;
    float dist = length(vUv - uPoint);
    float drop = 0.0;
    if (uRing > 0.5) {
      float ringDist = abs(dist - uRadius * 0.55);
      drop = exp(-pow(ringDist / max(uRadius * 0.35, 0.002), 2.0)) * uStrength;
    } else {
      drop = exp(-pow(dist / max(uRadius, 0.002), 2.0)) * uStrength;
    }
    gl_FragColor = vec4(clamp(center.r + drop, -1.0, 1.0), center.g, 0.0, 1.0);
  }
`

export const WATER_BASIN_ORIGIN_X = -18
export const WATER_BASIN_ORIGIN_Z = -28
export const WATER_BASIN_SIZE = 36

export class WaterSimulation {
  private renderer: THREE.WebGLRenderer
  private simRes: number
  private texelSize = new THREE.Vector2()
  private scene: THREE.Scene
  private camera: THREE.OrthographicCamera
  private quad: THREE.Mesh

  private readTarget: THREE.WebGLRenderTarget
  private writeTarget: THREE.WebGLRenderTarget
  private stepMat: THREE.ShaderMaterial
  private impulseMat: THREE.ShaderMaterial

  private pendingImpulses: Array<{ u: number; v: number; strength: number; radius: number; ring: boolean }> = []
  private monolithSpecs: readonly MonolithSpec[]
  private nextAmbientAt = 0
  private ambientCursor = 0

  constructor(renderer: THREE.WebGLRenderer, width: number, monolithSpecs: readonly MonolithSpec[]) {
    this.renderer = renderer
    this.simRes = width < 768 ? 128 : 256
    this.texelSize.set(1 / this.simRes, 1 / this.simRes)
    this.monolithSpecs = monolithSpecs

    renderer.extensions.get('EXT_color_buffer_float')
    renderer.extensions.get('EXT_color_buffer_half_float')

    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    this.readTarget = this.createTarget(this.simRes)
    this.writeTarget = this.createTarget(this.simRes)

    this.stepMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: WAVE_STEP_FRAGMENT,
      uniforms: {
        uState: { value: null },
        uTexelSize: { value: this.texelSize },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.impulseMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: IMPULSE_FRAGMENT,
      uniforms: {
        uState: { value: null },
        uPoint: { value: new THREE.Vector2(0.5, 0.5) },
        uRadius: { value: 0.02 },
        uStrength: { value: 0.04 },
        uRing: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.stepMat)
    this.quad.frustumCulled = false
    this.scene.add(this.quad)

    // Seed initial gentle concentric rings around foreground monolith bases
    this.seedInitialRipples()
  }

  public get texture(): THREE.Texture {
    return this.readTarget.texture
  }

  public get resolution(): number {
    return this.simRes
  }

  public injectWorldImpulse(
    worldX: number,
    worldZ: number,
    strength: number,
    radius = 0.018,
    ring = false,
  ): void {
    const u = (worldX - WATER_BASIN_ORIGIN_X) / WATER_BASIN_SIZE
    const v = (worldZ - WATER_BASIN_ORIGIN_Z) / WATER_BASIN_SIZE
    if (u < 0.02 || u > 0.98 || v < 0.02 || v > 0.98) return
    this.pendingImpulses.push({ u, v, strength, radius, ring })
    if (this.pendingImpulses.length > 10) {
      this.pendingImpulses.shift()
    }
  }

  public resize(width: number): void {
    const targetRes = width < 768 ? 128 : 256
    if (targetRes !== this.simRes) {
      this.simRes = targetRes
      this.texelSize.set(1 / this.simRes, 1 / this.simRes)
      this.readTarget.dispose()
      this.writeTarget.dispose()
      this.readTarget = this.createTarget(this.simRes)
      this.writeTarget = this.createTarget(this.simRes)
      this.seedInitialRipples()
    }
  }

  public update(elapsed: number, reducedMotion: boolean): void {
    const prevTarget = this.renderer.getRenderTarget()

    if (reducedMotion) {
      this.pendingImpulses.length = 0
      this.renderer.setRenderTarget(prevTarget)
      return
    }

    // Continuous autonomous staggered concentric ripples around submerged monolith bases
    if (elapsed >= this.nextAmbientAt && this.monolithSpecs.length > 0) {
      const idx = this.ambientCursor % Math.min(8, this.monolithSpecs.length)
      const spec = this.monolithSpecs[idx]
      const angle = elapsed * 1.3 + idx * 2.1
      const offset = Math.max(spec.w, spec.d) * 0.52
      this.injectWorldImpulse(
        spec.x + Math.cos(angle) * offset * 0.25,
        spec.z + Math.sin(angle) * offset * 0.25,
        0.036,
        0.028,
        true,
      )
      this.ambientCursor += 1
      this.nextAmbientAt = elapsed + 0.44
    }

    for (const imp of this.pendingImpulses) {
      this.impulseMat.uniforms.uState.value = this.readTarget.texture
      this.impulseMat.uniforms.uPoint.value.set(imp.u, imp.v)
      this.impulseMat.uniforms.uRadius.value = imp.radius
      this.impulseMat.uniforms.uStrength.value = imp.strength
      this.impulseMat.uniforms.uRing.value = imp.ring ? 1 : 0
      this.blit(this.impulseMat, this.writeTarget)
      this.swap()
    }
    this.pendingImpulses.length = 0

    // Step 2D shallow water wave equation
    this.stepMat.uniforms.uState.value = this.readTarget.texture
    this.blit(this.stepMat, this.writeTarget)
    this.swap()

    this.renderer.setRenderTarget(prevTarget)
  }

  public dispose(): void {
    this.readTarget.dispose()
    this.writeTarget.dispose()
    this.quad.geometry.dispose()
    this.stepMat.dispose()
    this.impulseMat.dispose()
  }

  private seedInitialRipples(): void {
    const prevTarget = this.renderer.getRenderTarget()
    const count = Math.min(6, this.monolithSpecs.length)
    for (let i = 0; i < count; i += 1) {
      const spec = this.monolithSpecs[i]
      const u = (spec.x - WATER_BASIN_ORIGIN_X) / WATER_BASIN_SIZE
      const v = (spec.z - WATER_BASIN_ORIGIN_Z) / WATER_BASIN_SIZE
      this.impulseMat.uniforms.uState.value = this.readTarget.texture
      this.impulseMat.uniforms.uPoint.value.set(u, v)
      this.impulseMat.uniforms.uRadius.value = 0.034
      this.impulseMat.uniforms.uStrength.value = 0.042
      this.impulseMat.uniforms.uRing.value = 1
      this.blit(this.impulseMat, this.writeTarget)
      this.swap()
    }
    this.renderer.setRenderTarget(prevTarget)
  }

  private blit(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget): void {
    this.quad.material = material
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.scene, this.camera)
  }

  private swap(): void {
    const tmp = this.readTarget
    this.readTarget = this.writeTarget
    this.writeTarget = tmp
  }

  private createTarget(size: number): THREE.WebGLRenderTarget {
    return new THREE.WebGLRenderTarget(size, size, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
    })
  }
}
