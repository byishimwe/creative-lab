/**
 * LiquidFloodTransition — WebGL/GLSL 2D Glossy Dark Umber Liquid Pour (p = 0.50 -> 0.685)
 *
 * - Phase 1 (0.50 -> 0.60): Full-viewport transparent WebGL shader pours viscous dark umber (#14100D)
 *   over live ConventionalWebsite with broad asymmetric lobes, downward drop shadow (#0E0A07),
 *   wet glossy bevel, and slope-modulated #E7B775 specular rim.
 * - Phase 2 (0.60 -> 0.655): At 100% #14100D coverage, "But what if...?" rises cleanly inside a
 *   tight overflow-hidden mask (crisp Instrument Serif italic #E7B775, zero glow).
 * - Phase 3 (0.655 -> 0.685): "But what if...?" tucks cleanly upward into its mask while the
 *   solid #14100D overlay hands off seamlessly to AtmosphereStage and MonologueTwo (p = 0.67 -> 0.89).
 */

import { useEffect, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'

interface LiquidFloodTransitionProps {
  scrollProgressRef: MutableRefObject<number>
  reducedMotion: boolean
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

const VERTEX_SHADER = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uPour;
  uniform float uPhase;
  uniform float uVel;
  uniform vec2 uResolution;

  // Polynomial smooth-min so staggered liquid tongues fuse organically
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float waveY(float x) {
    // Organic sway modulation
    float env = sin(uPour * 3.14159265);
    float sway = (sin(x * 4.8 + uPhase * 0.5) * 0.025 + cos(x * 8.2 - uPhase * 0.38) * 0.012) * env * (0.4 + 0.4 * uVel);

    // Stream 1: primary leading tongue (x ≈ 0.62), spills first at uPour = 0.0
    float p1 = smoothstep(0.0, 0.72, uPour);
    float y1 = mix(1.16, -0.24, p1) + pow((x - 0.62) / 0.30, 2.0) * (1.0 - p1 * 0.75) * 0.45;

    // Stream 2: secondary left tongue (x ≈ 0.24), spills around uPour = 0.14
    float p2 = smoothstep(0.14, 0.85, uPour);
    float y2 = mix(1.16, -0.24, p2) + pow((x - 0.24) / 0.28, 2.0) * (1.0 - p2 * 0.75) * 0.45;

    // Stream 3: far-right edge (x ≈ 0.92), spills around uPour = 0.26
    float p3 = smoothstep(0.26, 0.96, uPour);
    float y3 = mix(1.16, -0.24, p3) + pow((x - 0.92) / 0.26, 2.0) * (1.0 - p3 * 0.80) * 0.40;

    // Stream 4: far-left edge (x ≈ 0.04), spills around uPour = 0.32
    float p4 = smoothstep(0.32, 1.00, uPour);
    float y4 = mix(1.16, -0.24, p4) + pow((x - 0.04) / 0.26, 2.0) * (1.0 - p4 * 0.80) * 0.40;

    // Base flood floor guarantees 100% corner-to-corner coverage by uPour = 1.0
    float pFloor = smoothstep(0.42, 1.0, uPour);
    float yFloor = mix(1.20, -0.22, pFloor);

    float merged = smin(y1, y2, 0.16);
    merged = smin(merged, y3, 0.16);
    merged = smin(merged, y4, 0.16);
    merged = smin(merged, yFloor, 0.14);

    return merged + sway;
  }

  // Smooth 3D viscous fold heightfield inside the liquid body
  float foldHeight(vec2 uv, float d) {
    float edgeRoll = smoothstep(0.0, 0.095, d);
    float ridge1 = sin(uv.x * 7.8 + uv.y * 2.4 + uPhase * 0.35) * 0.5 + 0.5;
    float ridge2 = cos(uv.x * 11.5 - uv.y * 3.1 - uPhase * 0.25) * 0.5 + 0.5;
    float foldZone = smoothstep(0.015, 0.08, d) * (1.0 - smoothstep(0.12, 0.38, d));
    float internalFolds = (ridge1 * 0.6 + ridge2 * 0.4) * foldZone * 0.35 * sin(uPour * 3.14159265);
    return edgeRoll + internalFolds;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    float wY = waveY(uv.x);
    float d = uv.y - wY;

    // Below the lip: soft dark drop shadow cast onto ConventionalWebsite
    float shadowAlpha = smoothstep(-0.11, 0.0, d) * 0.45;
    vec3 shadowCol = vec3(14.0 / 255.0, 10.0 / 255.0, 7.0 / 255.0);

    // Inside the lip: analytical normal from wave slope + creamy 3D fold heightfield
    float eps = 0.004;
    float dw = (waveY(uv.x + eps) - waveY(uv.x - eps)) / (2.0 * eps);
    float dPos = max(0.0, d);
    float hC = foldHeight(uv, dPos);
    float hx = foldHeight(uv + vec2(eps, 0.0), max(0.0, uv.y - waveY(uv.x + eps)));
    float hy = foldHeight(uv + vec2(0.0, eps), max(0.0, dPos + eps));

    vec3 N = normalize(vec3((hC - hx) * 14.0 - dw * 0.35, (hC - hy) * 16.0, 1.0));
    vec3 L = normalize(vec3(0.22, 0.84, 0.50));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 H = normalize(L + V);

    float ndl = clamp(dot(N, L), 0.0, 1.0);
    float spec = pow(clamp(dot(N, H), 0.0, 1.0), 22.0);

    vec3 umber = vec3(20.0 / 255.0, 16.0 / 255.0, 13.0 / 255.0);      // #14100D
    vec3 creamSheen = vec3(1.0, 240.0 / 255.0, 214.0 / 255.0);        // warm ivory sheen
    vec3 rimCol = vec3(231.0 / 255.0, 183.0 / 255.0, 117.0 / 255.0);  // #E7B775

    float edgeVis = smoothstep(0.005, 0.04, uPour) * (1.0 - smoothstep(0.94, 0.995, uPour));

    // Creamy volumetric fold & curved meniscus sheen
    vec3 liquidCol = umber;
    liquidCol = mix(liquidCol, creamSheen, spec * 0.14 * edgeVis);

    // Wet glossy bevel catching the rolled lip ridge (d ~ 0.012 - 0.036)
    float bevelBand = smoothstep(0.008, 0.020, d) * (1.0 - smoothstep(0.024, 0.042, d));
    liquidCol = mix(liquidCol, creamSheen, bevelBand * (0.4 + 0.6 * ndl) * 0.16 * edgeVis);

    // Delicate warm amber-gold specular rim hugging the curved lip
    float rimBand = smoothstep(0.0005, 0.0035, d) * (1.0 - smoothstep(0.0055, 0.0115, d));
    liquidCol = mix(liquidCol, rimCol, rimBand * (0.45 + 0.55 * ndl) * 0.80 * edgeVis);

    float aa = 1.5 / max(1.0, uResolution.y);
    float liquidMask = smoothstep(-aa, aa, d);

    vec3 finalCol = mix(shadowCol, liquidCol, liquidMask);
    float finalAlpha = mix(shadowAlpha, 1.0, liquidMask);

    gl_FragColor = vec4(finalCol, finalAlpha);
  }
`

export function LiquidFloodTransition({
  scrollProgressRef,
  reducedMotion,
}: LiquidFloodTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const promptLineRef = useRef<HTMLParagraphElement>(null)
  const reducedVeilRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reducedMotion) {
      let rafId = 0
      const tickReduced = () => {
        const p = scrollProgressRef.current
        const fadeIn = smoothstep(0.5, 0.58, p)
        const fadeOut = 1 - smoothstep(0.655, 0.685, p)
        const veilOpacity = fadeIn * fadeOut
        const promptIn = smoothstep(0.58, 0.615, p)
        const promptOut = 1 - smoothstep(0.655, 0.68, p)

        if (reducedVeilRef.current) {
          reducedVeilRef.current.style.opacity = veilOpacity.toFixed(3)
        }
        if (promptLineRef.current) {
          promptLineRef.current.style.opacity = (promptIn * promptOut).toFixed(3)
        }
        rafId = window.requestAnimationFrame(tickReduced)
      }
      rafId = window.requestAnimationFrame(tickReduced)
      return () => window.cancelAnimationFrame(rafId)
    }

    const canvas = canvasRef.current
    if (!canvas) return

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const uniforms = {
      uPour: { value: 0 },
      uPhase: { value: 0 },
      uVel: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
    }

    const geometry = new THREE.PlaneGeometry(2, 2)
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })

    const quad = new THREE.Mesh(geometry, material)
    scene.add(quad)

    const syncSize = () => {
      const vw = Math.max(1, window.innerWidth)
      const vh = Math.max(1, window.innerHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(dpr)
      renderer.setSize(vw, vh, false)
      uniforms.uResolution.value.set(vw * dpr, vh * dpr)
    }

    syncSize()
    window.addEventListener('resize', syncSize, { passive: true })

    let smoothedP = scrollProgressRef.current
    let smoothedVel = 0
    let phase = 0
    let lastTime = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const targetP = scrollProgressRef.current
      const prevP = smoothedP
      // Heavy viscous creamy damping
      smoothedP += (targetP - smoothedP) * 0.085
      const instVel = Math.abs(smoothedP - prevP) / dt
      smoothedVel += (Math.min(1.8, instVel * 3.2) - smoothedVel) * 0.075
      phase += dt * (0.38 + smoothedVel * 1.15)

      const p = smoothedP
      // Phase 1: Pour (0.50 -> 0.60), then hold at 1.0 across Phase 2 & 3
      const pourRaw = clamp01((p - 0.5) / 0.1)
      const pourEased = pourRaw * pourRaw * (3 - 2 * pourRaw)

      uniforms.uPour.value = pourEased
      uniforms.uPhase.value = phase
      uniforms.uVel.value = smoothedVel
      renderer.render(scene, camera)

      // Fade WebGL canvas invisibly onto matching #14100D AtmosphereStage before MonologueTwo begins
      if (canvasRef.current) {
        const canvasOpacity = 1 - smoothstep(0.63, 0.655, targetP)
        canvasRef.current.style.opacity = canvasOpacity.toFixed(3)
      }

      // "But what if...?" masked baseline rise (0.592 -> 0.618), hold (0.618 -> 0.642),
      // and complete tuck-up exit by p = 0.662 before MonologueTwo starts at p = 0.668
      if (promptLineRef.current) {
        if (targetP < 0.592) {
          promptLineRef.current.style.opacity = '0'
          promptLineRef.current.style.transform = 'translate3d(0, 108%, 0)'
        } else if (targetP < 0.642) {
          const riseT = smoothstep(0.592, 0.618, targetP)
          const yPct = (1 - riseT) * 108
          promptLineRef.current.style.opacity = riseT.toFixed(3)
          promptLineRef.current.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`
        } else {
          const exitT = smoothstep(0.642, 0.662, targetP)
          const yPct = -exitT * 105
          promptLineRef.current.style.opacity = (1 - exitT).toFixed(3)
          promptLineRef.current.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', syncSize)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [scrollProgressRef, reducedMotion])

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center"
      >
        <div ref={reducedVeilRef} className="absolute inset-0 bg-[#14100D] opacity-0" />
        <div className="relative z-10 px-6 text-center overflow-hidden pb-[0.14em]">
          <p
            ref={promptLineRef}
            className="font-serif italic text-[clamp(2.4rem,5.2vw,4.35rem)] tracking-[-0.015em] text-[#E7B775] opacity-0"
          >
            But what if...?
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      data-liquid-flood
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden flex items-center justify-center"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div className="relative z-10 px-6 text-center overflow-hidden pb-[0.14em]">
        <p
          ref={promptLineRef}
          className="font-serif italic text-[clamp(2.4rem,5.2vw,4.35rem)] tracking-[-0.015em] text-[#E7B775] opacity-0 will-change-transform"
        >
          But what if...?
        </p>
      </div>
    </div>
  )
}
