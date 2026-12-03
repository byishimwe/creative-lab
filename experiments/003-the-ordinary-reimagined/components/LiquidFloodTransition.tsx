/**
 * LiquidFloodTransition — Scroll-Driven Dark Umber Liquid Flood (p = 0.50 -> 0.70)
 *
 * Pure 2D SVG fluid wave (zero WebGL, 60fps):
 * - Phase 1 (0.50 -> 0.61): Dark umber liquid (#18130F -> #14100D -> #0F0C0A) pours down
 *   over the live ConventionalWebsite with an asymmetric glossy meniscus, soft dark drop shadow,
 *   and luminous #E7B775 amber-gold rim, organically uncovering "But what if...?" clipped inside.
 * - Phase 2 (0.61 -> 0.645): Full #14100D coverage holds "But what if...?" in quiet stillness.
 * - Phase 3 (0.645 -> 0.70): "But what if...?" fades out while the liquid drains downward
 *   off the bottom of the screen to reveal MonologueTwo underneath.
 * - Cleanly bidirectional: scrolling back up reverses every phase seamlessly.
 */

import { useEffect, useId, useRef, type MutableRefObject } from 'react'

interface LiquidFloodTransitionProps {
  /** Global normalized scroll progress ref (0..1) */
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

/**
 * Sample an asymmetric, heavy 4-harmonic organic wave across [0, width]
 * and convert to a smooth Catmull-Rom -> cubic-bezier SVG path string.
 */
function buildWaveEdge(
  width: number,
  baseY: number,
  amplitude: number,
  phase: number,
  invertProfile: boolean
): { edgePath: string; firstY: number; lastY: number } {
  const segments = 10
  const pts: Array<[number, number]> = []

  for (let i = 0; i <= segments; i++) {
    const u = i / segments
    const x = u * width

    // Asymmetric 4-harmonic profile matching the heavy right-of-center glossy droop
    const h1 = Math.sin(u * Math.PI * 1.15 - 0.35 + phase * 0.45) * 0.48
    const h2 = Math.sin(u * Math.PI * 2.4 + 1.05 - phase * 0.7) * 0.28
    const h3 = Math.sin(u * Math.PI * 3.8 - 0.8 + phase * 0.95) * 0.14
    const h4 = Math.cos(u * Math.PI * 5.2 + 0.4 - phase * 0.55) * 0.06
    // Heavy central-right pool weight (matching reference mockup's deep lower-center lobe)
    const lobe = Math.exp(-Math.pow((u - 0.58) / 0.22, 2)) * 0.72
    const leftShoulder = Math.exp(-Math.pow((u - 0.24) / 0.2, 2)) * 0.26

    const offset = (h1 + h2 + h3 + h4 + lobe + leftShoulder) * amplitude
    const y = baseY + (invertProfile ? -offset * 0.65 : offset)
    pts.push([x, y])
  }

  let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6

    d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }

  return {
    edgePath: d,
    firstY: pts[0][1],
    lastY: pts[pts.length - 1][1],
  }
}

export function LiquidFloodTransition({
  scrollProgressRef,
  reducedMotion,
}: LiquidFloodTransitionProps) {
  const uid = useId().replace(/:/g, '')
  const clipId = `liquid-flood-clip-${uid}`
  const gradId = `liquid-umber-grad-${uid}`
  const shadowId = `liquid-drop-shadow-${uid}`
  const rimGlowId = `liquid-rim-glow-${uid}`

  const svgRef = useRef<SVGSVGElement>(null)
  const bodyPathRef = useRef<SVGPathElement>(null)
  const clipPathRef = useRef<SVGPathElement>(null)
  const rimPathRef = useRef<SVGPathElement>(null)
  const rimGlowPathRef = useRef<SVGPathElement>(null)
  const glossPathRef = useRef<SVGPathElement>(null)
  const promptRef = useRef<HTMLDivElement>(null)
  const reducedVeilRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let rafId = 0
    let vw = window.innerWidth
    let vh = window.innerHeight

    const syncViewport = () => {
      vw = Math.max(1, window.innerWidth)
      vh = Math.max(1, window.innerHeight)
      if (svgRef.current) {
        svgRef.current.setAttribute('viewBox', `0 0 ${vw} ${vh}`)
      }
    }

    syncViewport()
    window.addEventListener('resize', syncViewport, { passive: true })

    let smoothedP = scrollProgressRef.current
    let smoothedVel = 0
    let wavePhase = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const targetP = scrollProgressRef.current

      if (reducedMotion) {
        const fadeIn = smoothstep(0.5, 0.56, targetP)
        const fadeOut = 1 - smoothstep(0.65, 0.7, targetP)
        const veilOpacity = fadeIn * fadeOut
        const promptOpacity = smoothstep(0.53, 0.58, targetP) * (1 - smoothstep(0.64, 0.68, targetP))

        if (reducedVeilRef.current) {
          reducedVeilRef.current.style.opacity = veilOpacity.toFixed(3)
        }
        if (promptRef.current) {
          promptRef.current.style.opacity = promptOpacity.toFixed(3)
        }

        rafId = window.requestAnimationFrame(tick)
        return
      }

      const prevP = smoothedP
      smoothedP += (targetP - smoothedP) * 0.16
      const instVel = Math.abs(smoothedP - prevP) / dt
      smoothedVel += (Math.min(1.8, instVel * 3.2) - smoothedVel) * 0.12
      wavePhase += dt * (0.45 + smoothedVel * 1.4)

      const p = smoothedP
      const margin = Math.max(140, vh * 0.22)

      let bodyD = ''
      let rimD = ''
      let rimOpacity = 0
      let shadowOpacity = 0
      let promptOpacity = 0

      if (p < 0.61) {
        // Phase 1 — Pour down (0.50 -> 0.61)
        const pourT = clamp01((p - 0.5) / 0.11)
        const easedPour = pourT * pourT * (3 - 2 * pourT)
        const baseY = -margin + easedPour * (vh + margin * 2.15)

        // Lush wave while pouring, settling calmly flat at 0% and 100%
        const envelope = Math.sin(pourT * Math.PI)
        const amp = (vh * 0.085 + vh * 0.045 * smoothedVel) * envelope

        const { edgePath } = buildWaveEdge(vw, baseY, amp, wavePhase, false)
        bodyD = `${edgePath} L ${vw.toFixed(1)},-60 L 0,-60 Z`
        rimD = edgePath
        rimOpacity = smoothstep(0.01, 0.08, pourT) * (1 - smoothstep(0.88, 1.0, pourT))
        shadowOpacity = rimOpacity
        // Prompt sits inside the dark pool and is naturally uncovered by the clipPath
        promptOpacity = smoothstep(0.18, 0.32, pourT)
      } else if (p < 0.645) {
        // Phase 2 — Still beat (0.61 -> 0.645): full #14100D coverage
        bodyD = `M 0,-20 L ${vw.toFixed(1)},-20 L ${vw.toFixed(1)},${(vh + 20).toFixed(1)} L 0,${(vh + 20).toFixed(1)} Z`
        rimD = ''
        rimOpacity = 0
        shadowOpacity = 0
        promptOpacity = 1
      } else {
        // Phase 3 — Drain down into MonologueTwo (0.645 -> 0.70)
        const drainT = clamp01((p - 0.645) / 0.055)
        const easedDrain = drainT * drainT * (3 - 2 * drainT)
        const baseY = -margin * 0.85 + easedDrain * (vh + margin * 2.0)

        const envelope = Math.sin(drainT * Math.PI)
        const amp = (vh * 0.065 + vh * 0.035 * smoothedVel) * envelope

        const { edgePath } = buildWaveEdge(vw, baseY, amp, wavePhase, true)
        bodyD = `${edgePath} L ${vw.toFixed(1)},${(vh + 60).toFixed(1)} L 0,${(vh + 60).toFixed(1)} Z`
        rimD = edgePath
        rimOpacity =
          smoothstep(0.02, 0.14, drainT) * (1 - smoothstep(0.82, 1.0, drainT)) * 0.8
        shadowOpacity = 0
        promptOpacity = 1 - smoothstep(0.0, 0.45, drainT)
      }

      if (bodyPathRef.current) {
        bodyPathRef.current.setAttribute('d', bodyD)
        bodyPathRef.current.style.filter = shadowOpacity > 0.01 ? `url(#${shadowId})` : 'none'
      }
      if (clipPathRef.current) {
        clipPathRef.current.setAttribute('d', bodyD)
      }
      if (rimPathRef.current) {
        rimPathRef.current.setAttribute('d', rimD)
        rimPathRef.current.style.opacity = rimOpacity.toFixed(3)
      }
      if (rimGlowPathRef.current) {
        rimGlowPathRef.current.setAttribute('d', rimD)
        rimGlowPathRef.current.style.opacity = (rimOpacity * 0.55).toFixed(3)
      }
      if (glossPathRef.current) {
        glossPathRef.current.setAttribute('d', rimD)
        glossPathRef.current.style.opacity = (rimOpacity * 0.28).toFixed(3)
      }
      if (promptRef.current) {
        promptRef.current.style.opacity = promptOpacity.toFixed(3)
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', syncViewport)
    }
  }, [scrollProgressRef, reducedMotion])

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center"
      >
        <div
          ref={reducedVeilRef}
          className="absolute inset-0 bg-[#14100D] opacity-0"
        />
        <div
          ref={promptRef}
          className="relative z-10 px-6 text-center opacity-0"
        >
          <p
            className="font-serif italic text-[clamp(2.4rem,5.2vw,4.35rem)] tracking-[-0.015em] text-[#E7B775]"
            style={{ textShadow: '0 0 28px rgba(231, 183, 117, 0.35)' }}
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
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
    >
      <svg
        ref={svgRef}
        className="absolute inset-0 w-full h-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Viscous dark umber vertical depth gradient */}
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#18130F" />
            <stop offset="52%" stopColor="#14100D" />
            <stop offset="100%" stopColor="#0F0C0A" />
          </linearGradient>

          {/* Soft dark drop shadow cast downward onto the light Ordinary website */}
          <filter id={shadowId} x="-10%" y="-10%" width="120%" height="135%">
            <feDropShadow
              dx="0"
              dy="14"
              stdDeviation="16"
              floodColor="#0E0A07"
              floodOpacity="0.42"
            />
          </filter>

          {/* Soft warm amber glow for the meniscus rim */}
          <filter id={rimGlowId} x="-10%" y="-25%" width="120%" height="150%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>

          {/* Clip path matching the exact liquid body shape */}
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path ref={clipPathRef} d="" />
          </clipPath>
        </defs>

        {/* Viscous dark umber liquid body */}
        <path ref={bodyPathRef} d="" fill={`url(#${gradId})`} />

        {/* Subtle glossy inner bevel just above the rim */}
        <path
          ref={glossPathRef}
          d=""
          fill="none"
          stroke="rgba(255, 240, 214, 0.26)"
          strokeWidth="6"
          strokeLinecap="round"
          transform="translate(0, -3)"
          style={{ opacity: 0 }}
        />

        {/* Soft luminous amber-gold halo along the leading meniscus */}
        <path
          ref={rimGlowPathRef}
          d=""
          fill="none"
          stroke="#E7B775"
          strokeWidth="6.5"
          strokeLinecap="round"
          filter={`url(#${rimGlowId})`}
          style={{ opacity: 0 }}
        />

        {/* Crisp 2.4px warm amber-gold rim */}
        <path
          ref={rimPathRef}
          d=""
          fill="none"
          stroke="#E7B775"
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
      </svg>

      {/* "But what if...?" clipped strictly inside the dark liquid pool */}
      <div
        className="absolute inset-0 flex items-center justify-center px-6 text-center"
        style={{ clipPath: `url(#${clipId})` }}
      >
        <div ref={promptRef} className="opacity-0 -translate-y-[6vh]">
          <p
            className="font-serif italic text-[clamp(2.4rem,5.2vw,4.35rem)] tracking-[-0.015em] text-[#E7B775]"
            style={{ textShadow: '0 0 28px rgba(231, 183, 117, 0.35)' }}
          >
            But what if...?
          </p>
        </div>
      </div>
    </div>
  )
}
