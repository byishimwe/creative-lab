import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const title = __TITLE_JS__

export default function App() {
  const stage = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!stage.current || !word.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const context = gsap.context(() => {
      gsap.fromTo(word.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out' })
    }, stage)

    return () => context.revert()
  }, [])

  const replay = () => {
    if (!word.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(word.current, { scale: 0.94 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.55)', overwrite: true })
  }

  return (
    <main ref={stage} className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#e9e5df] px-6 text-[#202020]">
      <p className="absolute left-7 top-7 font-mono text-[10px] uppercase tracking-[.23em] opacity-50">CREATIVE LAB / DOM STUDY</p>
      <div className="text-center">
        <h1 ref={word} className="max-w-5xl text-balance text-[clamp(3rem,10vw,9rem)] leading-[.92] font-medium tracking-[-.09em]">{title}</h1>
        <p className="mx-auto mt-8 max-w-sm text-sm leading-relaxed opacity-60">Starter interaction. Replace the composition and choreography with your own concept before publishing.</p>
      </div>
      <button onClick={replay} className="absolute bottom-10 rounded-full border border-black/25 px-5 py-3 text-xs uppercase tracking-[.14em] transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4" type="button">Replay motion</button>
    </main>
  )
}
