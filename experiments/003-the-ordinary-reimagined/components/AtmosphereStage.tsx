/**
 * AtmosphereStage — Persistent 2D / 2.5D Dark Environment
 *
 * Maintains a consistent dark warm atmosphere (#14100D -> #171310 -> #261C15)
 * across Prologue, Reset, Question, Conventional, Distortion, Breaking, and Extraordinary:
 *
 * - Prologue / Reset / Question: Deep umber void with subtle warm tonal falloff
 * - Conventional: Dark warm domestic interior (subtle plaster wall, angled window-light
 *   shadow stripes, dark timber tabletop horizon, localized lamp glow)
 * - Extraordinary (Light as Space): Dark architectural space defined by a sweeping curved
 *   amber light plane and architectural plinth emanating from the lower-left lamp
 */

import { useExperienceStore } from '../experienceStore'

export function AtmosphereStage() {
  const currentState = useExperienceStore((s) => s.currentState)

  const isConventional =
    currentState === 'conventional' ||
    currentState === 'stillness' ||
    currentState === 'distortion'

  const isBreaking = currentState === 'breaking'
  const isExtraordinary = currentState === 'revelation' || currentState === 'final'

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#14100D] pointer-events-none"
    >
      {/* Base warm-umber tonal gradient present across every act */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 45%, #231A14 0%, #171310 55%, #110D0B 100%)',
        }}
      />

      {/* === CONVENTIONAL DOMESTIC DARK INTERIOR LAYER === */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: isConventional ? 1 : isBreaking ? 0.25 : 0 }}
      >
        {/* Warm dark plaster wall gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(112deg, #1E1611 0%, #2D2119 46%, #3A2A1F 76%, #241A13 100%)',
          }}
        />

        {/* Subtle angled window-light shadow bands on the right domestic wall */}
        <div
          className="hidden md:block absolute -top-[18%] right-[4%] w-[42%] h-[92%] opacity-35"
          style={{
            background:
              'repeating-linear-gradient(128deg, rgba(231,183,117,0.12) 0px, rgba(231,183,117,0.12) 38px, rgba(16,12,9,0.55) 38px, rgba(16,12,9,0.55) 74px)',
            maskImage:
              'radial-gradient(ellipse 75% 75% at 55% 45%, black 20%, transparent 78%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 75% at 55% 45%, black 20%, transparent 78%)',
          }}
        />

        {/* Dark timber tabletop horizon plane (lower 22% of viewport) */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[22vh] min-h-[130px] border-t border-[#E7B775]/10"
          style={{
            background:
              'linear-gradient(180deg, #271D16 0%, #1C140F 48%, #120D0A 100%)',
          }}
        />
      </div>

      {/* === EXTRAORDINARY "LIGHT AS SPACE" ARCHITECTURAL LAYER === */}
      <div
        className="absolute inset-0 transition-opacity duration-1500"
        style={{ opacity: isExtraordinary ? 1 : isBreaking ? 0.5 : 0 }}
      >
        {/* Deep umber architectural wall */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 90% at 24% 66%, #30231B 0%, #1C1510 48%, #120E0B 100%)',
          }}
        />

        {/* Sweeping curved warm-amber illumination arc defining the spatial volume */}
        <div
          className="absolute -right-[14%] -top-[24%] w-[125vw] md:w-[78vw] aspect-square rounded-full"
          style={{
            background:
              'radial-gradient(circle at 18% 58%, rgba(231,183,117,0.34) 0%, rgba(192,134,72,0.16) 36%, rgba(48,35,27,0.06) 62%, rgba(23,19,16,0) 76%)',
            borderLeft: '1.5px solid rgba(242, 229, 210, 0.28)',
            boxShadow: '-24px 0 90px rgba(231, 183, 117, 0.16)',
          }}
        />

        {/* Subtle architectural plinth / horizon plane supporting the lower-left lamp */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[18vh] min-h-[105px] border-t border-[#E7B775]/15"
          style={{
            background:
              'linear-gradient(180deg, rgba(44, 32, 23, 0.88) 0%, rgba(20, 15, 12, 0.98) 100%)',
          }}
        />

        {/* Right/top soft architectural shadow vignette for crisp ivory typography contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(20,16,13,0.04) 0%, rgba(20,16,13,0.28) 46%, rgba(20,16,13,0.72) 90%)',
          }}
        />
      </div>
    </div>
  )
}
