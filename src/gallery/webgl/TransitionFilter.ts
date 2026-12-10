import gsap from 'gsap'
import * as THREE from 'three'

const MIST_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const MIST_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uDiffuse;
  uniform float uBlur;
  uniform float uMist;
  uniform vec3 uDestColor;

  void main() {
    vec2 dir = vUv - vec2(0.5);

    // Calm radial soft lens-blur cross-dissolve
    vec3 accum = vec3(0.0);
    float total = 0.0;
    for (int i = -3; i <= 3; i++) {
      float fi = float(i) / 3.0;
      float weight = 1.0 - abs(fi) * 0.45;
      vec2 sampleUv = clamp(vUv + dir * fi * uBlur, vec2(0.001), vec2(0.999));
      accum += texture2D(uDiffuse, sampleUv).rgb * weight;
      total += weight;
    }

    vec3 col = accum / max(total, 0.001);
    col = mix(col, uDestColor, clamp(uMist, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`

export type TransitionOptions = {
  destColorHex: string
  reducedMotion: boolean
  onMidpoint: () => void
  onComplete?: () => void
}

export class TransitionFilter {
  private scene: THREE.Scene
  private camera: THREE.OrthographicCamera
  private material: THREE.ShaderMaterial
  private mesh: THREE.Mesh
  private active = false
  private timeline: gsap.core.Timeline | null = null

  constructor() {
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.material = new THREE.ShaderMaterial({
      vertexShader: MIST_VERTEX,
      fragmentShader: MIST_FRAGMENT,
      uniforms: {
        uDiffuse: { value: null },
        uBlur: { value: 0 },
        uMist: { value: 0 },
        uDestColor: { value: new THREE.Color('#EDE9E2') },
      },
      depthTest: false,
      depthWrite: false,
    })

    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material)
    this.mesh.frustumCulled = false
    this.scene.add(this.mesh)
  }

  public get isActive(): boolean {
    return this.active
  }

  public trigger(options: TransitionOptions): void {
    this.timeline?.kill()
    const u = this.material.uniforms
    ;(u.uDestColor.value as THREE.Color).set(options.destColorHex)

    if (options.reducedMotion) {
      this.active = true
      const state = { mist: 0 }
      this.timeline = gsap
        .timeline({
          onComplete: () => {
            this.active = false
            options.onComplete?.()
          },
        })
        .to(state, {
          mist: 1,
          duration: 0.09,
          ease: 'none',
          onUpdate: () => {
            u.uBlur.value = 0
            u.uMist.value = state.mist
          },
        })
        .add(() => options.onMidpoint())
        .to(state, {
          mist: 0,
          duration: 0.09,
          ease: 'none',
          onUpdate: () => {
            u.uMist.value = state.mist
          },
        })
      return
    }

    this.active = true
    const state = { blur: 0, mist: 0 }
    const syncUniforms = () => {
      u.uBlur.value = state.blur
      u.uMist.value = state.mist
    }

    gsap.ticker.lagSmoothing(0)
    // Calm ~550ms optical mist & soft lens-blur cross-dissolve
    this.timeline = gsap
      .timeline({
        onComplete: () => {
          this.active = false
          u.uBlur.value = 0
          u.uMist.value = 0
          options.onComplete?.()
        },
      })
      .to(state, {
        blur: 0.032,
        mist: 1,
        duration: 0.27,
        ease: 'power2.inOut',
        onUpdate: syncUniforms,
      })
      .add(() => {
        options.onMidpoint()
      })
      .to(state, {
        blur: 0,
        mist: 0,
        duration: 0.28,
        ease: 'power2.out',
        onUpdate: syncUniforms,
      })
  }

  public render(renderer: THREE.WebGLRenderer, sourceTexture: THREE.Texture): void {
    this.material.uniforms.uDiffuse.value = sourceTexture
    renderer.setRenderTarget(null)
    renderer.render(this.scene, this.camera)
  }

  public dispose(): void {
    this.timeline?.kill()
    this.mesh.geometry.dispose()
    this.material.dispose()
  }
}
