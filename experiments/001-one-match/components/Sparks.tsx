import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'
import { soundEngine } from '../effects/audioManager'

const MAX_SPARKS = 80

interface SparkData {
  active: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  life: number
  maxLife: number
}

// Global spark pool
const sparksPool: SparkData[] = Array.from({ length: MAX_SPARKS }, () => ({
  active: false,
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  life: 0,
  maxLife: 0.4,
}))

export function emitSparkBurst(origin: THREE.Vector3, count = 12, speed = 1.2) {
  let emitted = 0
  for (let i = 0; i < MAX_SPARKS && emitted < count; i++) {
    const s = sparksPool[i]
    if (!s.active) {
      s.active = true
      s.x = origin.x + (Math.random() - 0.5) * 0.04
      s.y = origin.y + (Math.random() - 0.5) * 0.04
      s.z = origin.z + (Math.random() - 0.5) * 0.04

      // Directional burst with slight upward bias
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.5
      const spd = speed * (0.6 + Math.random() * 0.8)

      s.vx = Math.cos(theta) * Math.sin(phi) * spd
      s.vy = Math.sin(theta) * Math.sin(phi) * spd + 0.3
      s.vz = Math.cos(phi) * spd + 0.2

      s.life = 0
      s.maxLife = 0.25 + Math.random() * 0.35
      emitted++
    }
  }
}

export default function Sparks() {
  const pointsRef = useRef<THREE.Points>(null)
  const lastPhaseRef = useRef<string>('ARRIVAL')

  const positions = useRef(new Float32Array(MAX_SPARKS * 3))
  const colors = useRef(new Float32Array(MAX_SPARKS * 3))

  // Watch for IGNITING phase to trigger energetic ignition burst
  useEffect(() => {
    return experienceStore.subscribe(() => {
      const state = experienceStore.getState()
      if (state.phase === 'IGNITING' && lastPhaseRef.current !== 'IGNITING') {
        const origin = new THREE.Vector3(...state.flamePosition)
        emitSparkBurst(origin, 28, 1.8)
        soundEngine.playIgnition()
      }
      lastPhaseRef.current = state.phase
    })
  }, [])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    const posArr = positions.current
    const colArr = colors.current

    let anyActive = false

    for (let i = 0; i < MAX_SPARKS; i++) {
      const s = sparksPool[i]
      const idx = i * 3

      if (s.active) {
        anyActive = true
        s.life += delta
        if (s.life >= s.maxLife) {
          s.active = false
          posArr[idx + 2] = -9999
          continue
        }

        // Physics: velocity, gravity, drag
        s.x += s.vx * delta
        s.y += s.vy * delta
        s.z += s.vz * delta
        s.vy -= 1.8 * delta // gravity
        s.vx *= 0.94 // air resistance
        s.vy *= 0.94
        s.vz *= 0.94

        posArr[idx] = s.x
        posArr[idx + 1] = s.y
        posArr[idx + 2] = s.z

        // Color fades from incandescent yellow-white to red-orange
        const t = s.life / s.maxLife
        colArr[idx] = 1.0 // R
        colArr[idx + 1] = Math.max(0, 0.95 - t * 0.75) // G
        colArr[idx + 2] = Math.max(0, 0.6 - t * 0.6) // B
      } else {
        posArr[idx + 2] = -9999
      }
    }

    if (pointsRef.current.geometry.attributes.position) {
      pointsRef.current.geometry.attributes.position.needsUpdate = anyActive
    }
    if (pointsRef.current.geometry.attributes.color) {
      pointsRef.current.geometry.attributes.color.needsUpdate = anyActive
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.current, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors.current, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.038}
        vertexColors
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}
