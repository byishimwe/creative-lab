import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'

const title = __TITLE_JS__

export default function App() {
  const [active, setActive] = useState(false)

  return (
    <main className="relative h-dvh min-h-[400px] overflow-hidden bg-[#151718] text-[#f0f0ec]">
      <div className="absolute inset-0">
        <Canvas dpr={[1, 1.8]} camera={{ position: [0, 0, 5], fov: 42 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <Suspense fallback={null}><Scene active={active} /></Suspense>
        </Canvas>
      </div>
      {/* The wrapper allows pointer gestures to reach the WebGL canvas.
          Only the actual interactive DOM children catch pointer input. */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-6 sm:p-10">
        <header>
          <p className="font-mono text-[10px] uppercase tracking-[.2em] text-white/50">CREATIVE LAB / HYBRID STUDY</p>
          <h1 className="mt-4 max-w-[80vw] text-[clamp(2rem,5vw,4.5rem)] font-medium leading-none tracking-[-.07em]">{title}</h1>
        </header>
        <div className="flex items-end justify-between gap-6">
          <p className="hidden max-w-xs text-sm leading-relaxed text-white/50 sm:block">DOM interface and 3D scene share React state. Replace this starter composition with your own independent experiment.</p>
          <button type="button" aria-pressed={active} onClick={() => setActive((value) => !value)} className="pointer-events-auto shrink-0 rounded-full border border-white/40 bg-[#151718]/70 px-6 py-3 text-xs tracking-[.1em] transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{active ? 'Reset form' : 'Transform form'} <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </main>
  )
}
