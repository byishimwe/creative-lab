/**
 * ConventionalWebsite — Moments 04, 05, 06, 07, and Breaking (08)
 *
 * Credible, restrained commercial AUREN product website:
 * - Top header: `Auren` wordmark, `Products`, `About`, `Journal`, `Support`, `Bag (0)`
 * - Split hero: editorial copy, CTAs, and restrained product/social-proof metadata on the left;
 *   dedicated warm studio product frame featuring the dome-shaped Auren Table Lamp on the right
 * - Warm-neutral surface (#F5F1EA), no full-page background image
 * - Remains mounted through `breaking` so the 2.5D spatial collapse and
 *   transition into Light as Space stay continuous.
 */

import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import gsap from 'gsap'
import { distortionEngine } from '../distortionEngine'
import { useExperienceStore } from '../experienceStore'
import ordinaryLampHero from '../assets/ordinary-lamp-hero.jpg'

interface DistortNode {
  el: HTMLElement
  ghost?: HTMLElement | null
  ax: number
  ay: number
  weight: number
  planeSign: number
}

const NAV_ITEMS = ['Products', 'About', 'Journal', 'Support'] as const
const PRODUCT_LINKS = ['Table Lamp', 'Floor Lamp', 'Pendant', 'Wall Light'] as const

export function ConventionalWebsite() {
  const rootRef = useRef<HTMLDivElement>(null)
  const productsMenuRef = useRef<HTMLLIElement>(null)
  const openedByClickRef = useRef(false)
  const mobileMenuId = useId()
  const productsMenuId = useId()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)

  const currentState = useExperienceStore((s) => s.currentState)
  const transitionTo = useExperienceStore((s) => s.transitionTo)
  const config = useExperienceStore((s) => s.config)
  const reducedMotion = useExperienceStore((s) => s.reducedMotion)

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    e.preventDefault()
    setMobileMenuOpen(false)
    setProductsOpen(false)
    openedByClickRef.current = false
  }

  // Close menus on outside click or Escape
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

  // Close menus if distortion or breaking begins
  useEffect(() => {
    if (currentState === 'distortion' || currentState === 'breaking') {
      setMobileMenuOpen(false)
      setProductsOpen(false)
    }
  }, [currentState])
  useEffect(() => {
    if (currentState === 'distortion' || currentState === 'breaking') {
      setMobileMenuOpen(false)
    }
  }, [currentState])

  // 1. Restrained conventional website entrance -> genuine stillness -> distortion enabled
  useEffect(() => {
    if (!rootRef.current) return
    let stillnessTimer: number | undefined

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          transitionTo('stillness')
          stillnessTimer = window.setTimeout(() => {
            transitionTo('distortion')
          }, config.stillnessDuration)
        },
      })

      if (reducedMotion) {
        tl.fromTo(
          '.conv-reveal',
          { opacity: 0 },
          { opacity: 1, duration: 0.4, stagger: 0.05 }
        )
        return
      }

      tl.fromTo(
        '.conv-navbar',
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.52, ease: 'power2.out' }
      )
        .fromTo(
          '.conv-lamp-wrap',
          { opacity: 0, y: 14, scale: 0.985 },
          { opacity: 1, y: 0, scale: 1, duration: 0.78, ease: 'power3.out' },
          '-=0.35'
        )
        .fromTo(
          '.conv-label',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.44, ease: 'power2.out' },
          '-=0.58'
        )
        .fromTo(
          '.conv-headline-line',
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.68, ease: 'power3.out', stagger: 0.07 },
          '-=0.32'
        )
        .fromTo(
          '.conv-description',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          '-=0.38'
        )
        .fromTo(
          '.conv-cta',
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.46, ease: 'power2.out' },
          '-=0.34'
        )
        .fromTo(
          '.conv-meta',
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
          '-=0.28'
        )
    }, rootRef)

    return () => {
      if (stillnessTimer !== undefined) window.clearTimeout(stillnessTimer)
      ctx.revert()
    }
  }, [transitionTo, config.stillnessDuration, reducedMotion])

  // 2. 2.5D structural DOM & lamp layer distortion loop
  useEffect(() => {
    if (currentState !== 'distortion' || !rootRef.current) return

    const root = rootRef.current
    const nodes: DistortNode[] = Array.from(root.querySelectorAll<HTMLElement>('[data-distort-anchor]')).map(
      (el, idx) => {
        const [axStr, ayStr] = (el.dataset.distortAnchor || '0.3,0.5').split(',')
        const weight = Number(el.dataset.distortWeight || '1')
        const ghost = el.querySelector<HTMLElement>('[data-temporal-ghost]')
        return {
          el,
          ghost,
          ax: Number(axStr) || 0.3,
          ay: Number(ayStr) || 0.5,
          weight,
          planeSign: idx % 2 === 0 ? 1 : -1,
        }
      }
    )

    const lampEcho = root.querySelector<HTMLElement>('[data-lamp-echo]')
    const lampShade = root.querySelector<HTMLElement>('[data-lamp-layer="shade"]')
    const lampStem = root.querySelector<HTMLElement>('[data-lamp-layer="stem"]')
    const lampBase = root.querySelector<HTMLElement>('[data-lamp-layer="base"]')
    const lampShadow = root.querySelector<HTMLElement>('[data-lamp-layer="shadow"]')

    let rafId = 0

    const update = () => {
      const global = distortionEngine.smoothedInstability

      for (const node of nodes) {
        const sample = distortionEngine.sample(node.ax, node.ay)
        const localStress = Math.min(1, sample.local * 0.78 + global * 0.52)

        if (reducedMotion) {
          node.el.style.opacity = `${1 - global * 0.28}`
          continue
        }

        if (localStress < 0.015) continue

        const w = node.weight
        const tx = sample.shearX * localStress * 28 * w + node.planeSign * global * 8 * w
        const ty = sample.shearY * localStress * 16 * w
        const tz = node.planeSign * localStress * 34 * w
        const rx = -sample.shearY * localStress * 5.4 * w
        const ry = sample.shearX * localStress * 7.2 * w
        const skewX = sample.shearX * localStress * 2.5 * w

        node.el.style.transform = `perspective(1100px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) skewX(${skewX.toFixed(2)}deg)`

        if (node.ghost) {
          const ghostAlpha = Math.max(0, (localStress - 0.18) * 0.44)
          const gx = -sample.shearX * (10 + localStress * 24)
          const gy = -sample.shearY * (6 + localStress * 14)
          node.ghost.style.opacity = ghostAlpha.toFixed(3)
          node.ghost.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0)`
        }
      }

      if (!reducedMotion) {
        const ls = distortionEngine.sample(0.72, 0.55)
        const stress = Math.min(1, ls.local * 0.8 + global * 0.5)
        if (stress > 0.02) {
          if (lampShade) {
            lampShade.style.transform = `translate3d(${(ls.shearX * stress * 18).toFixed(2)}px, ${(ls.shearY * stress * 8).toFixed(2)}px, ${(stress * 32).toFixed(2)}px) rotateZ(${(ls.shearX * stress * 2.5).toFixed(2)}deg)`
          }
          if (lampStem) {
            lampStem.style.transform = `translate3d(${(-ls.shearX * stress * 9).toFixed(2)}px, 0, ${(stress * 12).toFixed(2)}px)`
          }
          if (lampBase) {
            lampBase.style.transform = `translate3d(${(ls.shearX * stress * 6).toFixed(2)}px, 0, 0)`
          }
          if (lampShadow) {
            lampShadow.style.transform = `translate3d(${(-ls.shearX * stress * 26).toFixed(2)}px, ${(ls.shearY * stress * 10).toFixed(2)}px, 0)`
          }
          if (lampEcho) {
            lampEcho.style.opacity = Math.max(0, (stress - 0.16) * 0.55).toFixed(3)
            lampEcho.style.transform = `translate3d(${(-ls.shearX * (14 + stress * 28)).toFixed(2)}px, ${(-ls.shearY * 12).toFixed(2)}px, -24px)`
          }
        }
      }

      rafId = window.requestAnimationFrame(update)
    }

    rafId = window.requestAnimationFrame(update)
    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [currentState, reducedMotion])

  // 3. Choreographed structural collapse at Breaking Point (Moment 08)
  useEffect(() => {
    if (currentState !== 'breaking' || !rootRef.current) return

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.to(rootRef.current, { opacity: 0, duration: 0.75, ease: 'power2.inOut' })
        return
      }

      const tl = gsap.timeline()
      tl.to('.conv-navbar', {
        y: -48,
        opacity: 0,
        letterSpacing: '0.18em',
        duration: 1.0,
        ease: 'power3.in',
      })
        .to(
          '.conv-label',
          { x: -44, opacity: 0, duration: 0.85, ease: 'power3.in' },
          '-=0.85'
        )
        .to(
          '.conv-headline-wrap',
          {
            x: -64,
            y: -18,
            scale: 0.94,
            opacity: 0,
            filter: 'blur(6px)',
            duration: 1.1,
            ease: 'power4.in',
          },
          '-=0.8'
        )
        .to(
          '.conv-description',
          {
            x: 36,
            y: 22,
            opacity: 0,
            filter: 'blur(4px)',
            duration: 0.9,
            ease: 'power3.in',
          },
          '-=0.9'
        )
        .to(
          '.conv-cta',
          { y: 36, scale: 0.9, opacity: 0, duration: 0.85, ease: 'power3.in' },
          '-=0.82'
        )
        .to(
          '.conv-meta',
          { y: 24, opacity: 0, duration: 0.75, ease: 'power3.in' },
          '-=0.8'
        )
        .to(
          '.conv-lamp-wrap',
          {
            xPercent: -24,
            yPercent: 8,
            scale: 0.92,
            opacity: 0,
            duration: 1.2,
            ease: 'power3.inOut',
          },
          '-=0.95'
        )
        .to(
          rootRef.current,
          {
            opacity: 0,
            duration: 0.45,
            ease: 'power2.inOut',
          },
          '-=0.65'
        )
    }, rootRef)

    return () => {
      ctx.revert()
    }
  }, [currentState, reducedMotion])

  return (
    <div
      ref={rootRef}
      data-conventional-website
      className="fixed inset-0 z-10 flex flex-col justify-between overflow-hidden bg-[#F5F1EA] text-[#221E1A] pointer-events-none"
      style={{
        backgroundImage: 'linear-gradient(180deg, #F7F4EE 0%, #F2EDE4 100%)',
      }}
    >
      {/* Conventional Commercial Header */}
      <header
        data-distort-anchor="0.5,0.06"
        data-distort-weight="0.72"
        className="conv-navbar conv-reveal opacity-0 relative z-20 w-full border-b border-[#221E1A]/10 bg-[#F6F3EC]/90 backdrop-blur-[4px] pointer-events-auto"
      >
        <nav
          aria-label="Primary navigation"
          className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 h-14 sm:h-16 md:h-[72px] flex items-center justify-between gap-4"
        >
          <a
            href="#auren"
            onClick={handleNavClick}
            className="font-serif text-[22px] sm:text-[25px] tracking-[0.02em] text-[#1F1B17] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D5A36]"
          >
            Auren
          </a>

          <ul className="hidden md:flex items-center gap-8 lg:gap-10 text-[13px] font-medium tracking-[0.01em] text-[#4C453D]">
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
                    className="inline-flex items-center gap-1.5 py-1 border-b border-transparent hover:text-[#1F1B17] hover:border-[#1F1B17]/40 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D5A36]"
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

                  {/* Conventional Products Dropdown */}
                  <div
                    id={productsMenuId}
                    role="menu"
                    aria-label="Products"
                    className={`absolute left-0 top-full pt-2.5 w-48 transition-all duration-200 ease-out ${
                      productsOpen
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    <ul className="rounded-[16px] border border-[#221E1A]/12 bg-[#FAF8F3] p-2 space-y-1 shadow-[0_12px_32px_rgba(34,30,26,0.08)]">
                      {PRODUCT_LINKS.map((product) => (
                        <li key={product} role="none">
                          <a
                            role="menuitem"
                            href={`#${product.toLowerCase().replace(/\s+/g, '-')}`}
                            onClick={handleNavClick}
                            className="block rounded-full px-4 py-2 text-[13px] font-medium text-[#4C453D] hover:bg-[#221E1A]/[0.06] hover:text-[#1F1B17] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7D5A36]"
                          >
                            {product}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={handleNavClick}
                    className="py-1 border-b border-transparent hover:text-[#1F1B17] hover:border-[#1F1B17]/40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D5A36]"
                  >
                    {item}
                  </a>
                </li>
              )
            )}
          </ul>

          <div className="flex items-center gap-4">
            <a
              href="#cart"
              aria-label="Shopping cart"
              onClick={handleNavClick}
              className="p-1.5 text-[#221E1A] hover:text-[#6E563B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D5A36]"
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

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileMenuId}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center p-1.5 rounded border border-[#221E1A]/15 text-[#221E1A] hover:bg-[#221E1A]/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5A36]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {mobileMenuOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            id={mobileMenuId}
            className="md:hidden border-t border-[#221E1A]/10 bg-[#F6F3EC] px-5 py-3 space-y-2.5"
          >
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#4C453D]">
              {NAV_ITEMS.map((item) => (
                <li key={item}>
                  <a
                    href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={handleNavClick}
                    className="block py-1 hover:text-[#1F1B17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D5A36]"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-[#221E1A]/8 text-[12px] text-[#6A5F53]">
              {PRODUCT_LINKS.map((product) => (
                <li key={product}>
                  <a
                    href={`#${product.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={handleNavClick}
                    className="block py-0.5 hover:text-[#1F1B17]"
                  >
                    {product}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {/* Split Hero: Left Editorial & Commercial Content / Right Dome Lamp Studio Presentation */}
      <section
        aria-label="Auren Table Lamp"
        className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 grid grid-cols-1 md:grid-cols-12 items-center gap-5 sm:gap-7 md:gap-10 lg:gap-14 py-4 sm:py-6 md:py-8"
      >
        {/* Left: Editorial Copy, CTAs, and Product/Credibility Details */}
        <div className="md:col-span-6 lg:col-span-6 flex flex-col justify-center max-w-[540px] relative z-20">
          <div
            data-distort-anchor="0.22,0.28"
            data-distort-weight="0.95"
            className="conv-label conv-reveal opacity-0 inline-flex flex-wrap items-center gap-2 mb-3 sm:mb-4"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#221E1A]/20 text-[11px] sm:text-xs font-medium tracking-[0.04em] text-[#5C5247]">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#8C6239]" />
              <span>Auren Table Lamp</span>
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#8C6239] text-[#F7F4EE] text-[11px] sm:text-xs font-semibold tracking-[0.03em]">
              50% Off
            </span>
          </div>

          <div
            data-distort-anchor="0.28,0.42"
            data-distort-weight="1.15"
            className="conv-headline-wrap relative mb-3 sm:mb-5"
          >
            <h1 className="font-serif text-[clamp(2.25rem,4.7vw,4.35rem)] leading-[0.98] tracking-[-0.02em] text-[#1F1B17]">
              <span className="block overflow-hidden pb-0.5">
                <span className="conv-headline-line conv-reveal opacity-0 block">
                  A little more light
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="conv-headline-line conv-reveal opacity-0 block">
                  for everyday living.
                </span>
              </span>
            </h1>

            <div
              data-temporal-ghost
              aria-hidden="true"
              className="opacity-0 pointer-events-none absolute inset-0 font-serif text-[clamp(2.25rem,4.7vw,4.35rem)] leading-[0.98] tracking-[-0.02em] text-[#9A7142]/40 select-none"
            >
              <span className="block pb-0.5">A little more light</span>
              <span className="block pb-1">for everyday living.</span>
            </div>
          </div>

          <p
            data-distort-anchor="0.26,0.56"
            data-distort-weight="1.0"
            className="conv-description conv-reveal opacity-0 text-[13.5px] sm:text-[15px] md:text-[16px] leading-[1.6] text-[#574E44] max-w-[44ch] mb-4 sm:mb-7"
          >
            Auren brings warm, comfortable illumination to bedside tables, living spaces, and the
            corners where everyday moments happen.
          </p>

          <div
            data-distort-anchor="0.22,0.68"
            data-distort-weight="1.05"
            className="conv-cta conv-reveal opacity-0 relative flex flex-wrap items-center gap-3 pointer-events-auto"
          >
            <button
              type="button"
              onClick={handleNavClick}
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#221E1A] text-[#F7F4EE] text-[13px] font-medium tracking-[0.03em] hover:bg-[#3A332C] active:scale-[0.985] transition-[background-color,transform] duration-200 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D5A36]"
            >
              <span>Shop the Lamp</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 ease-out group-hover:translate-x-1"
              >
                →
              </span>
            </button>

            <button
              type="button"
              onClick={handleNavClick}
              className="inline-flex items-center px-5 py-3 rounded-full border border-[#221E1A]/22 text-[#221E1A] text-[13px] font-medium tracking-[0.02em] hover:border-[#221E1A]/55 hover:bg-[#221E1A]/[0.04] active:scale-[0.985] transition-[background-color,border-color,transform] duration-200 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7D5A36]"
            >
              Learn More
            </button>

            <div
              data-temporal-ghost
              aria-hidden="true"
              className="opacity-0 pointer-events-none absolute inset-0 rounded-full border border-[#8C6239]/45"
            />
          </div>

          {/* Restrained Social Proof */}
          <div
            data-distort-anchor="0.24,0.82"
            data-distort-weight="0.88"
            className="conv-meta conv-reveal opacity-0 mt-4 sm:mt-7 pt-3.5 sm:pt-4 border-t border-[#221E1A]/10 flex items-center text-[12px] text-[#6A5F53]"
          >
            <div className="inline-flex items-center gap-1.5 text-[12px] text-[#5C5247]">
              <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-[#8C6239]">
                {[0, 1, 2, 3].map((idx) => (
                  <svg key={idx} width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.4z" />
                  </svg>
                ))}
                <svg width="12" height="12" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="star-70" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="70%" stopColor="#8C6239" />
                      <stop offset="70%" stopColor="#221E1A" stopOpacity="0.18" />
                    </linearGradient>
                  </defs>
                  <path
                    fill="url(#star-70)"
                    d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.4z"
                  />
                </svg>
              </span>
              <span className="font-medium text-[#221E1A]">4.7</span>
              <span>Customer Rating</span>
            </div>
          </div>
        </div>

        {/* Right: Dedicated Product Presentation Frame (Photorealistic Auren Lamp) */}
        <div
          data-distort-anchor="0.74,0.54"
          data-distort-weight="1.1"
          className="conv-lamp-wrap conv-reveal opacity-0 md:col-span-6 lg:col-span-6 flex justify-center md:justify-end items-center w-full"
        >
          <div className="relative w-full max-w-[360px] sm:max-w-[420px] md:max-w-[540px] aspect-[5/4] md:aspect-[4/4.2] max-h-[34vh] sm:max-h-[38vh] md:max-h-[68vh] overflow-hidden rounded-[4px] border border-[#221E1A]/10">
            <img
              src={ordinaryLampHero}
              alt="Auren Table Lamp on a wooden side table"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
