/**
 * ExtraordinaryWebsite — Moments 09 (Revelation) & 10 (Final State)
 *
 * Creative territory: Light as Space (2D/2.5D Architectural Presentation).
 *
 * - Full-viewport photorealistic Light as Space composition (`extraordinary-lamp-hero.jpg`)
 *   featuring the flagship Auren Table Lamp as the primary focus
 * - Restrained top navigation (`Auren`, `Products` dropdown with 4 art-directed Light as Space
 *   product cards, `About`, `Journal`, `Support`, cart icon)
 * - Left-aligned editorial typography (`Auren Table Lamp` + `50% Off`, `"Give the moment its own light."`,
 *   supporting copy, and two rounded pill CTAs: `Shop the Lamp` + `Learn More`)
 * - Subtle ambient luminous breathing (image remains static on cursor move)
 */

import { useEffect, useRef, type MouseEvent, type MutableRefObject } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import extraordinaryLampHero from '../assets/extraordinary-lamp-hero.jpg'

const NAV_ITEMS = ['Products', 'About', 'Journal', 'Support'] as const

interface ExtraordinaryWebsiteProps {
  /** Scroll-driven reveal progress (0..1) during Act 06 assembly */
  revealProgressRef?: MutableRefObject<number>
}

export function ExtraordinaryWebsite({ revealProgressRef }: ExtraordinaryWebsiteProps = {}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const ambientHaloRef = useRef<HTMLDivElement>(null)
  const lightSweepRef = useRef<HTMLDivElement>(null)

  const enterOutro = useExperienceStore((s) => s.enterOutro)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    e.preventDefault()
  }

  const handleCtaClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    if (reducedMotion || !rootRef.current) {
      enterOutro()
      return
    }
    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.45,
      ease: 'power2.inOut',
      onComplete: () => {
        enterOutro()
      },
    })
  }

  // 1. Coordinated reveal choreography mirroring Monologue Two's fragment order:
  //    Light Field -> Lamp & Space Hero -> Navbar -> Label & Headline -> Description, CTAs & Rating
  useEffect(() => {
    if (!rootRef.current) return
    let rafId = 0

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: Boolean(revealProgressRef) })

      if (reducedMotion) {
        tl.fromTo(
          '.extra-vignette',
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' },
          0
        ).fromTo(
          '.extra-reveal',
          { opacity: 0 },
          { opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power2.out' },
          0
        )
      } else {
        // Light-outward order: illuminated room + headline & warm amber accents first,
        // followed by description, Learn More / rating, and top Auren navbar.
        tl.fromTo(
          '.extra-vignette',
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' },
          0
        )
          .fromTo(
            '.extra-light-field',
            { opacity: 0 },
            { opacity: 1, duration: 1.2, ease: 'power2.out' },
            0
          )
          .fromTo(
            '.extra-hero-photo img',
            { filter: 'brightness(1)' },
            { filter: 'brightness(1.07)', duration: 1.2, ease: 'power2.out' },
            0
          )
          .fromTo(
            '.extra-headline-line',
            { opacity: 0, y: 12, filter: 'blur(4px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', stagger: 0.1 },
            0.1
          )
          .fromTo(
            '.extra-label',
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
            0.12
          )
          .fromTo(
            '.extra-cta',
            { opacity: 0, y: 10, scale: 0.975 },
            { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power3.out' },
            0.22
          )
          .fromTo(
            '.extra-description',
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
            0.3
          )
          .fromTo(
            '.extra-navbar',
            { opacity: 0, y: -10 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
            0.38
          )
      }

      if (revealProgressRef) {
        let current = revealProgressRef.current
        tl.progress(current)
        const sync = () => {
          const target = revealProgressRef.current
          if (reducedMotion) {
            current = target
          } else {
            current += (target - current) * 0.16
          }
          tl.progress(Math.max(0, Math.min(1, current)))
          rafId = window.requestAnimationFrame(sync)
        }
        rafId = window.requestAnimationFrame(sync)
      }
    }, rootRef)

    return () => {
      window.cancelAnimationFrame(rafId)
      ctx.revert()
    }
  }, [revealProgressRef, reducedMotion])

  // 2. Light-as-Space environmental illumination & restrained pointer-driven light field
  // (The flagship lamp photo remains completely static; only layered light responds.)
  useEffect(() => {
    if (reducedMotion) return

    let rafId = 0
    const start = performance.now()
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1
      targetX = nx
      targetY = ny
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000
      const breath = Math.sin(elapsed * 0.7) * 0.045

      currentX += (targetX - currentX) * 0.045
      currentY += (targetY - currentY) * 0.045

      if (ambientHaloRef.current) {
        ambientHaloRef.current.style.opacity = `${(0.76 + breath * 1.5).toFixed(3)}`
        ambientHaloRef.current.style.transform = `translate3d(${(currentX * 14).toFixed(2)}px, ${(currentY * 10).toFixed(2)}px, 0)`
      }

      if (lightSweepRef.current) {
        lightSweepRef.current.style.opacity = `${(0.58 - breath * 0.9).toFixed(3)}`
        lightSweepRef.current.style.transform = `translate3d(${(currentX * 22).toFixed(2)}px, ${(currentY * 14).toFixed(2)}px, 0)`
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.cancelAnimationFrame(rafId)
    }
  }, [reducedMotion])

  return (
    <div
      ref={rootRef}
      data-extraordinary-website
      className="fixed inset-0 z-10 flex flex-col justify-between overflow-hidden bg-[#14100D] text-[#F2E5D2] pointer-events-none"
    >
      {/* === PHOTOREALISTIC LIGHT AS SPACE STAGE === */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="extra-hero-photo absolute left-0 right-0 bottom-0 h-[46vh] md:inset-0 md:h-auto">
          <img
            src={extraordinaryLampHero}
            alt=""
            className="w-full h-full object-cover object-[76%_82%] md:object-[72%_66%]"
          />
        </div>

        {/* Layered Light-as-Space illumination aligned with the lamp & arch */}
        <div className="extra-light-field extra-reveal opacity-0 absolute inset-0 pointer-events-none">
          <div
            ref={lightSweepRef}
            className="absolute right-[-6%] md:right-[2%] bottom-[-4%] md:top-[8%] w-[96vw] md:w-[62vw] aspect-square rounded-full mix-blend-screen pointer-events-none will-change-transform"
            style={{
              background:
                'radial-gradient(ellipse at 54% 48%, rgba(231, 183, 117, 0.14) 0%, rgba(164, 102, 46, 0.06) 46%, rgba(18, 14, 11, 0) 74%)',
              filter: 'blur(42px)',
            }}
          />
          <div
            ref={ambientHaloRef}
            className="absolute right-[4%] md:right-[10%] bottom-[8%] md:top-[20%] w-[78vw] md:w-[44vw] aspect-square rounded-full mix-blend-screen pointer-events-none will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(235, 182, 112, 0.22) 0%, rgba(178, 116, 58, 0.08) 44%, rgba(18, 14, 11, 0) 72%)',
              filter: 'blur(26px)',
            }}
          />
        </div>

        {/* Readability vignette: ultra-subtle espresso on left (desktop) & top (mobile) */}
        <div
          className="extra-vignette opacity-0 hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(94deg, rgba(16, 12, 9, 0.16) 0%, rgba(16, 12, 9, 0.08) 34%, rgba(16, 12, 9, 0) 60%)',
          }}
        />
        <div
          className="extra-vignette opacity-0 md:hidden absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #14100D 0%, #14100D 52%, rgba(20, 16, 13, 0.55) 60%, rgba(20, 16, 13, 0) 74%)',
          }}
        />
      </div>

      {/* === A. NAVIGATION LAYER === */}
      <header className="extra-navbar extra-reveal opacity-0 relative z-30 w-full pointer-events-auto">
        <nav
          aria-label="Primary navigation"
          className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 h-16 md:h-20 flex items-center justify-between"
        >
          <a
            href="#auren"
            onClick={handleNavClick}
            className="auren-wordmark text-[22px] sm:text-[25px] text-[#F2E5D2] hover:text-[#E7B775] focus-visible:text-[#E7B775] transition-colors duration-[280ms] ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
          >
            Auren
          </a>

          <div className="flex items-center gap-6 sm:gap-8 lg:gap-10">
            <ul className="flex items-center gap-5 sm:gap-8 lg:gap-10 font-medium">
              {NAV_ITEMS.map((item) => (
                <li key={item} className={item === 'Products' ? '' : 'hidden md:block'}>
                  <a
                    href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                    data-label={item}
                    onClick={handleNavClick}
                    className="extra-nav-link py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>

            <a
              href="#cart"
              aria-label="Shopping cart"
              onClick={handleNavClick}
              className="p-1.5 text-[#F2E5D2]/85 hover:text-[#E7B775] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="20" r="1.25" />
                <circle cx="17" cy="20" r="1.25" />
                <path d="M2.5 3.5h2.7l2.2 11.2a1.5 1.5 0 0 0 1.48 1.2h8.6a1.5 1.5 0 0 0 1.45-1.12L20.5 7.5H6.2" />
              </svg>
            </a>
          </div>
        </nav>
      </header>

      {/* === B. CONTENT LAYER (Flagship Auren Table Lamp Hero — Restored) === */}
      <section
        aria-label="Auren Table Lamp — Light as Space"
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 flex items-start md:items-center pt-2 sm:pt-8 md:pt-0 pb-6 sm:pb-10"
      >
        <div className="w-full md:w-[50%] lg:w-[46%] max-w-[540px] relative z-20">
          <div className="extra-label extra-reveal opacity-0 inline-flex flex-wrap items-center gap-2 mb-3 sm:mb-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E7B775]/28 text-[11px] sm:text-xs font-medium tracking-[0.04em] text-[#E7B775]">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E7B775]" />
              <span>Auren Table Lamp</span>
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E7B775] text-[#1C140F] text-[11px] sm:text-xs font-semibold tracking-[0.03em]">
              50% Off
            </span>
          </div>

          <h1 className="font-serif text-[clamp(2.35rem,5.7vw,5.25rem)] leading-[0.95] tracking-[-0.02em] text-[#F2E5D2] mb-3 sm:mb-6">
            <span className="block overflow-hidden pb-0.5">
              <span className="extra-headline-line extra-reveal opacity-0 block">
                Give the moment
              </span>
            </span>
            <span className="block overflow-hidden pb-1.5">
              <span className="extra-headline-line extra-reveal opacity-0 block italic text-[#F4D9B4]">
                its own light.
              </span>
            </span>
          </h1>

          <p className="extra-description extra-reveal opacity-0 text-[13px] sm:text-[15.5px] md:text-[17px] leading-[1.6] sm:leading-[1.65] text-[#F2E5D2]/82 max-w-[44ch] mb-4 sm:mb-8">
            Auren Table Lamp brings warm, comfortable illumination to the spaces you call home,
            helping everyday surroundings feel more welcoming.
          </p>

          <div className="extra-cta extra-reveal opacity-0 flex flex-wrap items-center gap-2.5 sm:gap-3 pointer-events-auto">
            <button
              type="button"
              onClick={handleCtaClick}
              className="group relative overflow-hidden inline-flex items-center gap-2.5 px-5 py-2.5 sm:px-7 sm:py-3.5 rounded-full bg-[#E7B775] text-[#1C140F] text-[12.5px] sm:text-[13px] font-semibold tracking-[0.03em] transition-transform duration-300 ease-out hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />
              <span className="relative">Shop the Lamp</span>
            </button>

            <button
              type="button"
              onClick={handleCtaClick}
              className="group relative overflow-hidden inline-flex items-center px-5 py-2.5 sm:px-6 sm:py-3.5 rounded-full border border-[#E7B775] text-[#E7B775] text-[12.5px] sm:text-[13px] font-medium tracking-[0.02em] transition-transform duration-300 ease-out hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#E7B775]/20 to-transparent"
              />
              <span className="relative">Learn More</span>
            </button>
          </div>

          {/* Restrained Social Proof */}
          <div className="extra-cta extra-reveal opacity-0 mt-5 sm:mt-7 pt-3.5 sm:pt-4 border-t border-[#F2E5D2]/12 flex items-center text-[12px] text-[#F2E5D2]/65 max-w-[32ch]">
            <div className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-[#E7B775]">
                {[0, 1, 2, 3].map((idx) => (
                  <svg key={idx} width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.4z" />
                  </svg>
                ))}
                <svg width="12" height="12" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="extra-star-70" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="70%" stopColor="#E7B775" />
                      <stop offset="70%" stopColor="#F2E5D2" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>
                  <path
                    fill="url(#extra-star-70)"
                    d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.4z"
                  />
                </svg>
              </span>
              <span className="font-medium text-[#F2E5D2]">4.7</span>
              <span>Customer Rating</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
