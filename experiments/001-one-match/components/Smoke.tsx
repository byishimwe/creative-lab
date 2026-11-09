import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'
import { soundEngine } from '../effects/audioManager'

const MAX_SMOKE = 32

interface SmokeParticle {
  active: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  size: number
  alpha: number
  life: number
  maxLife: number
}

export default function Smoke() {
  const pointsRef = useRef<THREE.Points>(null)
  const particles = useRef<SmokeParticle[]>(
    Array.from({ length: MAX_SMOKE }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      size: 0.05,
      alpha: 0,
      life: 0,
      maxLife: 1.5,
    }))
  )

  const positions = useRef(new Float32Array(MAX_SMOKE * 3))
  const spawnTimer = useRef(0)
  const lastPhase = useRef('ARRIVAL')

  useEffect(() => {
    return experienceStore.subscribe(() => {
      const state = experienceStore.getState()
      if (state.phase === 'EXTINGUISHING' && lastPhase.current !== 'EXTINGUISHING') {
        soundEngine.playExtinction()
        // Spawn a puff of smoke
        for (let i = 0; i < 14; i++) {
          spawnSmokeParticle(true)
        }
      }
      lastPhase.current = state.phase
    })
  }, [])

  function spawnSmokeParticle(isPuff = false) {
    const list = particles.current
    for (let i = 0; i < MAX_SMOKE; i++) {
      if (!list[i].active) {
        const p = list[i]
        p.active = true
        p.x = (Math.random() - 0.5) * 0.02
        p.y = 0.08 + Math.random() * 0.02
        p.z = (Math.random() - 0.5) * 0.02

        p.vx = (Math.random() - 0.5) * (isPuff ? 0.06 : 0.02)
        p.vy = 0.15 + Math.random() * (isPuff ? 0.35 : 0.15)
        p.vz = (Math.random() - 0.5) * (isPuff ? 0.06 : 0.02)

        p.size = isPuff ? 0.08 : 0.04
        p.alpha = isPuff ? 0.28 : 0.12
        p.life = 0
        p.maxLife = isPuff ? 1.8 : 1.2
        break
      }
    }
  }

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    const state = experienceStore.getState()
    const list = particles.current
    const posArr = positions.current

    // Periodically spawn gentle smoke wisps during BURNING
    if (state.phase === 'BURNING') {
      spawnTimer.current += delta
      if (spawnTimer.current > 0.09) {
        spawnTimer.current = 0
        spawnSmokeParticle(false)
      }
    }

    let activeCount = 0

    for (let i = 0; i < MAX_SMOKE; i++) {
      const p = list[i]
      const idx = i * 3

      if (p.active) {
        activeCount++
        p.life += delta
        if (p.life >= p.maxLife) {
          p.active = false
          posArr[idx + 2] = -9999
          continue
        }

        p.x += p.vx * delta + Math.sin(p.life * 4.0 + i) * 0.002
        p.y += p.vy * delta
        p.z += p.vz * delta
        p.size += delta * 0.06 // expand as it rises

        posArr[idx] = p.x
        posArr[idx + 1] = p.y
        posArr[idx + 2] = p.z
      } else {
        posArr[idx + 2] = -9999
      }
    }

    if (pointsRef.current.geometry.attributes.position) {
      pointsRef.current.geometry.attributes.position.needsUpdate = activeCount > 0
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.current, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.075}
        color="#a09080"
        transparent
        opacity={0.18}
        depthWrite={false}
      />
    </points>
  )
}
