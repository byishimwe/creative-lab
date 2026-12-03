/**
 * PaperCrumple3D — Scoped Three.js / WebGL 3D Paper Crumple & Unfold Mesh
 *
 * Active only across p = 0.495 -> 0.745:
 * - Subdivided 72x48 PlaneGeometry filling 100% of the camera frustum at z = 0
 * - Angular ridged-noise GLSL vertex shader for crisp paper creases
 * - Crumple (0.50 -> 0.65) -> Turn (0.62 -> 0.68, rotateY: 0 -> PI) -> Unfold (0.65 -> 0.74)
 * - Fragment shader computes surface normals via dFdx/dFdy for true crease lighting
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { buildInterludePaperTexture, buildOrdinaryPaperTexture } from '../paperTextureBuilder'

interface PaperCrumple3DProps {
  /** Global normalized scroll progress ref (0..1) */
  scrollProgressRef: MutableRefObject<number>
  /** Reference to the live ConventionalWebsite DOM for pixel-matched capture */
  ordinaryRootRef?: MutableRefObject<HTMLElement | null>
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uCrumple;
  uniform float uWidth;
  uniform float uHeight;
  uniform float uImpulse;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vCrease;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float ridgedCrease(vec2 p) {
    float n1 = 1.0 - abs(valueNoise(p * 2.6 + vec2(1.3, 2.7)) * 2.0 - 1.0);
    float n2 = 1.0 - abs(valueNoise(p * 5.4 + vec2(7.1, 3.9)) * 2.0 - 1.0);
    float n3 = 1.0 - abs(valueNoise(p * 10.8 + vec2(4.2, 8.6)) * 2.0 - 1.0);
    return n1 * 0.56 + n2 * 0.30 + n3 * 0.14;
  }

  void main() {
    vUv = uv;

    float f = clamp(uCrumple, 0.0, 1.0);
    float eased = f * f * (3.0 - 2.0 * f);

    vec2 centered = (uv - 0.5) * 2.0;
    float radial = length(centered);

    // Angular ridged crease displacement
    float ridge = ridgedCrease(uv * vec2(uWidth / max(uHeight, 0.001), 1.0));
    float valley = (ridge - 0.52) * 2.0;
    vCrease = clamp(ridge, 0.0, 1.0);

    // Pull corners and edges radially inward (1.0 -> 0.17)
    float shrink = mix(1.0, 0.17, eased);
    float edgeCurl = smoothstep(0.35, 1.35, radial) * eased;

    vec3 pos = position;
    pos.xy *= shrink;
    pos.xy += centered * valley * 0.16 * eased;

    // Deep z-buckling into an asymmetric hand-crumpled paper ball
    float zBuckle = valley * (0.42 + edgeCurl * 0.55) * eased;
    float dome = (1.0 - clamp(radial * 0.72, 0.0, 1.0)) * 0.24 * eased;
    pos.z += zBuckle + dome + uImpulse * 0.03 * valley * eased;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uFrontTex;
  uniform sampler2D uBackTex;
  uniform float uCrumple;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vCrease;

  void main() {
    vec2 sampleUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 texColor = gl_FrontFacing
      ? texture2D(uFrontTex, sampleUv)
      : texture2D(uBackTex, sampleUv);

    // Compute perturbed surface normal from displaced neighbor positions
    vec3 dx = dFdx(vWorldPos);
    vec3 dy = dFdy(vWorldPos);
    vec3 normal = normalize(cross(dx, dy));
    if (!gl_FrontFacing) normal = -normal;

    vec3 keyDir = normalize(vec3(0.45, 0.65, 0.75));
    vec3 rimDir = normalize(vec3(-0.6, -0.25, 0.5));

    float keyLight = max(dot(normal, keyDir), 0.0);
    float rimLight = max(dot(normal, rimDir), 0.0);

    // Blend from flat unlit (fold = 0) to full 3D crease shading (fold > 0)
    float shadeMix = smoothstep(0.0, 0.25, uCrumple);
    float occlusion = mix(1.0, 0.52 + 0.48 * vCrease, shadeMix);
    float lighting = mix(1.0, (0.42 + keyLight * 0.68 + rimLight * 0.22) * occlusion, shadeMix);

    vec3 finalColor = texColor.rgb * lighting;
    // Subtle warm ridge highlight on sharp folds
    finalColor += vec3(0.95, 0.88, 0.76) * pow(vCrease, 3.0) * 0.09 * shadeMix;

    gl_FragColor = vec4(finalColor, 1.0);
    #include <colorspace_fragment>
  }
`

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

export function PaperCrumple3D({ scrollProgressRef }: PaperCrumple3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let disposed = false
    let rafId = 0

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const fov = 45
    const cameraDist = 4.2
    const camera = new THREE.PerspectiveCamera(
      fov,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      50
    )
    camera.position.set(0, 0, cameraDist)

    const getFrustumSize = () => {
      const h = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * cameraDist
      const w = h * (window.innerWidth / Math.max(1, window.innerHeight))
      return { w, h }
    }

    const { w: initW, h: initH } = getFrustumSize()
    let geometry = new THREE.PlaneGeometry(initW, initH, 72, 48)

    const fallbackTex = new THREE.DataTexture(new Uint8Array([245, 241, 234, 255]), 1, 1)
    fallbackTex.needsUpdate = true

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: THREE.DoubleSide,
      uniforms: {
        uFrontTex: { value: fallbackTex },
        uBackTex: { value: fallbackTex },
        uCrumple: { value: 0 },
        uWidth: { value: initW },
        uHeight: { value: initH },
        uImpulse: { value: 0 },
      },
    })

    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    let frontTex: THREE.CanvasTexture | null = null
    let backTex: THREE.CanvasTexture | null = null

    const ordinaryRoot = document.querySelector<HTMLElement>('[data-conventional-website]')
    const interludeRoot = document.querySelector<HTMLElement>('[data-interlude-screen]')
    Promise.all([
      buildOrdinaryPaperTexture(ordinaryRoot),
      buildInterludePaperTexture(interludeRoot),
    ]).then(
      ([fTex, bTex]) => {
        if (disposed) {
          fTex.dispose()
          bTex.dispose()
          return
        }
        frontTex = fTex
        backTex = bTex
        material.uniforms.uFrontTex.value = fTex
        material.uniforms.uBackTex.value = bTex
      }
    )

    const onResize = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(vw, vh)
      camera.aspect = vw / Math.max(1, vh)
      camera.updateProjectionMatrix()

      const { w, h } = getFrustumSize()
      geometry.dispose()
      geometry = new THREE.PlaneGeometry(w, h, 72, 48)
      mesh.geometry = geometry
      material.uniforms.uWidth.value = w
      material.uniforms.uHeight.value = h
    }

    window.addEventListener('resize', onResize)

    let smoothedCrumple = 0
    let smoothedRotY = 0
    let smoothedRotX = 0
    let smoothedRotZ = 0

    const render = () => {
      const p = scrollProgressRef.current

      // 0.50 -> 0.65: crumple 0 -> 1; 0.65 -> 0.74: crumple 1 -> 0
      const targetCrumple =
        p <= 0.65 ? clamp01((p - 0.5) / 0.15) : 1 - clamp01((p - 0.65) / 0.09)

      // 0.62 -> 0.68: rotateY 0 -> PI + subtle tumble
      const turnT = clamp01((p - 0.62) / 0.06)
      const turnEased = turnT * turnT * (3 - 2 * turnT)
      const targetRotY = turnEased * Math.PI
      const tumble = Math.sin(turnEased * Math.PI)
      const targetRotX = tumble * 0.28
      const targetRotZ = tumble * -0.22

      smoothedCrumple += (targetCrumple - smoothedCrumple) * 0.16
      smoothedRotY += (targetRotY - smoothedRotY) * 0.16
      smoothedRotX += (targetRotX - smoothedRotX) * 0.16
      smoothedRotZ += (targetRotZ - smoothedRotZ) * 0.16

      material.uniforms.uCrumple.value = smoothedCrumple
      mesh.rotation.set(smoothedRotX, smoothedRotY, smoothedRotZ)

      renderer.render(scene, camera)
      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)

    return () => {
      disposed = true
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      geometry.dispose()
      material.dispose()
      fallbackTex.dispose()
      frontTex?.dispose()
      backTex?.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [scrollProgressRef])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-25 pointer-events-none"
    />
  )
}
