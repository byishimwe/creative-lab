import { Suspense, useCallback, useRef } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'
import OverlayUI from './components/OverlayUI'

export default function App() {
  const targetWorldPosRef = useRef(new THREE.Vector3(-1.3, -0.6, 0.25))

  const handleKeyboardMove = useCallback((dx: number, dy: number) => {
    targetWorldPosRef.current.x = THREE.MathUtils.clamp(
      targetWorldPosRef.current.x + dx,
      -1.8,
      1.8
    )
    targetWorldPosRef.current.y = THREE.MathUtils.clamp(
      targetWorldPosRef.current.y + dy,
      -1.4,
      1.4
    )
  }, [])

  return (
    <main className="relative w-screen h-dvh min-h-[400px] overflow-hidden bg-[#080706] text-[#eedec5] select-none">
      {/* 3D WebGL Canvas Layer */}
      <div className="absolute inset-0 z-0">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{
            position: [0.08, -0.15, 4.2],
            fov: 42,
            up: [0, 1, 0],
          }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
        >
          <Suspense fallback={null}>
            <Scene targetWorldPosRef={targetWorldPosRef} />
          </Suspense>
        </Canvas>
      </div>

      {/* Atmospheric Vignette & Film Texture Overlay */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,5,4,0.75)_100%)]" />

      {/* Interactive DOM Typography & Controls */}
      <OverlayUI onKeyboardMove={handleKeyboardMove} />
    </main>
  )
}
