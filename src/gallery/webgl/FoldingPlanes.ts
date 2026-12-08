import * as THREE from 'three'

const FOLDING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vFold;
  varying float vHover;

  uniform vec2 uPlaneSize;
  uniform float uFoldAmount;
  uniform float uVelocity;
  uniform float uHover;

  void main() {
    vUv = uv;

    // Local coordinates in CSS pixels centered at (0, 0)
    vec3 pos = vec3(position.x * uPlaneSize.x, position.y * uPlaneSize.y, 0.0);

    // Cylindrical horizon fold on the upper portion of the plane
    float t = smoothstep(0.16, 1.0, uv.y);
    float arc = t * t * uFoldAmount;

    pos.z -= arc * uPlaneSize.y * 0.65;
    pos.y -= arc * uPlaneSize.y * 0.12;

    // Subtle scroll-velocity micro-tilt + hover Z-lift
    float velTilt = clamp(uVelocity * 0.045, -26.0, 26.0);
    pos.z += (uv.y - 0.5) * velTilt;
    pos.z += uHover * 20.0;

    vFold = clamp(arc, 0.0, 1.0);
    vHover = uHover;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const FOLDING_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying float vFold;
  varying float vHover;

  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform vec2 uPlaneSize;
  uniform vec2 uTexSize;
  uniform float uRadius;
  uniform float uOpacity;
  uniform float uIsFallbackTint;

  float roundedBoxSDF(vec2 centerPos, vec2 halfSize, float radius) {
    vec2 q = abs(centerPos) - halfSize + radius;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - radius;
  }

  vec2 coverUv(vec2 uv, vec2 planeSize, vec2 texSize) {
    float planeAspect = planeSize.x / max(planeSize.y, 1.0);
    float texAspect = texSize.x / max(texSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (planeAspect > texAspect) {
      scale.y = texAspect / planeAspect;
    } else {
      scale.x = planeAspect / texAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 pixelPos = (vUv - 0.5) * uPlaneSize;
    float dist = roundedBoxSDF(pixelPos, uPlaneSize * 0.5, uRadius);
    float alphaMask = 1.0 - smoothstep(-1.2, 1.2, dist);
    if (alphaMask <= 0.002 || uOpacity <= 0.002) discard;

    vec3 color = vec3(0.08, 0.08, 0.095);

    if (uHasTexture > 0.5) {
      vec2 baseUv = coverUv(vUv, uPlaneSize, uTexSize);
      // Slight scale-in on hover for tactile depth
      baseUv = (baseUv - 0.5) / (1.0 + vHover * 0.025) + 0.5;

      // Subtle RGB chromatic split near folded edges
      float chroma = vFold * 0.0075;
      float r = texture2D(uTexture, clamp(baseUv + vec2(chroma, chroma * 0.4), 0.0, 1.0)).r;
      float g = texture2D(uTexture, clamp(baseUv, 0.0, 1.0)).g;
      float b = texture2D(uTexture, clamp(baseUv - vec2(chroma, chroma * 0.4), 0.0, 1.0)).b;
      color = vec3(r, g, b);
    }

    // Subtle atmospheric shading across the curved fold crest
    float crestLight = smoothstep(0.12, 0.42, vFold) * (1.0 - smoothstep(0.42, 0.95, vFold));
    color += vec3(0.075, 0.07, 0.062) * crestLight;
    color *= mix(1.0, 0.62, smoothstep(0.25, 1.0, vFold));
    color *= mix(0.95, 1.04, vHover);

    // Whisper-thin inner rim highlight
    float border = smoothstep(-2.4, -0.5, dist) * (1.0 - smoothstep(-0.5, 1.0, dist));
    color += vec3(0.95, 0.94, 0.91) * border * (0.06 + vHover * 0.08) * (1.0 - uIsFallbackTint);

    gl_FragColor = vec4(color, alphaMask * uOpacity);
  }
`

type PlaneEntry = {
  slug: string
  element: HTMLElement
  mesh: THREE.Mesh
  material: THREE.ShaderMaterial
  texture: THREE.Texture | null
  foldAmount: number
  hoverAmount: number
  imageSrc: string | null
}

export class FoldingPlanes {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private sharedGeometry: THREE.PlaneGeometry
  private textureLoader: THREE.TextureLoader
  private textureCache = new Map<string, THREE.Texture>()
  private planes = new Map<string, PlaneEntry>()
  private enabled = true
  private smoothVelocity = 0

  constructor(width: number, height: number) {
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(45, Math.max(width / Math.max(height, 1), 0.1), 10, 5000)
    this.sharedGeometry = new THREE.PlaneGeometry(1, 1, 32, 32)
    this.textureLoader = new THREE.TextureLoader()
    this.resize(width, height)
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled
  }

  public resize(width: number, height: number): void {
    const safeH = Math.max(height, 1)
    const safeW = Math.max(width, 1)
    this.camera.aspect = safeW / safeH
    const fovRad = (this.camera.fov * Math.PI) / 180
    this.camera.position.z = safeH / (2 * Math.tan(fovRad * 0.5))
    this.camera.updateProjectionMatrix()
  }

  public registerPlane(slug: string, element: HTMLElement, imageSrc: string | null): void {
    const existing = this.planes.get(slug)
    if (existing) {
      existing.element = element
      if (existing.imageSrc !== imageSrc) {
        existing.imageSrc = imageSrc
        this.bindTexture(existing, imageSrc)
      }
      return
    }

    const material = new THREE.ShaderMaterial({
      vertexShader: FOLDING_VERTEX,
      fragmentShader: FOLDING_FRAGMENT,
      uniforms: {
        uPlaneSize: { value: new THREE.Vector2(400, 250) },
        uTexSize: { value: new THREE.Vector2(1600, 1000) },
        uFoldAmount: { value: 0 },
        uVelocity: { value: 0 },
        uHover: { value: 0 },
        uTexture: { value: null },
        uHasTexture: { value: 0 },
        uRadius: { value: 12 },
        uOpacity: { value: 1 },
        uIsFallbackTint: { value: 0 },
      },
      transparent: true,
      depthTest: true,
      depthWrite: true,
    })

    const mesh = new THREE.Mesh(this.sharedGeometry, material)
    mesh.frustumCulled = false
    this.scene.add(mesh)

    const entry: PlaneEntry = {
      slug,
      element,
      mesh,
      material,
      texture: null,
      foldAmount: 0,
      hoverAmount: 0,
      imageSrc,
    }
    this.planes.set(slug, entry)
    this.bindTexture(entry, imageSrc)
  }

  public unregisterPlane(slug: string): void {
    const entry = this.planes.get(slug)
    if (!entry) return
    this.scene.remove(entry.mesh)
    entry.material.dispose()
    this.planes.delete(slug)
  }

  public update(
    scrollVelocity: number,
    hoveredSlug: string | null,
    reducedMotion: boolean,
    width: number,
    height: number,
  ): void {
    if (!this.enabled || this.planes.size === 0) return

    this.smoothVelocity += (scrollVelocity - this.smoothVelocity) * 0.16
    const safeVel = reducedMotion ? 0 : this.smoothVelocity

    for (const entry of this.planes.values()) {
      if (!entry.element.isConnected) {
        entry.mesh.visible = false
        continue
      }

      const rect = entry.element.getBoundingClientRect()
      if (
        rect.width < 4 ||
        rect.height < 4 ||
        rect.bottom < -height * 0.4 ||
        rect.top > height * 1.4
      ) {
        entry.mesh.visible = false
        continue
      }

      entry.mesh.visible = true

      const worldX = rect.left + rect.width * 0.5 - width * 0.5
      const worldY = height * 0.5 - (rect.top + rect.height * 0.5)
      entry.mesh.position.set(worldX, worldY, 0)

      // Normalized distance of top edge from viewport bottom (1.0 = top of screen, 0.5 = mid)
      const topFromBottomNorm = 1 - rect.top / Math.max(height, 1)
      const horizonProgress = THREE.MathUtils.smoothstep(topFromBottomNorm, 0.5, 0.94)
      const velBoost = Math.min(0.28, Math.abs(safeVel) * 0.008) * horizonProgress
      const targetFold = reducedMotion ? 0 : Math.min(1.08, horizonProgress * 0.92 + velBoost)

      entry.foldAmount += (targetFold - entry.foldAmount) * 0.16
      const targetHover = !reducedMotion && hoveredSlug === entry.slug ? 1 : 0
      entry.hoverAmount += (targetHover - entry.hoverAmount) * 0.14

      const u = entry.material.uniforms
      u.uPlaneSize.value.set(rect.width, rect.height)
      u.uFoldAmount.value = entry.foldAmount
      u.uVelocity.value = safeVel
      u.uHover.value = entry.hoverAmount
    }
  }

  public render(renderer: THREE.WebGLRenderer): void {
    if (!this.enabled || this.planes.size === 0) return
    renderer.clearDepth()
    renderer.render(this.scene, this.camera)
  }

  public dispose(): void {
    for (const entry of this.planes.values()) {
      this.scene.remove(entry.mesh)
      entry.material.dispose()
    }
    this.planes.clear()
    for (const tex of this.textureCache.values()) {
      tex.dispose()
    }
    this.textureCache.clear()
    this.sharedGeometry.dispose()
  }

  private bindTexture(entry: PlaneEntry, src: string | null): void {
    if (!src) {
      entry.material.uniforms.uHasTexture.value = 0
      return
    }

    const cached = this.textureCache.get(src)
    if (cached) {
      entry.texture = cached
      entry.material.uniforms.uTexture.value = cached
      entry.material.uniforms.uHasTexture.value = 1
      const img = cached.image as { width?: number; height?: number } | undefined
      if (img?.width && img?.height) {
        entry.material.uniforms.uTexSize.value.set(img.width, img.height)
      }
      return
    }

    this.textureLoader.load(
      src,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace
        loaded.minFilter = THREE.LinearMipmapLinearFilter
        loaded.magFilter = THREE.LinearFilter
        loaded.generateMipmaps = true
        this.textureCache.set(src, loaded)

        const current = this.planes.get(entry.slug)
        if (!current || current.imageSrc !== src) return
        current.texture = loaded
        current.material.uniforms.uTexture.value = loaded
        current.material.uniforms.uHasTexture.value = 1
        const img = loaded.image as { width?: number; height?: number } | undefined
        if (img?.width && img?.height) {
          current.material.uniforms.uTexSize.value.set(img.width, img.height)
        }
      },
      undefined,
      () => {
        // Keep subtle solid fallback if cover image fails to load
        const current = this.planes.get(entry.slug)
        if (current) {
          current.material.uniforms.uHasTexture.value = 0
        }
      },
    )
  }
}
