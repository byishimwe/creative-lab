/**
 * ExhibitionAtmosphere — Shared ATMOS-Inspired Bookend Layer (Intro & Outro)
 *
 * Provides ultra-fine film grain (~3%), slow-breathing warm amber radial field,
 * and delicate corner registration hairlines.
 */

export function ExhibitionAtmosphere({ prefix }: { prefix: 'intro' | 'outro' }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Slow-breathing warm amber field */}
      <div
        className={`${prefix}-glow auren-ambient-breath opacity-0 absolute inset-0`}
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(231, 183, 117, 0.12) 0%, rgba(120, 74, 34, 0.045) 44%, rgba(20, 16, 13, 0) 74%)',
        }}
      />

      {/* Ultra-fine film grain (~3% opacity) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.032] mix-blend-overlay">
        <filter id={`${prefix}-film-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${prefix}-film-grain)`} />
      </svg>

      {/* Delicate corner registration hairlines */}
      <div className={`${prefix}-corners opacity-0 absolute inset-5 sm:inset-8`}>
        <span className="absolute top-0 left-0 w-5 h-[1px] bg-[#E7B775]/28" />
        <span className="absolute top-0 left-0 w-[1px] h-5 bg-[#E7B775]/28" />
        <span className="absolute top-0 right-0 w-5 h-[1px] bg-[#E7B775]/28" />
        <span className="absolute top-0 right-0 w-[1px] h-5 bg-[#E7B775]/28" />
        <span className="absolute bottom-0 left-0 w-5 h-[1px] bg-[#E7B775]/28" />
        <span className="absolute bottom-0 left-0 w-[1px] h-5 bg-[#E7B775]/28" />
        <span className="absolute bottom-0 right-0 w-5 h-[1px] bg-[#E7B775]/28" />
        <span className="absolute bottom-0 right-0 w-[1px] h-5 bg-[#E7B775]/28" />
      </div>
    </div>
  )
}
