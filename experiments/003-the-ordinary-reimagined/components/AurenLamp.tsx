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
  /** Silhouette variant: 'tapered' (existing prologue/extraordinary) or 'dome' (canonical dome-shaped product) */
  variant?: 'tapered' | 'dome'
}

export function AurenLamp({
  className = '',
  glowIntensity = 1,
  withEcho = false,
  variant = 'tapered',
}: AurenLampProps) {
  const uid = useId().replace(/:/g, '')

  if (variant === 'dome') {
    return (
      <div
        className={`relative select-none pointer-events-none ${className}`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 2.5D Layer 0: Warm ambient light halo behind the dome shade */}
        <div
          data-lamp-layer="glow"
          aria-hidden="true"
          className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-[140%] aspect-square rounded-full pointer-events-none"
          style={{
            opacity: Math.min(1, 0.52 * glowIntensity),
            background:
              'radial-gradient(circle, rgba(244,198,130,0.42) 0%, rgba(226,169,96,0.16) 42%, rgba(234,227,215,0) 72%)',
            filter: 'blur(20px)',
          }}
        />

        {/* 2.5D Layer 1: Temporal echo silhouette (hidden until distortion) */}
        {withEcho && (
          <svg
            data-lamp-echo
            viewBox="0 0 420 520"
            fill="none"
            aria-hidden="true"
            className="opacity-0 absolute inset-0 w-full h-full pointer-events-none mix-blend-multiply"
          >
            <path
              d="M78 232 C78 134 134 86 210 86 C286 86 342 134 342 232 Z"
              fill="rgba(196, 138, 72, 0.28)"
            />
            <rect x="186" y="232" width="48" height="218" rx="8" fill="rgba(166, 122, 74, 0.22)" />
            <ellipse cx="210" cy="454" rx="76" ry="14" fill="rgba(140, 102, 62, 0.2)" />
          </svg>
        )}

        {/* 2.5D Layer 2: Grounded contact shadow */}
        <svg
          data-lamp-layer="shadow"
          viewBox="0 0 420 520"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <radialGradient id={`${uid}-dome-contact`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2A2118" stopOpacity="0.46" />
              <stop offset="55%" stopColor="#3B2E22" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#3B2E22" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="216" cy="462" rx="108" ry="16" fill={`url(#${uid}-dome-contact)`} />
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
            d="M276 456 C322 456 364 462 420 460"
            stroke="#8B7E6F"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M276 455 C322 455 364 461 420 459"
            stroke="#B8AA98"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>

        {/* 2.5D Layer 4: Circular matte stone-ivory base */}
        <svg
          data-lamp-layer="base"
          viewBox="0 0 420 520"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id={`${uid}-dome-base`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B8AB99" />
              <stop offset="30%" stopColor="#EFE8DC" />
              <stop offset="68%" stopColor="#DDD3C3" />
              <stop offset="100%" stopColor="#9A8C7B" />
            </linearGradient>
          </defs>
          <ellipse cx="210" cy="454" rx="76" ry="13" fill="#9A8C7B" />
          <path
            d="M134 446 L134 454 C134 461 168 467 210 467 C252 467 286 461 286 454 L286 446 Z"
            fill={`url(#${uid}-dome-base)`}
          />
          <ellipse cx="210" cy="446" rx="76" ry="12" fill="#E8DFD1" />
          <ellipse cx="210" cy="446" rx="75" ry="11" stroke="#F8F3EA" strokeOpacity="0.6" strokeWidth="1" />
        </svg>

        {/* 2.5D Layer 5: Cylindrical matte ceramic column stem + warm downward spill */}
        <svg
          data-lamp-layer="stem"
          viewBox="0 0 420 520"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id={`${uid}-dome-column`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#BFB19E" />
              <stop offset="28%" stopColor="#F4EDE1" />
              <stop offset="64%" stopColor="#E1D6C5" />
              <stop offset="100%" stopColor="#A69784" />
            </linearGradient>
            <linearGradient id={`${uid}-dome-column-light`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE1AC" stopOpacity="0.72" />
              <stop offset="48%" stopColor="#F0BE78" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#4A3B2C" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id={`${uid}-dome-brass`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7A6043" />
              <stop offset="35%" stopColor="#D7BA8E" />
              <stop offset="70%" stopColor="#B8986A" />
              <stop offset="100%" stopColor="#6B5338" />
            </linearGradient>
          </defs>

          {/* Column body */}
          <path
            d="M188 232 L232 232 L238 446 C238 450 225 453 210 453 C195 453 182 450 182 446 Z"
            fill={`url(#${uid}-dome-column)`}
          />
          <path
            d="M188 232 L232 232 L238 446 C238 450 225 453 210 453 C195 453 182 450 182 446 Z"
            fill={`url(#${uid}-dome-column-light)`}
          />
          {/* Subtle brass collar where stem meets base */}
          <rect x="180" y="440" width="60" height="5" rx="2.5" fill={`url(#${uid}-dome-brass)`} />
        </svg>

        {/* 2.5D Layer 6: Smooth hemispherical dome shade + warm inner illumination */}
        <svg
          data-lamp-layer="shade"
          viewBox="0 0 420 520"
          fill="none"
          role="img"
          aria-label="Auren Table Lamp"
          className="relative w-full h-full pointer-events-none"
        >
          <defs>
            {/* Soft downward illumination cone onto stem and surface */}
            <radialGradient id={`${uid}-dome-spill`} cx="50%" cy="0%" r="85%">
              <stop offset="0%" stopColor="#FFE4B4" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#E9B874" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#E9B874" stopOpacity="0" />
            </radialGradient>

            {/* Smooth matte dome outer surface gradient */}
            <radialGradient id={`${uid}-dome-shell`} cx="36%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#FAF5EC" />
              <stop offset="44%" stopColor="#E7DBCA" />
              <stop offset="78%" stopColor="#C8B69F" />
              <stop offset="100%" stopColor="#A6927B" />
            </radialGradient>

            {/* Warm translucent inner glow */}
            <radialGradient id={`${uid}-dome-inner`} cx="50%" cy="88%" r="65%">
              <stop offset="0%" stopColor="#FFF5DE" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#F5CA86" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#DF9F53" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft downward light spill */}
          <path d="M84 232 L336 232 L374 446 L46 446 Z" fill={`url(#${uid}-dome-spill)`} />

          {/* Underside dome opening & warm bulb glow */}
          <ellipse cx="210" cy="232" rx="132" ry="18" fill="#F2C27B" fillOpacity="0.92" />
          <ellipse cx="210" cy="232" rx="76" ry="10" fill="#FFF7E4" fillOpacity="0.96" />

          {/* Hemispherical dome shade */}
          <path
            d="M78 232 C78 134 134 86 210 86 C286 86 342 134 342 232 C342 242 282 248 210 248 C138 248 78 242 78 232 Z"
            fill={`url(#${uid}-dome-shell)`}
          />
          <path
            d="M78 232 C78 134 134 86 210 86 C286 86 342 134 342 232 C342 242 282 248 210 248 C138 248 78 242 78 232 Z"
            fill={`url(#${uid}-dome-inner)`}
          />

          {/* Crisp specular rim highlight on dome edge */}
          <path
            d="M80 232 C138 244 282 244 340 232"
            stroke="#FFF4DF"
            strokeOpacity="0.72"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    )
  }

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
