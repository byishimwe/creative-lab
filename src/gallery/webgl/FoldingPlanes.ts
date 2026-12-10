import * as THREE from 'three'

const FOLDING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vFold;
  varying float vHover;

  uniform vec2 uPlaneSize;
  uniform float uFoldAmount;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  uniform float uPhase;
  uniform vec2 uTilt;

  void main() {
    vUv = uv;

    // Local coordinates in CSS pixels centered at (0, 0)
    vec3 pos = vec3(position.x * uPlaneSize.x, position.y * uPlaneSize.y, 0.0);

    // Uniform horizontal-axis (X-axis) cylindrical fold across full width uv.x
    float foldPivot = 0.28;
    float foldMask = clamp((uv.y - foldPivot) / (1.0 - foldPivot), 0.0, 1.0);
    float smoothMask = foldMask * foldMask * (3.0 - 2.0 * foldMask);
    float theta = uFoldAmount * smoothMask * 0.88;
    float radius = uPlaneSize.y * 0.78;

    // Recede backward along -Z and foreshorten Y uniformly across uv.x
    pos.z -= (1.0 - cos(theta)) * radius;
    pos.y -= (theta - sin(theta)) * radius * 0.45;

    // Subtle living ambient breath + mouse-reactive 3D perspective tilt
    float ambX = sin(uTime * 0.55 + uPhase) * 0.015 * (1.0 - uHover * 0.6);
    float ambY = cos(uTime * 0.42 + uPhase) * 0.018 * (1.0 - uHover * 0.6);
    pos.z += (uv.x - 0.5) * uPlaneSize.x * sin(uTilt.y + ambY);
    pos.z -= (uv.y - 0.5) * uPlaneSize.y * sin(uTilt.x + ambX);
    pos.z += sin(uTime * 0.68 + uPhase) * 7.0 * (1.0 - uFoldAmount * 0.5);

    // Subtle scroll-velocity micro-tilt + hover Z-lift
    float velTilt = clamp(uVelocity * 0.035, -20.0, 20.0);
    pos.z += (uv.y - 0.5) * velTilt;
    pos.z += uHover * 18.0;

    vFold = clamp(uFoldAmount * smoothMask, 0.0, 1.0);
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
  uniform float uTime;
  uniform float uPhase;
  uniform vec2 uLocalPointer;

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

      // Subtle living idle UV drift + pointer-linked UV parallax
      vec2 idleDrift = vec2(sin(uTime * 0.36 + uPhase), cos(uTime * 0.29 + uPhase)) * 0.0075 * (1.0 - vHover * 0.65);
      vec2 parallaxOffset = -uLocalPointer * 0.018 * (0.35 + 0.65 * vHover) + idleDrift;
      baseUv = (baseUv - 0.5) * 0.96 + 0.5 + parallaxOffset;

      // Subtle RGB chromatic edge aberration strictly proportional to foldAmount
      float chroma = vFold * 0.0055;
      float r = texture2D(uTexture, clamp(baseUv + vec2(chroma, 0.0), 0.001, 0.999)).r;
      float g = texture2D(uTexture, clamp(baseUv, 0.001, 0.999)).g;
      float b = texture2D(uTexture, clamp(baseUv - vec2(chroma, 0.0), 0.001, 0.999)).b;
      color = vec3(r, g, b);

      // Slow travelling diagonal light sheen when idle + localized cursor sheen on hover
      float sweep = exp(-abs((vUv.x * 0.65 + vUv.y * 0.45) - fract(uTime * 0.09 + uPhase * 0.15)) * 9.0) * 0.048;
      float cursorDist = length((vUv - 0.5) - uLocalPointer);
      float sheen = exp(-cursorDist * 3.8) * 0.13 * vHover + sweep;
      color += vec3(0.95, 0.94, 0.91) * sheen;
    }

    // Subtle atmospheric shading along the cylindrical fold crest
    float crestLight = smoothstep(0.10, 0.42, vFold) * (1.0 - smoothstep(0.42, 0.95, vFold));
    color += vec3(0.055, 0.052, 0.048) * crestLight;
    color *= mix(1.0, 0.65, smoothstep(0.30, 1.0, vFold));

    // Whisper-thin inner rim highlight
    float border = smoothstep(-2.4, -0.5, dist) * (1.0 - smoothstep(-0.5, 1.0, dist));
    color += vec3(0.95, 0.94, 0.91) * border * (0.06 + vHover * 0.08);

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
  tiltX: number
  tiltY: number
  localPointerX: number
  localPointerY: number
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
        uPlaneSize: { value: new THREE.Vector2(800, 500) },
        uTexSize: { value: new THREE.Vector2(1600, 1000) },
        uFoldAmount: { value: 0 },
        uVelocity: { value: 0 },
        uHover: { value: 0 },
        uTime: { value: 0 },
        uPhase: { value: this.planes.size * 1.37 },
        uTilt: { value: new THREE.Vector2(0, 0) },
        uLocalPointer: { value: new THREE.Vector2(0, 0) },
        uTexture: { value: null },
        uHasTexture: { value: 0 },
        uRadius: { value: 14 },
        uOpacity: { value: 1 },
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
      tiltX: 0,
      tiltY: 0,
      localPointerX: 0,
      localPointerY: 0,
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
    pointerClientX: number,
    pointerClientY: number,
    elapsed: number,
    reducedMotion: boolean,
    width: number,
    height: number,
  ): void {
    if (!this.enabled || this.planes.size === 0) return

    this.smoothVelocity += (scrollVelocity - this.smoothVelocity) * 0.16
    const safeVel = reducedMotion ? 0 : this.smoothVelocity
    const maxTiltRad = (3.5 * Math.PI) / 180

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

      // Begin folding smoothly below the 96px top header safe zone
      const headerSafeY = 96
      const foldStart = headerSafeY + height * 0.24
      const foldEnd = headerSafeY - height * 0.22
      const horizonProgress = THREE.MathUtils.smoothstep(
        foldStart - rect.top,
        0,
        foldStart - foldEnd,
      )
      const velBoost = Math.min(0.24, Math.abs(safeVel) * 0.006) * horizonProgress
      const targetFold = reducedMotion ? 0 : Math.min(1.05, horizonProgress * 0.92 + velBoost)

      entry.foldAmount += (targetFold - entry.foldAmount) * 0.14

      // Fade cleanly near top edge so scrolled artwork never collides behind fixed header
      const topFade = THREE.MathUtils.smoothstep(rect.bottom, headerSafeY + 20, headerSafeY + 180)

      // Compute pointer position relative to this plane [-0.5..0.5]
      const isHovered = hoveredSlug === entry.slug
      const relX = THREE.MathUtils.clamp((pointerClientX - rect.left) / rect.width - 0.5, -0.5, 0.5)
      const relY = THREE.MathUtils.clamp(0.5 - (pointerClientY - rect.top) / rect.height, -0.5, 0.5)

      const targetHover = !reducedMotion && isHovered ? 1 : 0
      const targetTiltX = !reducedMotion && isHovered ? relY * 2.0 * maxTiltRad : 0
      const targetTiltY = !reducedMotion && isHovered ? relX * 2.0 * maxTiltRad : 0
      const targetLocalX = !reducedMotion && isHovered ? relX : 0
      const targetLocalY = !reducedMotion && isHovered ? relY : 0

      entry.hoverAmount += (targetHover - entry.hoverAmount) * 0.12
      entry.tiltX += (targetTiltX - entry.tiltX) * 0.1
      entry.tiltY += (targetTiltY - entry.tiltY) * 0.1
      entry.localPointerX += (targetLocalX - entry.localPointerX) * 0.12
      entry.localPointerY += (targetLocalY - entry.localPointerY) * 0.12

      const u = entry.material.uniforms
      u.uPlaneSize.value.set(rect.width, rect.height)
      u.uFoldAmount.value = entry.foldAmount
      u.uVelocity.value = safeVel
      u.uHover.value = entry.hoverAmount
      u.uTime.value = reducedMotion ? 0 : elapsed
      u.uTilt.value.set(entry.tiltX, entry.tiltY)
      u.uLocalPointer.value.set(entry.localPointerX, entry.localPointerY)
      u.uOpacity.value = topFade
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
        const current = this.planes.get(entry.slug)
        if (current) {
          current.material.uniforms.uHasTexture.value = 0
        }
      },
    )
  }
}
