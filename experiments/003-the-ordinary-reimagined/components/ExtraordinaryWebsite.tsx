/**
 * ExtraordinaryWebsite — Moments 09 (Revelation) & 10 (Final State)
 *
 * Creative territory: Light as Space (2D/2.5D Architectural Presentation).
 *
 * - Full-viewport dark architectural composition (#14100D / #171310 / #30231B)
 * - The exact same 2.5D Auren Table Lamp anchors the lower-left foreground
 * - Warm amber light (#E7B775 -> #F2E5D2) sweeps across the curved architectural space
 * - Integrated dark navbar and spatially placed typography
 * - Completely self-contained & readable independently of the prologue/distortion
 */

import { useEffect, useRef, type MouseEvent } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import { AurenLamp } from './AurenLamp'

const NAV_ITEMS = ['Shop', 'Our Story', 'Journal', 'Contact'] as const

export function ExtraordinaryWebsite() {
  const rootRef = useRef<HTMLDivElement>(null)
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    e.preventDefault()
  }

  useEffect(() => {
    if (!rootRef.current) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          transitionTo('final')
        },
      })

      if (reducedMotion) {
        tl.fromTo(
          '.extra-reveal',
          { opacity: 0 },
          { opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power2.out' }
        )
        return
      }

      tl.fromTo(
        '.extra-lamp-wrap',
        { opacity: 0, x: 40, y: 24, scale: 0.94 },
        { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.25, ease: 'power3.out' }
      )
        .fromTo(
          '.extra-navbar',
          { opacity: 0, y: -14 },
          { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' },
          '-=0.95'
        )
        .fromTo(
          '.extra-label',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          '-=0.75'
        )
        .fromTo(
          '.extra-headline-line',
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.1, ease: 'power4.out', stagger: 0.12 },
          '-=0.55'
        )
        .fromTo(
          '.extra-description',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' },
          '-=0.55'
        )
        .fromTo(
          '.extra-cta',
          { opacity: 0, y: 14, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: 'power3.out' },
          '-=0.5'
        )
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [transitionTo, reducedMotion])

  return (
    <div
      ref={rootRef}
      data-extraordinary-website
      className="fixed inset-0 z-10 flex flex-col justify-between overflow-hidden text-[#F2E5D2] pointer-events-none"
    >
      {/* Extraordinary Integrated Navbar */}
      <header className="extra-navbar extra-reveal opacity-0 relative z-20 w-full pointer-events-auto">
        <nav
          aria-label="Primary navigation"
          className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-16 md:h-24 flex items-center justify-between"
        >
          <a
            href="#auren"
            onClick={handleNavClick}
            className="inline-flex items-center gap-3 text-xs sm:text-sm font-semibold tracking-[0.38em] uppercase text-[#F2E5D2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[#E7B775] shadow-[0_0_10px_#E7B775]"
            />
            <span>AUREN</span>
          </a>

          <div className="flex items-center gap-7 lg:gap-11">
            <ul className="hidden md:flex items-center gap-8 lg:gap-10 text-[13px] font-normal tracking-[0.06em] text-[#F2E5D2]/72">
              {NAV_ITEMS.map((item) => (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={handleNavClick}
                    className="hover:text-[#F2E5D2] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>

            <a
              href="#bag"
              onClick={handleNavClick}
              className="text-[12px] sm:text-[13px] font-medium tracking-[0.12em] uppercase text-[#E7B775] hover:text-[#F2E5D2] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              Bag
            </a>
          </div>
        </nav>
      </header>

      {/* Extraordinary Spatial Hero — Lamp anchors lower-left; light & typography define the space */}
      <section
        aria-label="Auren Table Lamp — Light as Space"
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 flex flex-col-reverse md:flex-row items-start md:items-center justify-between pt-4 sm:pt-8 md:pt-0 pb-4 md:pb-8"
      >
        {/* Lower-left: 2.5D Auren Table Lamp as the physical source of illumination */}
        <div className="extra-lamp-wrap extra-reveal opacity-0 relative w-full md:w-[42%] flex justify-center md:justify-start items-end self-end pb-[2vh] md:pb-[5vh]">
          <AurenLamp
            className="w-[200px] sm:w-[250px] md:w-[340px] lg:w-[400px] aspect-[420/520]"
            glowIntensity={1.45}
          />
        </div>

        {/* Center-right: Typography integrated into the illuminated architectural space */}
        <div className="w-full md:w-[54%] lg:w-[52%] max-w-2xl md:pl-6 lg:pl-10 relative z-20">
          <p className="extra-label extra-reveal opacity-0 inline-flex items-center gap-3 text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-[#E7B775] mb-3.5 md:mb-6">
            <span aria-hidden="true" className="w-7 h-px bg-[#E7B775]/60" />
            <span>Auren Table Lamp</span>
          </p>

          <h1 className="font-serif text-[clamp(2.75rem,6.1vw,5.65rem)] leading-[0.94] tracking-[-0.02em] text-[#F2E5D2] mb-4 md:mb-8">
            <span className="block overflow-hidden pb-1">
              <span className="extra-headline-line extra-reveal opacity-0 block">
                Give the moment
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="extra-headline-line extra-reveal opacity-0 block italic text-[#F5DFC2]">
                its own light.
              </span>
            </span>
          </h1>

          <p className="extra-description extra-reveal opacity-0 text-sm sm:text-base md:text-[17px] leading-[1.7] text-[#F2E5D2]/82 max-w-lg mb-6 md:mb-10">
            Auren Table Lamp brings warm, comfortable illumination to the spaces you call home,
            helping everyday surroundings feel more welcoming.
          </p>

          <div className="extra-cta extra-reveal opacity-0 pointer-events-auto">
            <button
              type="button"
              onClick={handleNavClick}
              className="group inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-[#F2E5D2] text-[#29231F] text-xs sm:text-[13px] font-semibold tracking-[0.12em] uppercase hover:bg-[#E7B775] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              <span>Shop the lamp</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
