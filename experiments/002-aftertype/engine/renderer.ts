import {
  BufferAttribute,
  BufferGeometry,
  Color,
  GLSL3,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Sphere,
  Vector3,
  WebGLRenderer,
} from 'three'
import { PALETTE } from './constants.ts'
import { ParticleSystem } from './particles.ts'

export class AftertypeRenderer {
  public renderer: WebGLRenderer
  public scene: Scene
  public camera: OrthographicCamera
  public points: Points
  public geometry: BufferGeometry
  public material: ShaderMaterial

  private positionAttr: BufferAttribute
  private alphaAttr: BufferAttribute
  private sizeAttr: BufferAttribute
  private velocityAttr: BufferAttribute

  constructor(canvas: HTMLCanvasElement, width: number, height: number, particles: ParticleSystem) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // Necessary for PNG export
    })
    this.renderer.setClearColor(new Color(PALETTE.background), 1.0)
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2.0)
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(width, height)

    this.scene = new Scene()
    this.camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 100)
    this.camera.position.z = 10

    this.geometry = new BufferGeometry()

    this.positionAttr = new BufferAttribute(particles.positions, 3)
    this.positionAttr.setUsage(35048) // gl.DYNAMIC_DRAW
    this.geometry.setAttribute('position', this.positionAttr)

    this.alphaAttr = new BufferAttribute(particles.alphas, 1)
    this.alphaAttr.setUsage(35048)
    this.geometry.setAttribute('aAlpha', this.alphaAttr)

    this.sizeAttr = new BufferAttribute(particles.sizes, 1)
    this.sizeAttr.setUsage(35048)
    this.geometry.setAttribute('aSize', this.sizeAttr)

    this.velocityAttr = new BufferAttribute(particles.velocities, 3)
    this.velocityAttr.setUsage(35048)
    this.geometry.setAttribute('aVelocity', this.velocityAttr)

    this.material = new ShaderMaterial({
      glslVersion: GLSL3,
      uniforms: {
        uColorBase: { value: new Color(PALETTE.primary) },
        uColorAccent: { value: new Color(PALETTE.accent) },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        in float aAlpha;
        in float aSize;
        in vec3 aVelocity;
        out float vAlpha;
        out float vEnergy;
        uniform float uPixelRatio;

        void main() {
          vAlpha = aAlpha;
          float speed = length(aVelocity.xy);
          vEnergy = clamp(speed / 450.0, 0.0, 1.0);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio * (1.0 + vEnergy * 0.45);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform vec3 uColorBase;
        uniform vec3 uColorAccent;
        in float vAlpha;
        in float vEnergy;
        out vec4 fragColor;

        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord);
          if (dist > 0.5 || vAlpha <= 0.005) discard;

          // Mathematically well-defined antialiased circular edge (no reversed smoothstep)
          float edge = 1.0 - smoothstep(0.28, 0.5, dist);
          vec3 col = mix(uColorBase, uColorAccent, vEnergy * 0.5);
          fragColor = vec4(col, vAlpha * edge);
        }
      `,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })

    this.points = new Points(this.geometry, this.material)
    // CRITICAL: Disable frustum culling. This dynamic 2D typography point simulation covers
    // the full viewport. When sleeping particles initialize off-screen or off-frustum (z = -9999),
    // Three.js computes and caches an initial bounding sphere at z = -9999 and subsequently culls all points permanently.
    // Disabling frustum culling and assigning an infinite bounding volume guarantees points are always rendered.
    this.points.frustumCulled = false
    this.geometry.boundingSphere = new Sphere(new Vector3(0, 0, 0), Infinity)
    this.scene.add(this.points)
  }

  public resize(width: number, height: number): void {
    this.camera.left = -width / 2
    this.camera.right = width / 2
    this.camera.top = height / 2
    this.camera.bottom = -height / 2
    this.camera.updateProjectionMatrix()

    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2.0)
    this.renderer.setPixelRatio(dpr)
    this.renderer.setSize(width, height)
    this.material.uniforms.uPixelRatio.value = dpr
  }

  public render(): void {
    this.positionAttr.needsUpdate = true
    this.alphaAttr.needsUpdate = true
    this.sizeAttr.needsUpdate = true
    this.velocityAttr.needsUpdate = true

    this.renderer.render(this.scene, this.camera)
  }

  public dispose(): void {
    this.geometry.dispose()
    this.material.dispose()
    this.renderer.dispose()
  }
}
