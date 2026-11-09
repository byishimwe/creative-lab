import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'

export default function SceneLighting() {
  const flameLightRef = useRef<THREE.PointLight>(null)
  const finaleLightRef = useRef<THREE.PointLight>(null)
  const ambientLightRef = useRef<THREE.AmbientLight>(null)

  const currentIntensity = useRef(0)
  const finaleIntensity = useRef(0)

  useFrame((_, delta) => {
    const state = experienceStore.getState()

    // 1. Flame PointLight
    if (flameLightRef.current) {
      flameLightRef.current.position.set(...state.flamePosition)

      let targetIntensity = 0
      if (state.phase === 'IGNITING') {
        targetIntensity = 5.2 // Sudden ignition burst!
      } else if (state.phase === 'BURNING') {
        const flicker = 1.0 + Math.sin(performance.now() * 0.015) * 0.08 + Math.cos(performance.now() * 0.024) * 0.05
        targetIntensity = 2.8 * flicker
      } else if (state.phase === 'EXTINGUISHING') {
        targetIntensity = 0.2
      }

      const lerpSpeed = state.phase === 'IGNITING' ? 16 : 8
      currentIntensity.current += (targetIntensity - currentIntensity.current) * (delta * lerpSpeed)
      flameLightRef.current.intensity = currentIntensity.current
    }

    // 2. Finale Ambient / Fill Light
    if (finaleLightRef.current) {
      const isFinale = state.phase === 'FINAL_REVEAL' || state.phase === 'COMPLETE'
      const targetFinale = isFinale ? 1.8 : 0
      finaleIntensity.current += (targetFinale - finaleIntensity.current) * (delta * 0.8)
      finaleLightRef.current.intensity = finaleIntensity.current
    }

    // 3. Ambient Tone
    if (ambientLightRef.current) {
      const isFinale = state.phase === 'FINAL_REVEAL' || state.phase === 'COMPLETE'
      ambientLightRef.current.intensity = isFinale ? 0.45 : 0.14
    }
  })

  return (
    <>
      {/* Deep baseline darkness */}
      <ambientLight ref={ambientLightRef} color="#2a1e16" intensity={0.14} />

      {/* Warm moving flame light */}
      <pointLight
        ref={flameLightRef}
        color="#ffaa44"
        intensity={0}
        distance={4.2}
        decay={2.0}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.001}
      />

      {/* Gentle museum fill light for the finale */}
      <pointLight
        ref={finaleLightRef}
        position={[0.35, 0.05, 1.8]}
        color="#fce2b8"
        intensity={0}
        distance={5.0}
        decay={1.8}
      />
    </>
  )
}
