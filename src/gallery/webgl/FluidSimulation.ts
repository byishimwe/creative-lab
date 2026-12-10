import * as THREE from 'three'

export type FluidMode = 'home' | 'studies' | 'stage'

const BASE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const SPLAT_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTarget;
  uniform vec2 uPoint;
  uniform vec3 uValue;
  uniform float uRadius;
  uniform float uAspect;

  void main() {
    vec2 p = vUv - uPoint;
    p.x *= uAspect;
    float splat = exp(-dot(p, p) / max(uRadius, 0.0001));
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat * uValue, 1.0);
  }
`

const ADVECTION_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexelSize;
  uniform float uDt;
  uniform float uDissipation;

  void main() {
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vec2 coord = clamp(vUv - uDt * vel * uTexelSize * 46.0, vec2(0.002), vec2(0.998));
    vec4 result = texture2D(uSource, coord);
    gl_FragColor = vec4(result.rgb * uDissipation, 1.0);
  }
`

const DIVERGENCE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uVelocity;
  uniform vec2 uTexelSize;

  void main() {
    float L = texture2D(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
    float R = texture2D(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
    float T = texture2D(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
    float B = texture2D(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;

    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`

const PRESSURE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  uniform vec2 uTexelSize;

  void main() {
    float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
    float div = texture2D(uDivergence, vUv).x;

    float pressure = (L + R + T + B - div) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`

const GRADIENT_SUBTRACT_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  uniform vec2 uTexelSize;

  void main() {
    float L = texture2D(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;

    vec2 vel = texture2D(uVelocity, vUv).xy;
    vel -= vec2(R - L, T - B) * 0.5;
    gl_FragColor = vec4(vel, 0.0, 1.0);
  }
`

const CLEAR_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uFactor;
  void main() {
    gl_FragColor = vec4(texture2D(uTexture, vUv).rgb * uFactor, 1.0);
  }
`

type PingPongTarget = {
  read: THREE.WebGLRenderTarget
  write: THREE.WebGLRenderTarget
  swap: () => void
}

export class FluidSimulation {
  private renderer: THREE.WebGLRenderer
  private simRes: number
  private texelSize = new THREE.Vector2()
  private aspect = 1
  private mode: FluidMode = 'home'

  private scene: THREE.Scene
  private camera: THREE.OrthographicCamera
  private quad: THREE.Mesh

  private velocity: PingPongTarget
  private dye: PingPongTarget
  private pressure: PingPongTarget
  private divergence: THREE.WebGLRenderTarget

  private splatMat: THREE.ShaderMaterial
  private advectionMat: THREE.ShaderMaterial
  private divergenceMat: THREE.ShaderMaterial
  private pressureMat: THREE.ShaderMaterial
  private gradientMat: THREE.ShaderMaterial
  private clearMat: THREE.ShaderMaterial

  private pendingSplats: Array<{ x: number; y: number; dx: number; dy: number; dye: number }> = []
  private ambientSeedPhase = 0

  constructor(renderer: THREE.WebGLRenderer, width: number, height: number) {
    this.renderer = renderer
    this.simRes = width < 768 ? 128 : 256
    this.aspect = Math.max(width / Math.max(height, 1), 0.1)
    this.texelSize.set(1 / this.simRes, 1 / this.simRes)

    // Activate float/half-float FBO rendering on WebGL2 if available
    renderer.extensions.get('EXT_color_buffer_float')
    renderer.extensions.get('EXT_color_buffer_half_float')

    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const textureType = THREE.HalfFloatType
    this.velocity = this.createPingPong(this.simRes, textureType)
    this.dye = this.createPingPong(this.simRes, textureType)
    this.pressure = this.createPingPong(this.simRes, textureType)
    this.divergence = this.createTarget(this.simRes, textureType)

    this.splatMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: SPLAT_FRAGMENT,
      uniforms: {
        uTarget: { value: null },
        uPoint: { value: new THREE.Vector2(0.5, 0.5) },
        uValue: { value: new THREE.Vector3() },
        uRadius: { value: 0.004 },
        uAspect: { value: this.aspect },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.advectionMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: ADVECTION_FRAGMENT,
      uniforms: {
        uVelocity: { value: null },
        uSource: { value: null },
        uTexelSize: { value: this.texelSize },
        uDt: { value: 0.016 },
        uDissipation: { value: 0.98 },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.divergenceMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: DIVERGENCE_FRAGMENT,
      uniforms: {
        uVelocity: { value: null },
        uTexelSize: { value: this.texelSize },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.pressureMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: PRESSURE_FRAGMENT,
      uniforms: {
        uPressure: { value: null },
        uDivergence: { value: null },
        uTexelSize: { value: this.texelSize },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.gradientMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: GRADIENT_SUBTRACT_FRAGMENT,
      uniforms: {
        uPressure: { value: null },
        uVelocity: { value: null },
        uTexelSize: { value: this.texelSize },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.clearMat = new THREE.ShaderMaterial({
      vertexShader: BASE_VERTEX,
      fragmentShader: CLEAR_FRAGMENT,
      uniforms: {
        uTexture: { value: null },
        uFactor: { value: 0.78 },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.clearMat)
    this.quad.frustumCulled = false
    this.scene.add(this.quad)

    // Pre-seed a gentle luminous glass ribbon for the opening sanctuary frame
    this.seedInitialRibbon()
  }

  public get dyeTexture(): THREE.Texture {
    return this.dye.read.texture
  }

  public get velocityTexture(): THREE.Texture {
    return this.velocity.read.texture
  }

  public get resolution(): number {
    return this.simRes
  }

  public setMode(mode: FluidMode): void {
    this.mode = mode
  }

  public pointerMove(nx: number, ny: number, dx: number, dy: number): void {
    const speed = Math.hypot(dx, dy)
    if (speed < 0.0002) return
    const clampedDx = THREE.MathUtils.clamp(dx * 55, -2.8, 2.8)
    const clampedDy = THREE.MathUtils.clamp(dy * 55, -2.8, 2.8)
    const dyeAmount = THREE.MathUtils.clamp(speed * 18, 0.12, 0.9)
    this.pendingSplats.push({
      x: THREE.MathUtils.clamp(nx, 0.01, 0.99),
      y: THREE.MathUtils.clamp(ny, 0.01, 0.99),
      dx: clampedDx,
      dy: clampedDy,
      dye: dyeAmount,
    })
    if (this.pendingSplats.length > 8) {
      this.pendingSplats.shift()
    }
  }

  public resize(width: number, height: number): void {
    this.aspect = Math.max(width / Math.max(height, 1), 0.1)
    this.splatMat.uniforms.uAspect.value = this.aspect

    const targetRes = width < 768 ? 128 : 256
    if (targetRes !== this.simRes) {
      this.simRes = targetRes
      this.texelSize.set(1 / this.simRes, 1 / this.simRes)
      this.disposeTargets()
      this.velocity = this.createPingPong(this.simRes, THREE.HalfFloatType)
      this.dye = this.createPingPong(this.simRes, THREE.HalfFloatType)
      this.pressure = this.createPingPong(this.simRes, THREE.HalfFloatType)
      this.divergence = this.createTarget(this.simRes, THREE.HalfFloatType)
    }
  }

  public update(dt: number, elapsed: number, reducedMotion: boolean): void {
    const prevTarget = this.renderer.getRenderTarget()

    if (reducedMotion) {
      this.clearAll()
      this.renderer.setRenderTarget(prevTarget)
      return
    }

    const safeDt = Math.min(Math.max(dt, 0.004), 0.033)

    // 1. Inject queued pointer splats
    for (const splat of this.pendingSplats) {
      this.applySplat(splat.x, splat.y, splat.dx, splat.dy, splat.dye, 0.0024)
    }
    this.pendingSplats.length = 0

    // 2. Living ambient currents tailored to the active view (active even when cursor is idle)
    this.ambientSeedPhase += safeDt
    if (this.mode === 'home') {
      const t = elapsed * 0.68
      const px = 0.66 + Math.cos(t * 0.72) * 0.22
      const py = 0.47 + Math.sin(t * 1.35) * 0.13
      const vx = -0.52 - Math.sin(t * 0.72) * 0.36
      const vy = Math.cos(t * 1.35) * 0.38
      this.applySplat(px, py, vx, vy, 0.13, 0.0022)

      const px2 = 0.94 - ((elapsed * 0.1) % 0.58)
      const py2 = 0.45 + Math.sin(elapsed * 1.2 + px2 * 7.0) * 0.09
      this.applySplat(
        px2,
        py2,
        -0.46,
        Math.cos(elapsed * 1.5 + px2 * 6.0) * 0.3,
        0.095,
        0.0018,
      )
    } else if (this.mode === 'stage') {
      // Soft glowing smoke plumes rising in lower-left and drifting across upper-right
      const t = elapsed * 0.8
      const sx = 0.11 + Math.sin(t * 1.15) * 0.05
      const sy = 0.11 + Math.cos(t * 0.75) * 0.04
      this.applySplat(sx, sy, 0.2 + Math.cos(t) * 0.14, 0.48, 0.14, 0.0026)

      const sx2 = 0.86 + Math.cos(t * 0.65) * 0.06
      const sy2 = 0.78 + Math.sin(t * 0.9) * 0.05
      this.applySplat(sx2, sy2, -0.18, -0.22, 0.075, 0.003)
    } else {
      // Peripheral luminous smoke framing the monumental study planes
      const t = elapsed * 0.58
      const lx = 0.06 + Math.sin(t * 0.9) * 0.04
      const ly = 0.35 + Math.cos(t * 0.7) * 0.24
      this.applySplat(lx, ly, 0.16, 0.34 + Math.sin(t) * 0.12, 0.11, 0.0032)

      const rx = 0.94 + Math.cos(t * 0.85) * 0.04
      const ry = 0.62 + Math.sin(t * 0.65) * 0.24
      this.applySplat(rx, ry, -0.16, -0.3 + Math.cos(t) * 0.12, 0.11, 0.0032)
    }

    // 3. Divergence
    this.divergenceMat.uniforms.uVelocity.value = this.velocity.read.texture
    this.blit(this.divergenceMat, this.divergence)

    // 4. Pressure decay + 10 Jacobi iterations
    this.clearMat.uniforms.uTexture.value = this.pressure.read.texture
    this.clearMat.uniforms.uFactor.value = 0.8
    this.blit(this.clearMat, this.pressure.write)
    this.pressure.swap()

    this.pressureMat.uniforms.uDivergence.value = this.divergence.texture
    for (let i = 0; i < 10; i += 1) {
      this.pressureMat.uniforms.uPressure.value = this.pressure.read.texture
      this.blit(this.pressureMat, this.pressure.write)
      this.pressure.swap()
    }

    // 5. Gradient subtraction
    this.gradientMat.uniforms.uPressure.value = this.pressure.read.texture
    this.gradientMat.uniforms.uVelocity.value = this.velocity.read.texture
    this.blit(this.gradientMat, this.velocity.write)
    this.velocity.swap()

    // 6. Advect velocity
    this.advectionMat.uniforms.uVelocity.value = this.velocity.read.texture
    this.advectionMat.uniforms.uSource.value = this.velocity.read.texture
    this.advectionMat.uniforms.uDt.value = safeDt
    this.advectionMat.uniforms.uDissipation.value = 0.982
    this.blit(this.advectionMat, this.velocity.write)
    this.velocity.swap()

    // 7. Advect dye
    this.advectionMat.uniforms.uVelocity.value = this.velocity.read.texture
    this.advectionMat.uniforms.uSource.value = this.dye.read.texture
    this.advectionMat.uniforms.uDt.value = safeDt
    this.advectionMat.uniforms.uDissipation.value = 0.974
    this.blit(this.advectionMat, this.dye.write)
    this.dye.swap()

    this.renderer.setRenderTarget(prevTarget)
  }

  public dispose(): void {
    this.disposeTargets()
    this.quad.geometry.dispose()
    this.splatMat.dispose()
    this.advectionMat.dispose()
    this.divergenceMat.dispose()
    this.pressureMat.dispose()
    this.gradientMat.dispose()
    this.clearMat.dispose()
  }

  private seedInitialRibbon(): void {
    const prevTarget = this.renderer.getRenderTarget()
    for (let i = 0; i < 12; i += 1) {
      const t = i / 11
      const wave = Math.sin(t * Math.PI * 1.6)
      this.applySplat(
        0.46 + t * 0.5,
        0.46 + wave * 0.09,
        -0.52,
        Math.cos(t * Math.PI * 1.6) * 0.34,
        0.16,
        0.0022,
      )
    }
    this.renderer.setRenderTarget(prevTarget)
  }

  private clearAll(): void {
    this.clearMat.uniforms.uFactor.value = 0
    this.clearMat.uniforms.uTexture.value = this.dye.read.texture
    this.blit(this.clearMat, this.dye.write)
    this.dye.swap()
    this.clearMat.uniforms.uTexture.value = this.velocity.read.texture
    this.blit(this.clearMat, this.velocity.write)
    this.velocity.swap()
  }

  private applySplat(
    x: number,
    y: number,
    dx: number,
    dy: number,
    dyeValue: number,
    radius: number,
  ): void {
    this.splatMat.uniforms.uPoint.value.set(x, y)
    this.splatMat.uniforms.uRadius.value = radius

    this.splatMat.uniforms.uTarget.value = this.velocity.read.texture
    this.splatMat.uniforms.uValue.value.set(dx, dy, 0)
    this.blit(this.splatMat, this.velocity.write)
    this.velocity.swap()

    this.splatMat.uniforms.uTarget.value = this.dye.read.texture
    this.splatMat.uniforms.uValue.value.set(
      dyeValue,
      dyeValue * (0.65 + 0.35 * Math.sin(this.ambientSeedPhase * 1.7 + x * 4.0)),
      Math.hypot(dx, dy) * 0.25,
    )
    this.blit(this.splatMat, this.dye.write)
    this.dye.swap()
  }

  private blit(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget): void {
    this.quad.material = material
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.scene, this.camera)
  }

  private createTarget(size: number, type: THREE.TextureDataType): THREE.WebGLRenderTarget {
    return new THREE.WebGLRenderTarget(size, size, {
      type,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.ClampToEdgeWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
    })
  }

  private createPingPong(size: number, type: THREE.TextureDataType): PingPongTarget {
    const target: PingPongTarget = {
      read: this.createTarget(size, type),
      write: this.createTarget(size, type),
      swap: () => {
        const tmp = target.read
        target.read = target.write
        target.write = tmp
      },
    }
    return target
  }

  private disposeTargets(): void {
    this.velocity.read.dispose()
    this.velocity.write.dispose()
    this.dye.read.dispose()
    this.dye.write.dispose()
    this.pressure.read.dispose()
    this.pressure.write.dispose()
    this.divergence.dispose()
  }
}
