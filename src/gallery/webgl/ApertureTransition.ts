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
  uniform sampler2D uMonogramTex;
  uniform float uBlur;
  uniform float uChroma;
  uniform float uContrast;
  uniform float uShutter;
  uniform float uMonogram;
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

    // Ultra-minimal centered CL monogram pulse at peak shutter closure (~160ms)
    if (uMonogram > 0.005) {
      vec2 monoUv = (vUv - 0.5) * vec2(aspect * 4.8, 4.8) + 0.5;
      if (monoUv.x >= 0.0 && monoUv.x <= 1.0 && monoUv.y >= 0.0 && monoUv.y <= 1.0) {
        float monoAlpha = texture2D(uMonogramTex, monoUv).a * uMonogram;
        col = mix(col, vec3(0.949, 0.937, 0.914), clamp(monoAlpha, 0.0, 1.0));
      }
    }

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`

export type ApertureOptions = {
  destColorHex: string
  reducedMotion: boolean
  onMidpoint: () => void
  onComplete?: () => void
}

function createMonogramTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256)
    ctx.fillStyle = '#F2EFE9'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'italic 400 76px "Instrument Serif", Georgia, serif'
    ctx.fillText('CL', 128, 130)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

export class ApertureTransition {
  private scene: THREE.Scene
  private camera: THREE.OrthographicCamera
  private material: THREE.ShaderMaterial
  private mesh: THREE.Mesh
  private monogramTexture: THREE.CanvasTexture
  private active = false
  private timeline: gsap.core.Timeline | null = null

  constructor(width: number, height: number) {
    this.scene = new THREE.Scene()
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.monogramTexture = createMonogramTexture()
    this.material = new THREE.ShaderMaterial({
      vertexShader: APERTURE_VERTEX,
      fragmentShader: APERTURE_FRAGMENT,
      uniforms: {
        uDiffuse: { value: null },
        uMonogramTex: { value: this.monogramTexture },
        uBlur: { value: 0 },
        uChroma: { value: 0 },
        uContrast: { value: 1 },
        uShutter: { value: 0 },
        uMonogram: { value: 0 },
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
            u.uMonogram.value = 0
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
      monogram: 0,
    }

    const syncUniforms = () => {
      u.uBlur.value = state.blur
      u.uChroma.value = state.chroma
      u.uContrast.value = state.contrast
      u.uShutter.value = state.shutter
      u.uMonogram.value = state.monogram
    }

    // Exact 0.65s Optical Aperture Cut with ~160ms centered CL monogram pulse at closure
    gsap.ticker.lagSmoothing(0)
    this.timeline = gsap
      .timeline({
        onComplete: () => {
          this.active = false
          u.uBlur.value = 0
          u.uChroma.value = 0
          u.uContrast.value = 1
          u.uShutter.value = 0
          u.uMonogram.value = 0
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
        blur: 0.052,
        chroma: 0.015,
        contrast: 1.08,
        shutter: 1,
        duration: 0.24,
        ease: 'power3.in',
        onUpdate: syncUniforms,
      })
      .to(
        state,
        {
          monogram: 0.85,
          duration: 0.08,
          ease: 'power2.out',
          onUpdate: syncUniforms,
        },
        0.27,
      )
      .add(() => {
        options.onMidpoint()
      }, 0.36)
      .to(
        state,
        {
          monogram: 0,
          duration: 0.08,
          ease: 'power2.in',
          onUpdate: syncUniforms,
        },
        0.37,
      )
      .to(
        state,
        {
          blur: 0,
          chroma: 0,
          contrast: 1,
          shutter: 0,
          duration: 0.27,
          ease: 'power3.out',
          onUpdate: syncUniforms,
        },
        0.38,
      )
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
    this.monogramTexture.dispose()
  }
}
