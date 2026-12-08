import gsap from 'gsap'
import * as THREE from 'three'

const APERTURE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const APERTURE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uDiffuse;
  uniform float uBlur;
  uniform float uChroma;
  uniform float uContrast;
  uniform float uShutter;
  uniform vec3 uDestColor;
  uniform vec2 uResolution;

  void main() {
    vec2 center = vec2(0.5);
    vec2 dir = vUv - center;
    float dist = length(dir);

    // 9-tap radial lens defocus + horizontal RGB chromatic split
    vec3 accum = vec3(0.0);
    float totalWeight = 0.0;
    vec2 chromaShift = vec2(uChroma * (0.4 + dist * 1.4), 0.0);

    for (int i = -4; i <= 4; i++) {
      float fi = float(i) / 4.0;
      float weight = 1.0 - abs(fi) * 0.55;
      vec2 radialOffset = dir * fi * uBlur;
      vec2 sampleUv = clamp(vUv + radialOffset, vec2(0.001), vec2(0.999));

      float r = texture2D(uDiffuse, clamp(sampleUv + chromaShift, vec2(0.001), vec2(0.999))).r;
      float g = texture2D(uDiffuse, sampleUv).g;
      float b = texture2D(uDiffuse, clamp(sampleUv - chromaShift, vec2(0.001), vec2(0.999))).b;

      accum += vec3(r, g, b) * weight;
      totalWeight += weight;
    }

    vec3 col = accum / max(totalWeight, 0.001);

    // Tactile micro-stutter contrast spike
    col = (col - 0.5) * uContrast + 0.5;

    // Optical aperture iris vignette closing smoothly to destination background
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float irisDist = length((vUv - 0.5) * vec2(aspect * 0.72, 1.0));
    float irisClose = smoothstep(1.25 - uShutter * 1.45, 0.85 - uShutter * 1.15, irisDist);
    float fullVeil = smoothstep(0.55, 0.98, uShutter);

    col = mix(uDestColor, col, clamp(irisClose, 0.0, 1.0));
    col = mix(col, uDestColor, fullVeil);

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`

export type ApertureOptions = {
  destColorHex: string
  reducedMotion: boolean
  onMidpoint: () => void
  onComplete?: () => void
}

export class ApertureTransition {
  private scene: THREE.Scene
  private camera: THREE.OrthographicCamera
  private material: THREE.ShaderMaterial
  private mesh: THREE.Mesh
  private active = false
  private timeline: gsap.core.Timeline | null = null

  constructor(width: number, height: number) {
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.material = new THREE.ShaderMaterial({
      vertexShader: APERTURE_VERTEX,
      fragmentShader: APERTURE_FRAGMENT,
      uniforms: {
        uDiffuse: { value: null },
        uBlur: { value: 0 },
        uChroma: { value: 0 },
        uContrast: { value: 1 },
        uShutter: { value: 0 },
        uDestColor: { value: new THREE.Color('#0A0A0C') },
        uResolution: { value: new THREE.Vector2(width, height) },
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

  public resize(width: number, height: number): void {
    this.material.uniforms.uResolution.value.set(width, height)
  }

  public trigger(options: ApertureOptions): void {
    this.timeline?.kill()
    const u = this.material.uniforms
    ;(u.uDestColor.value as THREE.Color).set(options.destColorHex)

    if (options.reducedMotion) {
      this.active = true
      const state = { shutter: 0 }
      this.timeline = gsap
        .timeline({
          onComplete: () => {
            this.active = false
            options.onComplete?.()
          },
        })
        .to(state, {
          shutter: 1,
          duration: 0.09,
          ease: 'none',
          onUpdate: () => {
            u.uBlur.value = 0
            u.uChroma.value = 0
            u.uContrast.value = 1
            u.uShutter.value = state.shutter
          },
        })
        .add(() => options.onMidpoint())
        .to(state, {
          shutter: 0,
          duration: 0.09,
          ease: 'none',
          onUpdate: () => {
            u.uShutter.value = state.shutter
          },
        })
      return
    }

    this.active = true
    const state = {
      blur: 0,
      chroma: 0,
      contrast: 1,
      shutter: 0,
    }

    const syncUniforms = () => {
      u.uBlur.value = state.blur
      u.uChroma.value = state.chroma
      u.uContrast.value = state.contrast
      u.uShutter.value = state.shutter
    }

    // Exact 0.65s Optical Aperture Cut:
    // 0.00-0.10s: crisp 2-frame tactile micro-stutter hold + contrast spike
    // 0.10-0.38s: radial lens defocus + horizontal RGB chromatic split + aperture close
    // 0.38-0.65s: clean shutter reveal into destination view
    gsap.ticker.lagSmoothing(0)
    this.timeline = gsap
      .timeline({
        onComplete: () => {
          this.active = false
          u.uBlur.value = 0
          u.uChroma.value = 0
          u.uContrast.value = 1
          u.uShutter.value = 0
          options.onComplete?.()
        },
      })
      .to(state, {
        contrast: 1.18,
        chroma: 0.003,
        duration: 0.1,
        ease: 'power2.out',
        onUpdate: syncUniforms,
      })
      .to(state, {
        blur: 0.055,
        chroma: 0.018,
        contrast: 1.08,
        shutter: 1,
        duration: 0.28,
        ease: 'power3.in',
        onUpdate: syncUniforms,
      })
      .add(() => {
        options.onMidpoint()
      })
      .to(state, {
        blur: 0,
        chroma: 0,
        contrast: 1,
        shutter: 0,
        duration: 0.27,
        ease: 'power3.out',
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
