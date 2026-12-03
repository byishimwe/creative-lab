/**
 * OrdinaryFragments — Authentic Isolated Visual Extracts of ConventionalWebsite.tsx
 *
 * Reused in both Monologue One (Part B — Scenes 05–09) and Act 04 (The Interlude — Scene 20).
 * Every fragment preserves the exact typography, colors, proportions, copy, and photography
 * of the completed Ordinary Auren Website.
 */

import ordinaryLampHero from '../assets/ordinary-lamp-hero.jpg'

/** Scene 05: A name — authentic Auren wordmark pill only */
export function OrdinaryNameFragment({ className = '' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full border border-black/10 bg-[#F7F4EE] text-[#1F1B17] shadow-[0_12px_28px_rgba(17,17,17,0.08)] px-9 py-4 ${className}`}
    >
      <span className="auren-wordmark text-[22px] sm:text-[26px] text-[#1F1B17]">Auren</span>
    </div>
  )
}

/** Scene 06: A headline — authentic ordinary hero headline & product pill */
export function OrdinaryHeadlineFragment({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-[26px] border border-black/10 bg-[#F7F4EE] text-[#1F1B17] shadow-[0_12px_28px_rgba(17,17,17,0.08)] px-7 sm:px-10 py-6 sm:py-8 text-left ${className}`}
    >
      <div className="inline-flex flex-wrap items-center gap-2 mb-3.5">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#221E1A]/14 bg-[#FAF8F3] text-[11px] font-medium tracking-[0.04em] text-[#5C5145]">
          <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#8C6239]" />
          <span>Auren Table Lamp</span>
        </span>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#8C6239] text-[#FAF8F3] text-[11px] font-semibold tracking-[0.04em]">
          50% Off
        </span>
      </div>
      <div className="font-serif text-[clamp(1.75rem,3.6vw,3.15rem)] leading-[0.98] tracking-[-0.02em] text-[#1F1B17]">
        <span className="block pb-0.5">A little more light</span>
        <span className="block">for everyday living.</span>
      </div>
    </div>
  )
}

/** Scene 07: An image — authentic ordinary product hero photograph */
export function OrdinaryImageFragment({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-[26px] border border-black/10 bg-[#ECE6DA] overflow-hidden shadow-[0_12px_28px_rgba(17,17,17,0.08)] ${className}`}
    >
      <img
        src={ordinaryLampHero}
        alt="Auren Table Lamp on a wooden side table"
        className="w-full h-full object-cover object-center"
      />
    </div>
  )
}

/** Scene 08: A few reasons to choose — authentic description & 4.7 rating */
export function OrdinaryReasonsFragment({ className = '' }: { className?: string }) {
  return (
    <div
      className={`rounded-[26px] border border-black/10 bg-[#F7F4EE] text-[#574E44] shadow-[0_12px_28px_rgba(17,17,17,0.08)] px-7 sm:px-9 py-6 sm:py-7 text-left ${className}`}
    >
      <p className="text-[13.5px] sm:text-[15px] leading-[1.6] text-[#574E44] max-w-[42ch] mb-4">
        Auren brings warm, comfortable illumination to bedside tables, living spaces, and the
        corners where everyday moments happen.
      </p>
      <div className="pt-3.5 border-t border-[#221E1A]/10 flex items-center text-[12px] text-[#6A5F53]">
        <div className="inline-flex items-center gap-1.5 text-[12px] text-[#5C5247]">
          <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-[#8C6239]">
            {[0, 1, 2, 3].map((idx) => (
              <svg key={idx} width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.4z" />
              </svg>
            ))}
            <svg width="12" height="12" viewBox="0 0 24 24">
              <defs>
                <linearGradient id="frag-star-70" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="70%" stopColor="#8C6239" />
                  <stop offset="70%" stopColor="#221E1A" stopOpacity="0.18" />
                </linearGradient>
              </defs>
              <path
                fill="url(#frag-star-70)"
                d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.4z"
              />
            </svg>
          </span>
          <span className="font-medium text-[#221E1A]">4.7</span>
          <span>Customer Rating</span>
        </div>
      </div>
    </div>
  )
}

/** Scene 09: A button — independent Shop the Lamp & Learn More pills */
export function OrdinaryButtonFragment({
  className = '',
  interactive = false,
  onDark = false,
}: {
  className?: string
  interactive?: boolean
  onDark?: boolean
}) {
  const Tag = interactive ? 'button' : 'span'
  const interactivePrimary = interactive
    ? 'cursor-pointer hover:bg-[#3A332C] hover:scale-[1.03] active:scale-[0.975] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#221E1A]'
    : ''
  const interactiveSecondary = interactive
    ? onDark
      ? 'cursor-pointer hover:border-[#F2E5D2]/65 hover:bg-[#F2E5D2]/[0.06] hover:scale-[1.03] active:scale-[0.975] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2E5D2]'
      : 'cursor-pointer hover:border-[#221E1A]/55 hover:bg-[#221E1A]/[0.04] hover:scale-[1.03] active:scale-[0.975] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#221E1A]'
    : ''

  const secondarySurface = onDark
    ? 'border-[#F2E5D2]/35 bg-transparent text-[#F2E5D2]'
    : 'border-[#221E1A]/22 bg-transparent text-[#221E1A]'

  const primaryShadow = onDark
    ? 'shadow-[0_18px_42px_rgba(0,0,0,0.28)]'
    : 'shadow-[0_12px_28px_rgba(17,17,17,0.08)]'

  return (
    <div className={`inline-flex flex-wrap items-center gap-4 sm:gap-5 ${className}`}>
      <Tag
        {...(interactive ? { type: 'button' as const } : {})}
        className={`-rotate-2 inline-flex items-center px-6 py-3 rounded-full border border-[#F7F4EE]/15 bg-[#221E1A] text-[#F7F4EE] text-[13px] font-medium tracking-[0.03em] ${primaryShadow} ${interactivePrimary}`}
      >
        Shop the Lamp
      </Tag>
      <Tag
        {...(interactive ? { type: 'button' as const } : {})}
        className={`rotate-[2.5deg] translate-y-1.5 inline-flex items-center px-5 py-3 rounded-full border ${secondarySurface} text-[13px] font-medium tracking-[0.02em] ${interactiveSecondary}`}
      >
        Learn More
      </Tag>
    </div>
  )
}
