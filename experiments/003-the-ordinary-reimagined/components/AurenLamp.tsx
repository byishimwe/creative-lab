/**
 * AurenLamp — High-Craft 2.5D Layered Product Illustration
 *
 * Pure 2D/2.5D SVG + CSS depth layers (no 3D/WebGL).
 * Maintains one consistent Auren Table Lamp silhouette and material identity across:
 * - Matte warm-ivory ceramic base
 * - Brushed bronze stem, neck collar, and discreet toggle pin
 * - Gently tapered natural oatmeal/warm-ivory linen shade with woven texture & warm diffusion
 * - Discreet neutral fabric power cable
 *
 * Separated into 2.5D planes (ambient glow, contact shadow, cord, base, stem, shade, echo)
 * so Prologue close-ups, Remedy spatial distortion, and Light as Space all act on the same lamp.
 */

import { useId } from 'react'

interface AurenLampProps {
  className?: string
  /** Optional warm illumination intensity multiplier (0..1.5) */
  glowIntensity?: number
  /** Show temporal double-exposure echo layer (driven by DistortionLayer) */
  withEcho?: boolean
}

export function AurenLamp({
  className = '',
  glowIntensity = 1,
  withEcho = false,
}: AurenLampProps) {
  const uid = useId().replace(/:/g, '')

  return (
    <div
      className={`relative select-none pointer-events-none ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* 2.5D Layer 0: Warm ambient light halo behind the lampshade */}
      <div
        data-lamp-layer="glow"
        aria-hidden="true"
        className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[155%] aspect-square rounded-full pointer-events-none"
        style={{
          opacity: Math.min(1, 0.72 * glowIntensity),
          background:
            'radial-gradient(circle, rgba(231,183,117,0.44) 0%, rgba(217,156,82,0.18) 38%, rgba(23,19,16,0) 72%)',
          filter: 'blur(18px)',
        }}
      />

      {/* 2.5D Layer 1: Temporal echo silhouette (Remedy-inspired displacement, hidden until distortion) */}
      {withEcho && (
        <svg
          data-lamp-echo
          viewBox="0 0 420 520"
          fill="none"
          aria-hidden="true"
          className="opacity-0 absolute inset-0 w-full h-full pointer-events-none mix-blend-screen"
        >
          <path
            d="M128 84 L292 84 L334 268 L86 268 Z"
            fill="rgba(231, 183, 117, 0.35)"
          />
          <rect x="203" y="268" width="14" height="142" fill="rgba(231, 183, 117, 0.25)" />
          <path
            d="M124 446 C124 410 150 388 210 388 C270 388 296 410 296 446 C296 464 270 474 210 474 C150 474 124 464 124 446 Z"
            fill="rgba(242, 229, 210, 0.24)"
          />
        </svg>
      )}

      {/* 2.5D Layer 2: Grounded contact shadow (can decouple during distortion) */}
      <svg
        data-lamp-layer="shadow"
        viewBox="0 0 420 520"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <radialGradient id={`${uid}-contact`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#090705" stopOpacity="0.82" />
            <stop offset="65%" stopColor="#0D0A08" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0D0A08" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="222" cy="472" rx="118" ry="18" fill={`url(#${uid}-contact)`} />
      </svg>

      {/* 2.5D Layer 3: Discreet neutral fabric power cable */}
      <svg
        data-lamp-layer="cord"
        viewBox="0 0 420 520"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <path
          d="M138 463 C92 463 58 469 0 467"
          stroke="#6A5E52"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M138 462 C92 462 58 468 0 466"
          stroke="#9D8E7F"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>

      {/* 2.5D Layer 4: Matte warm-ivory ceramic base */}
      <svg
        data-lamp-layer="base"
        viewBox="0 0 420 520"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <radialGradient id={`${uid}-ceramic`} cx="44%" cy="24%" r="68%">
            <stop offset="0%" stopColor="#F5EFE4" />
            <stop offset="46%" stopColor="#DCD2C2" />
            <stop offset="78%" stopColor="#9C8F80" />
            <stop offset="100%" stopColor="#5C5147" />
          </radialGradient>
          <radialGradient id={`${uid}-ceramic-rim`} cx="50%" cy="10%" r="55%">
            <stop offset="0%" stopColor="#FFE1AC" stopOpacity="0.55" />
            <stop offset="60%" stopColor="#E7B775" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#E7B775" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M124 446 C124 409 152 387 210 387 C268 387 296 409 296 446 C296 465 268 474 210 474 C152 474 124 465 124 446 Z"
          fill={`url(#${uid}-ceramic)`}
        />
        <path
          d="M124 446 C124 409 152 387 210 387 C268 387 296 409 296 446 C296 465 268 474 210 474 C152 474 124 465 124 446 Z"
          fill={`url(#${uid}-ceramic-rim)`}
        />
      </svg>

      {/* 2.5D Layer 5: Slender brushed bronze stem, collar & toggle pin */}
      <svg
        data-lamp-layer="stem"
        viewBox="0 0 420 520"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id={`${uid}-bronze`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5B4834" />
            <stop offset="32%" stopColor="#C8AC86" />
            <stop offset="56%" stopColor="#A48A6C" />
            <stop offset="100%" stopColor="#4A3A2A" />
          </linearGradient>
          <linearGradient id={`${uid}-stem-glow`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFD89A" stopOpacity="0.6" />
            <stop offset="45%" stopColor="#E7B775" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        {/* Neck collar */}
        <path d="M193 388 L227 388 L222 379 L198 379 Z" fill={`url(#${uid}-bronze)`} />
        {/* Stem */}
        <rect x="203" y="264" width="14" height="116" rx="2" fill={`url(#${uid}-bronze)`} />
        <rect x="203" y="264" width="14" height="116" rx="2" fill={`url(#${uid}-stem-glow)`} />
        {/* Discreet physical toggle switch pin */}
        <rect x="217" y="274" width="9" height="3" rx="1.5" fill="#B59977" />
      </svg>

      {/* 2.5D Layer 6: Tapered natural linen lampshade + warm inner diffusion */}
      <svg
        data-lamp-layer="shade"
        viewBox="0 0 420 520"
        fill="none"
        role="img"
        aria-label="Auren Table Lamp"
        className="relative w-full h-full pointer-events-none"
      >
        <defs>
          {/* Warm light cone spilling downward onto stem & base */}
          <radialGradient id={`${uid}-downcast`} cx="50%" cy="0%" r="85%">
            <stop offset="0%" stopColor="#FFDFA8" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#E7B775" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#E7B775" stopOpacity="0" />
          </radialGradient>

          {/* Linen shade outer gradient */}
          <linearGradient id={`${uid}-shade`} x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#EADBC3" />
            <stop offset="48%" stopColor="#DFCAA9" />
            <stop offset="100%" stopColor="#B89B75" />
          </linearGradient>

          {/* Warm bulb subsurface glow inside shade */}
          <radialGradient id={`${uid}-subsurface`} cx="50%" cy="72%" r="64%">
            <stop offset="0%" stopColor="#FFF0CF" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#F2C783" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#D69C54" stopOpacity="0" />
          </radialGradient>

          {/* Fine woven linen texture pattern */}
          <pattern id={`${uid}-linen`} width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 2H6M2 0V6" stroke="#8C7458" strokeWidth="0.6" strokeOpacity="0.12" />
            <path d="M0 5H6M5 0V6" stroke="#FFF6E8" strokeWidth="0.5" strokeOpacity="0.08" />
          </pattern>
        </defs>

        {/* Soft downward light spill */}
        <path d="M98 268 L322 268 L368 416 L52 416 Z" fill={`url(#${uid}-downcast)`} />

        {/* Underside inner shade glow */}
        <ellipse cx="210" cy="268" rx="124" ry="15" fill="#F4C782" fillOpacity="0.88" />
        <ellipse cx="210" cy="268" rx="68" ry="8" fill="#FFF3DA" fillOpacity="0.95" />

        {/* Tapered lampshade body */}
        <path
          d="M128 84 Q210 78 292 84 L334 268 Q210 278 86 268 Z"
          fill={`url(#${uid}-shade)`}
        />
        <path
          d="M128 84 Q210 78 292 84 L334 268 Q210 278 86 268 Z"
          fill={`url(#${uid}-subsurface)`}
        />
        <path
          d="M128 84 Q210 78 292 84 L334 268 Q210 278 86 268 Z"
          fill={`url(#${uid}-linen)`}
        />
        {/* Subtle top rim */}
        <ellipse cx="210" cy="84" rx="82" ry="7" fill="#C7B296" fillOpacity="0.7" />
      </svg>
    </div>
  )
}
