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

import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import gsap from 'gsap'
import { useExperienceStore } from '../experienceStore'
import extraordinaryLampHero from '../assets/extraordinary-lamp-hero.jpg'
import collectionFloorLamp from '../assets/collection-floor-lamp.jpg'
import collectionPendant from '../assets/collection-pendant.jpg'
import collectionWallLight from '../assets/collection-wall-light.jpg'

const NAV_ITEMS = ['Products', 'About', 'Journal', 'Support'] as const

interface CollectionItem {
  id: string
  name: string
  description: string
  image: string
}

const COLLECTION_ITEMS: readonly CollectionItem[] = [
  {
    id: 'table-lamp',
    name: 'Auren Table Lamp',
    description: 'Warm, intimate light for desks, bedside tables, and quiet corners.',
    image: extraordinaryLampHero,
  },
  {
    id: 'floor-lamp',
    name: 'Auren Floor Lamp',
    description: 'Tall, architectural illumination scaled for open living areas.',
    image: collectionFloorLamp,
  },
  {
    id: 'pendant',
    name: 'Auren Pendant',
    description: 'Focused overhead warmth designed for dining tables and gatherings.',
    image: collectionPendant,
  },
  {
    id: 'wall-light',
    name: 'Auren Wall Light',
    description: 'Soft, directional glow that sculpts hallways and vertical surfaces.',
    image: collectionWallLight,
  },
] as const

export function ExtraordinaryWebsite() {
  const rootRef = useRef<HTMLDivElement>(null)
  const ambientHaloRef = useRef<HTMLDivElement>(null)
  const lightSweepRef = useRef<HTMLDivElement>(null)
  const productsMenuRef = useRef<HTMLLIElement>(null)
  const openedByClickRef = useRef(false)
  const productsMenuId = useId()

  const [productsOpen, setProductsOpen] = useState(false)

  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    e.preventDefault()
    setProductsOpen(false)
    openedByClickRef.current = false
  }

  // Close Products dropdown on outside click or Escape
  useEffect(() => {
    if (!productsOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (productsMenuRef.current && !productsMenuRef.current.contains(e.target as Node)) {
        setProductsOpen(false)
        openedByClickRef.current = false
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProductsOpen(false)
        openedByClickRef.current = false
      }
    }
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [productsOpen])

  // 1. Coordinated reveal choreography from Breaking -> Revelation -> Final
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
          { opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power2.out' }
        )
        return
      }

      tl.fromTo(
        '.extra-light-field',
        { opacity: 0 },
        { opacity: 1, duration: 1.5, ease: 'power2.out' }
      )
        .fromTo(
          '.extra-hero-photo',
          { opacity: 0, scale: 1.035 },
          { opacity: 1, scale: 1, duration: 1.45, ease: 'power3.out' },
          '-=1.25'
        )
        .fromTo(
          '.extra-navbar',
          { opacity: 0, y: -12 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          '-=1.05'
        )
        .fromTo(
          '.extra-label',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' },
          '-=0.68'
        )
        .fromTo(
          '.extra-headline-line',
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.0, ease: 'power4.out', stagger: 0.11 },
          '-=0.5'
        )
        .fromTo(
          '.extra-description',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.78, ease: 'power3.out' },
          '-=0.5'
        )
        .fromTo(
          '.extra-cta',
          { opacity: 0, y: 10, scale: 0.975 },
          { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' },
          '-=0.45'
        )
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [transitionTo, reducedMotion])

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
      className="fixed inset-0 z-10 flex flex-col justify-between overflow-hidden bg-[#120E0B] text-[#F2E5D2] pointer-events-none"
    >
      {/* === PHOTOREALISTIC LIGHT AS SPACE STAGE === */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="extra-hero-photo extra-reveal opacity-0 absolute left-0 right-0 bottom-0 h-[50vh] md:inset-0 md:h-auto">
          <img
            src={extraordinaryLampHero}
            alt=""
            className="w-full h-full object-cover object-[76%_70%] md:object-[72%_center]"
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

        {/* Readability vignette: deep espresso on left (desktop) & top (mobile) */}
        <div
          className="hidden md:block absolute inset-0"
          style={{
            background:
              'linear-gradient(94deg, rgba(16, 12, 9, 0.88) 0%, rgba(16, 12, 9, 0.62) 34%, rgba(16, 12, 9, 0.14) 60%, rgba(16, 12, 9, 0.05) 100%)',
          }}
        />
        <div
          className="md:hidden absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(18, 14, 11, 1) 0%, rgba(18, 14, 11, 1) 44%, rgba(18, 14, 11, 0.45) 56%, rgba(18, 14, 11, 0) 70%)',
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
            className="font-serif text-[26px] sm:text-[30px] tracking-[0.02em] text-[#F2E5D2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
          >
            Auren
          </a>

          <div className="flex items-center gap-6 sm:gap-8 lg:gap-10">
            <ul className="flex items-center gap-5 sm:gap-8 lg:gap-10 text-[13px] font-medium tracking-[0.01em] text-[#F2E5D2]/75">
              {NAV_ITEMS.map((item) =>
                item === 'Products' ? (
                  <li
                    key={item}
                    ref={productsMenuRef}
                    className="relative"
                    onMouseEnter={() => {
                      if (!openedByClickRef.current) setProductsOpen(true)
                    }}
                    onMouseLeave={() => {
                      if (!openedByClickRef.current) setProductsOpen(false)
                    }}
                  >
                    <button
                      type="button"
                      aria-expanded={productsOpen}
                      aria-haspopup="menu"
                      aria-controls={productsMenuId}
                      onClick={() => {
                        if (productsOpen && openedByClickRef.current) {
                          openedByClickRef.current = false
                          setProductsOpen(false)
                        } else {
                          openedByClickRef.current = true
                          setProductsOpen(true)
                        }
                      }}
                      className="inline-flex items-center gap-1.5 py-1 border-b border-transparent hover:text-[#F2E5D2] hover:border-[#E7B775]/45 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
                    >
                      <span>Products</span>
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className={`transition-transform duration-200 ${productsOpen ? 'rotate-180' : ''}`}
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>

                    {/* Light as Space Art-Directed Products Dropdown (2x2 Grid directly below Products) */}
                    <div
                      id={productsMenuId}
                      role="menu"
                      aria-label="Auren Lighting Collection"
                      className={`fixed md:absolute left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 top-16 md:top-full md:pt-3 md:w-[440px] transition-all duration-200 ease-out ${
                        productsOpen
                          ? 'opacity-100 translate-y-0 pointer-events-auto'
                          : 'opacity-0 -translate-y-1.5 pointer-events-none'
                      }`}
                    >
                      <div className="rounded-[14px] border border-[#F2E5D2]/12 bg-[#140F0C]/95 backdrop-blur-xl p-3 sm:p-3.5 shadow-[0_32px_80px_rgba(0,0,0,0.75)]">
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                          {COLLECTION_ITEMS.map((product) => (
                            <a
                              key={product.id}
                              role="menuitem"
                              href={`#${product.id}`}
                              onClick={handleNavClick}
                              className="group relative block text-left rounded-[10px] overflow-hidden border border-[#F2E5D2]/12 bg-[#18120E]/88 hover:bg-[#1D1510] transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7B775]"
                            >
                              <div className="h-24 sm:h-28 w-full overflow-hidden bg-[#100C09] border-b border-[#F2E5D2]/8">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                                />
                              </div>

                              <div className="p-2.5 sm:p-3">
                                <div className="flex items-center justify-between gap-2 font-serif text-[14px] sm:text-[15px] leading-tight text-[#F2E5D2] mb-1">
                                  <span>{product.name}</span>
                                  <span
                                    aria-hidden="true"
                                    className="font-sans text-[12px] text-[#F2E5D2]/50 group-hover:text-[#F2E5D2]/90 group-hover:translate-x-0.5 transition-all duration-200"
                                  >
                                    →
                                  </span>
                                </div>
                                <p className="text-[11px] leading-[1.4] text-[#F2E5D2]/68">
                                  {product.description}
                                </p>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </li>
                ) : (
                  <li key={item} className="hidden md:block">
                    <a
                      href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={handleNavClick}
                      className="py-1 border-b border-transparent hover:text-[#F2E5D2] hover:border-[#E7B775]/45 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
                    >
                      {item}
                    </a>
                  </li>
                )
              )}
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
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 flex items-start md:items-center pt-4 sm:pt-8 md:pt-0 pb-10"
      >
        <div className="w-full md:w-[50%] lg:w-[46%] max-w-[540px] relative z-20">
          <div className="extra-label extra-reveal opacity-0 inline-flex flex-wrap items-center gap-2 mb-3.5 sm:mb-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E7B775]/28 text-[11px] sm:text-xs font-medium tracking-[0.04em] text-[#E7B775]">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E7B775]" />
              <span>Auren Table Lamp</span>
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E7B775] text-[#1C140F] text-[11px] sm:text-xs font-semibold tracking-[0.03em]">
              50% Off
            </span>
          </div>

          <h1 className="font-serif text-[clamp(2.45rem,5.7vw,5.25rem)] leading-[0.95] tracking-[-0.02em] text-[#F2E5D2] mb-4 sm:mb-6">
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

          <p className="extra-description extra-reveal opacity-0 text-[13.5px] sm:text-[15.5px] md:text-[17px] leading-[1.65] text-[#F2E5D2]/82 max-w-[44ch] mb-5 sm:mb-8">
            Auren Table Lamp brings warm, comfortable illumination to the spaces you call home,
            helping everyday surroundings feel more welcoming.
          </p>

          <div className="extra-cta extra-reveal opacity-0 flex flex-wrap items-center gap-3 pointer-events-auto">
            <button
              type="button"
              onClick={handleNavClick}
              className="group relative overflow-hidden inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#E7B775] text-[#1C140F] text-[13px] font-semibold tracking-[0.03em] transition-transform duration-300 ease-out hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />
              <span className="relative">Shop the Lamp</span>
              <span
                aria-hidden="true"
                className="relative transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>

            <button
              type="button"
              onClick={handleNavClick}
              className="group relative overflow-hidden inline-flex items-center px-6 py-3.5 rounded-full border border-[#E7B775] text-[#E7B775] text-[13px] font-medium tracking-[0.02em] transition-transform duration-300 ease-out hover:scale-[1.02] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7B775]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#E7B775]/20 to-transparent"
              />
              <span className="relative">Learn More</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
