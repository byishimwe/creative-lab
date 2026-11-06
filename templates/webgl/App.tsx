import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'

const title = __TITLE_JS__

export default function App() {
  return (
    <main className="relative h-dvh min-h-[350px] overflow-hidden bg-[#111215] text-[#eee9df]">
      <div className="absolute inset-0">
        <Canvas dpr={[1, 1.8]} camera={{ position: [0, 0, 5], fov: 40 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
          <Suspense fallback={null}><Scene /></Suspense>
        </Canvas>
      </div>
      <div className="pointer-events-none absolute left-6 top-6 z-10 max-w-[75vw]">
        <span className="font-mono text-[10px] uppercase tracking-[.2em] text-white/50">CREATIVE LAB / WEBGL STUDY</span>
        <h1 className="mt-3 text-2xl font-medium tracking-tight">{title}</h1>
      </div>
      <p className="pointer-events-none absolute bottom-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[.15em] text-white/50">Drag to explore · Starter scene</p>
    </main>
  )
}
