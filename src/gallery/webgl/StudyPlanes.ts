import * as THREE from 'three'

const STUDY_PLANE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vFold;

  uniform vec2 uPlaneSize;
  uniform float uFoldAmount;
  uniform float uHover;
  uniform vec2 uTilt;

  void main() {
    vUv = uv;
    vec3 pos = vec3(position.x * uPlaneSize.x, position.y * uPlaneSize.y, 0.0);

    // Gentle uniform X-axis horizon curve near upper edge
    float foldPivot = 0.34;
    float foldMask = clamp((uv.y - foldPivot) / (1.0 - foldPivot), 0.0, 1.0);
    float smoothMask = foldMask * foldMask * (3.0 - 2.0 * foldMask);
    float theta = uFoldAmount * smoothMask * 0.58;
    float radius = uPlaneSize.y * 0.88;

    pos.z -= (1.0 - cos(theta)) * radius;
    pos.y -= (theta - sin(theta)) * radius * 0.38;

    // Subtle spring-damped mouse-reactive 3D tilt (±2.2 deg) + gentle Z settle on hover
    pos.z += (uv.x - 0.5) * uPlaneSize.x * sin(uTilt.y);
    pos.z -= (uv.y - 0.5) * uPlaneSize.y * sin(uTilt.x);
    pos.z += uHover * 14.0;

    vFold = clamp(uFoldAmount * smoothMask, 0.0, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const STUDY_PLANE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying float vFold;

  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform vec2 uPlaneSize;
  uniform vec2 uTexSize;
  uniform float uRadius;
  uniform float uOpacity;
  uniform float uHover;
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
    float alphaMask = 1.0 - smoothstep(-1.0, 1.0, dist);
    if (alphaMask <= 0.002 || uOpacity <= 0.002) discard;

    vec3 color = vec3(0.84, 0.82, 0.78);
    if (uHasTexture > 0.5) {
      vec2 baseUv = coverUv(vUv, uPlaneSize, uTexSize);
      vec2 parallaxOffset = -uLocalPointer * 0.015 * uHover;
      baseUv = (baseUv - 0.5) * 0.97 + 0.5 + parallaxOffset;
      color = texture2D(uTexture, clamp(baseUv, 0.001, 0.999)).rgb;
    }

    // Subtle darkening on upper curved fold
    color *= mix(1.0, 0.88, smoothstep(0.35, 1.0, vFold));

    // Crisp 1px mineral border rgba(24, 24, 26, 0.10)
    float border = smoothstep(-2.0, -0.5, dist) * (1.0 - smoothstep(-0.5, 0.8, dist));
    color = mix(color, vec3(0.094, 0.094, 0.102), border * 0.14);

    gl_FragColor = vec4(color, alphaMask * uOpacity);
  }
`

const REFLECTION_VERTEX = /* glsl */ `
  varying vec2 vUv;
  uniform vec2 uPlaneSize;
  void main() {
    vUv = uv;
    vec3 pos = vec3(position.x * uPlaneSize.x, position.y * uPlaneSize.y, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const REFLECTION_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform vec2 uPlaneSize;
  uniform vec2 uTexSize;
  uniform float uOpacity;
  uniform float uTime;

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
    if (uHasTexture < 0.5 || uOpacity <= 0.002) discard;

    // Flip vertically below bottom edge and ripple softly in water
    float distDown = 1.0 - vUv.y;
    float ripple = sin(distDown * 42.0 - uTime * 1.9 + vUv.x * 16.0) * 0.008 * (0.3 + distDown);
    float ripple2 = cos(distDown * 68.0 + uTime * 1.3 - vUv.x * 22.0) * 0.005 * distDown;

    vec2 sampleUv = vec2(vUv.x + ripple + ripple2, 0.04 + (1.0 - distDown) * 0.28);
    vec2 baseUv = coverUv(sampleUv, vec2(uPlaneSize.x, uPlaneSize.y * 3.2), uTexSize);
    vec3 col = texture2D(uTexture, clamp(baseUv, 0.002, 0.998)).rgb;

    float fade = pow(1.0 - distDown, 2.2) * 0.28;
    float sideFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    gl_FragColor = vec4(col, fade * sideFade * uOpacity);
  }
`

type PlaneEntry = {
  slug: string
  element: HTMLElement
  mesh: THREE.Mesh
  material: THREE.ShaderMaterial
  reflectMesh: THREE.Mesh
  reflectMaterial: THREE.ShaderMaterial
  foldAmount: number
  hoverAmount: number
  tiltX: number
  tiltY: number
  localPointerX: number
  localPointerY: number
  imageSrc: string | null
}

export class StudyPlanes {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private sharedGeometry: THREE.PlaneGeometry
  private textureLoader: THREE.TextureLoader
  private textureCache = new Map<string, THREE.Texture>()
  private planes = new Map<string, PlaneEntry>()
  private enabled = true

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
      vertexShader: STUDY_PLANE_VERTEX,
      fragmentShader: STUDY_PLANE_FRAGMENT,
      uniforms: {
        uPlaneSize: { value: new THREE.Vector2(800, 500) },
        uTexSize: { value: new THREE.Vector2(1600, 1000) },
        uFoldAmount: { value: 0 },
        uHover: { value: 0 },
        uTilt: { value: new THREE.Vector2(0, 0) },
        uLocalPointer: { value: new THREE.Vector2(0, 0) },
        uTexture: { value: null },
        uHasTexture: { value: 0 },
        uRadius: { value: 2 },
        uOpacity: { value: 1 },
      },
      transparent: true,
      depthTest: true,
      depthWrite: true,
    })

    const reflectMaterial = new THREE.ShaderMaterial({
      vertexShader: REFLECTION_VERTEX,
      fragmentShader: REFLECTION_FRAGMENT,
      uniforms: {
        uPlaneSize: { value: new THREE.Vector2(800, 140) },
        uTexSize: { value: new THREE.Vector2(1600, 1000) },
        uTexture: { value: null },
        uHasTexture: { value: 0 },
        uOpacity: { value: 1 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })

    const mesh = new THREE.Mesh(this.sharedGeometry, material)
    mesh.frustumCulled = false
    const reflectMesh = new THREE.Mesh(this.sharedGeometry, reflectMaterial)
    reflectMesh.frustumCulled = false

    this.scene.add(reflectMesh)
    this.scene.add(mesh)

    const entry: PlaneEntry = {
      slug,
      element,
      mesh,
      material,
      reflectMesh,
      reflectMaterial,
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
    this.scene.remove(entry.reflectMesh)
    entry.material.dispose()
    entry.reflectMaterial.dispose()
    this.planes.delete(slug)
  }

  public update(
    hoveredSlug: string | null,
    pointerClientX: number,
    pointerClientY: number,
    elapsed: number,
    reducedMotion: boolean,
    width: number,
    height: number,
  ): void {
    if (!this.enabled || this.planes.size === 0) return

    const maxTiltRad = (2.2 * Math.PI) / 180

    for (const entry of this.planes.values()) {
      if (!entry.element.isConnected) {
        entry.mesh.visible = false
        entry.reflectMesh.visible = false
        continue
      }

      const rect = entry.element.getBoundingClientRect()
      if (
        rect.width < 4 ||
        rect.height < 4 ||
        rect.bottom < -height * 0.4 ||
        rect.top > height * 1.35
      ) {
        entry.mesh.visible = false
        entry.reflectMesh.visible = false
        continue
      }

      entry.mesh.visible = true
      entry.reflectMesh.visible = true

      const worldX = rect.left + rect.width * 0.5 - width * 0.5
      const worldY = height * 0.5 - (rect.top + rect.height * 0.5)
      entry.mesh.position.set(worldX, worldY, 0)

      const reflectHeight = Math.round(rect.height * 0.28)
      const reflectWorldY = height * 0.5 - (rect.bottom + reflectHeight * 0.5 + 4)
      entry.reflectMesh.position.set(worldX, reflectWorldY, -8)

      // Smooth horizon settle near upper viewport
      const headerSafeY = 92
      const foldStart = headerSafeY + height * 0.16
      const foldEnd = headerSafeY - height * 0.25
      const targetFold = reducedMotion
        ? 0
        : THREE.MathUtils.smoothstep(foldStart - rect.top, 0, foldStart - foldEnd) * 0.82

      entry.foldAmount += (targetFold - entry.foldAmount) * 0.14

      // Fade smoothly as plate approaches top edge or enters from bottom
      const topFade = THREE.MathUtils.smoothstep(rect.bottom, headerSafeY + 12, headerSafeY + 150)
      const bottomEnterFade = THREE.MathUtils.smoothstep(height - rect.top, -40, 120)
      const opacity = topFade * bottomEnterFade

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
      u.uHover.value = entry.hoverAmount
      u.uTilt.value.set(entry.tiltX, entry.tiltY)
      u.uLocalPointer.value.set(entry.localPointerX, entry.localPointerY)
      u.uOpacity.value = opacity

      const ru = entry.reflectMaterial.uniforms
      ru.uPlaneSize.value.set(rect.width, reflectHeight)
      ru.uOpacity.value = opacity * (1 - entry.foldAmount * 0.7)
      ru.uTime.value = reducedMotion ? 0 : elapsed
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
      this.scene.remove(entry.reflectMesh)
      entry.material.dispose()
      entry.reflectMaterial.dispose()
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
      entry.reflectMaterial.uniforms.uHasTexture.value = 0
      return
    }

    const cached = this.textureCache.get(src)
    if (cached) {
      entry.material.uniforms.uTexture.value = cached
      entry.material.uniforms.uHasTexture.value = 1
      entry.reflectMaterial.uniforms.uTexture.value = cached
      entry.reflectMaterial.uniforms.uHasTexture.value = 1
      const img = cached.image as { width?: number; height?: number } | undefined
      if (img?.width && img?.height) {
        entry.material.uniforms.uTexSize.value.set(img.width, img.height)
        entry.reflectMaterial.uniforms.uTexSize.value.set(img.width, img.height)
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
        current.material.uniforms.uTexture.value = loaded
        current.material.uniforms.uHasTexture.value = 1
        current.reflectMaterial.uniforms.uTexture.value = loaded
        current.reflectMaterial.uniforms.uHasTexture.value = 1
        const img = loaded.image as { width?: number; height?: number } | undefined
        if (img?.width && img?.height) {
          current.material.uniforms.uTexSize.value.set(img.width, img.height)
          current.reflectMaterial.uniforms.uTexSize.value.set(img.width, img.height)
        }
      },
      undefined,
      () => {
        const current = this.planes.get(entry.slug)
        if (current) {
          current.material.uniforms.uHasTexture.value = 0
          current.reflectMaterial.uniforms.uHasTexture.value = 0
        }
      },
    )
  }
}
