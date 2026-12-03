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

  float waveY(float x) {
    float baseY = mix(1.14, -0.14, uPour);
    float env = sin(uPour * 3.14159265);
    float amp = (0.085 + 0.032 * uVel) * env;

    // 2-3 broad asymmetric lobes: heavy central-right droop + gentle left shoulder
    float w1 = sin(x * 3.4 - 0.35 + uPhase * 0.42) * 0.34;
    float w2 = cos(x * 5.8 + 0.85 - uPhase * 0.58) * 0.16;
    float lobe = exp(-pow((x - 0.58) / 0.21, 2.0)) * 0.78;
    float shoulder = exp(-pow((x - 0.22) / 0.19, 2.0)) * 0.28;

    return baseY - (w1 + w2 + lobe + shoulder) * amp;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    float wY = waveY(uv.x);
    float d = uv.y - wY;

    // Below the lip: soft dark drop shadow cast onto ConventionalWebsite
    float shadowAlpha = smoothstep(-0.085, 0.0, d) * 0.42;
    vec3 shadowCol = vec3(14.0 / 255.0, 10.0 / 255.0, 7.0 / 255.0);

    // Inside the lip: curved meniscus normal & lighting
    float eps = 0.003;
    float dw = (waveY(uv.x + eps) - waveY(uv.x - eps)) / (2.0 * eps);
    float dPos = max(0.0, d);
    float dh = (smoothstep(0.0, 0.075, dPos + 0.004) - smoothstep(0.0, 0.075, max(0.0, dPos - 0.004))) * 125.0;
    vec3 N = normalize(vec3(-dw * 0.45, -dh * 0.12, 1.0));
    vec3 L = normalize(vec3(0.18, 0.82, 0.54));
    float ndl = clamp(dot(N, L), 0.0, 1.0);

    vec3 umber = vec3(20.0 / 255.0, 16.0 / 255.0, 13.0 / 255.0); // #14100D
    vec3 glossCol = vec3(1.0, 240.0 / 255.0, 214.0 / 255.0);     // rgba(255, 240, 214)
    vec3 rimCol = vec3(231.0 / 255.0, 183.0 / 255.0, 117.0 / 255.0); // #E7B775

    float edgeVis = smoothstep(0.005, 0.04, uPour) * (1.0 - smoothstep(0.94, 0.995, uPour));

    // Wet glossy bevel highlight just inside the lip (d ~ 0.012 - 0.032)
    float bevelBand = smoothstep(0.008, 0.018, d) * (1.0 - smoothstep(0.022, 0.036, d));
    float bevelMask = bevelBand * (0.45 + 0.55 * ndl) * 0.14 * edgeVis;

    // Specular warm amber-gold rim hugging the curved lip (d ~ 0.002 - 0.010)
    float rimBand = smoothstep(0.0005, 0.0035, d) * (1.0 - smoothstep(0.0055, 0.0115, d));
    float slopeGlint = 0.5 + 0.5 * ndl;
    float rimMask = rimBand * slopeGlint * 0.82 * edgeVis;

    vec3 liquidCol = mix(umber, glossCol, bevelMask);
    liquidCol = mix(liquidCol, rimCol, rimMask);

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
      smoothedP += (targetP - smoothedP) * 0.18
      const instVel = Math.abs(smoothedP - prevP) / dt
      smoothedVel += (Math.min(1.8, instVel * 3.2) - smoothedVel) * 0.12
      phase += dt * (0.45 + smoothedVel * 1.4)

      const p = smoothedP
      // Phase 1: Pour (0.50 -> 0.60), then hold at 1.0 across Phase 2 & 3
      const pourRaw = clamp01((p - 0.5) / 0.1)
      const pourEased = pourRaw * pourRaw * (3 - 2 * pourRaw)

      uniforms.uPour.value = pourEased
      uniforms.uPhase.value = phase
      uniforms.uVel.value = smoothedVel
      renderer.render(scene, camera)

      // "But what if...?" masked baseline rise (0.60 -> 0.655) and tuck-up exit (0.655 -> 0.685)
      if (promptLineRef.current) {
        if (p < 0.6) {
          promptLineRef.current.style.opacity = '0'
          promptLineRef.current.style.transform = 'translate3d(0, 108%, 0)'
        } else if (p < 0.655) {
          const riseT = smoothstep(0.6, 0.625, p)
          const yPct = (1 - riseT) * 108
          promptLineRef.current.style.opacity = riseT.toFixed(3)
          promptLineRef.current.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`
        } else {
          const exitT = smoothstep(0.655, 0.685, p)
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
