import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'
import { STRIKER_X, STRIKER_Y_MAX, STRIKER_Y_MIN } from './Matchbox'
import { soundEngine } from '../effects/audioManager'
import Flame from './Flame'
import Sparks, { emitSparkBurst } from './Sparks'
import Smoke from './Smoke'

const MATCH_LENGTH = 0.65
const MATCH_WIDTH = 0.032

export default function HeldMatch({
  targetWorldPos,
}: {
  targetWorldPos: THREE.Vector3
}) {
  const groupRef = useRef<THREE.Group>(null)
  const woodMeshRef = useRef<THREE.Mesh>(null)
  const headMeshRef = useRef<THREE.Mesh>(null)
  const emberMeshRef = useRef<THREE.Mesh>(null)

  const currentPos = useRef(new THREE.Vector3(-1.3, -0.6, 0.25))
  const lastPointerY = useRef<number | null>(null)
  const velocity = useRef(new THREE.Vector3())
  const lastPos = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const state = experienceStore.getState()

    const isVisible =
      state.phase === 'HOLDING' ||
      state.phase === 'STRIKING' ||
      state.phase === 'IGNITING' ||
      state.phase === 'BURNING' ||
      state.phase === 'EXTINGUISHING'

    groupRef.current.visible = isVisible
    if (!isVisible) return

    // Smoothly follow pointer with slight inertia
    const lerpSpeed = Math.min(1, delta * 14)
    currentPos.current.x += (targetWorldPos.x - currentPos.current.x) * lerpSpeed
    currentPos.current.y += (targetWorldPos.y - currentPos.current.y) * lerpSpeed
    // Keep elevated slightly above the table surface
    const targetZ = state.phase === 'STRIKING' ? 0.12 : 0.24
    currentPos.current.z += (targetZ - currentPos.current.z) * lerpSpeed

    // Compute velocity for physical lean
    velocity.current.subVectors(currentPos.current, lastPos.current).divideScalar(Math.max(delta, 0.001))
    lastPos.current.copy(currentPos.current)

    groupRef.current.position.copy(currentPos.current)

    // Gentle physical tilt in response to pointer drag velocity
    const targetRotX = THREE.MathUtils.clamp(velocity.current.y * 0.04, -0.35, 0.35)
    const targetRotY = THREE.MathUtils.clamp(-velocity.current.x * 0.04, -0.35, 0.35)
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * (delta * 10)
    groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * (delta * 10)

    // Match head world position
    const headWorldPos = new THREE.Vector3(0, MATCH_LENGTH / 2, 0)
    groupRef.current.localToWorld(headWorldPos)
    experienceStore.setFlamePosition([headWorldPos.x, headWorldPos.y, headWorldPos.z])

    // --- STRIKER INTERACTION CHECK ---
    if (state.phase === 'HOLDING' || state.phase === 'STRIKING') {
      const headX = headWorldPos.x
      const headY = headWorldPos.y

      const isNearStrikerX = Math.abs(headX - STRIKER_X) < 0.22
      const isWithinStrikerY = headY >= STRIKER_Y_MIN - 0.15 && headY <= STRIKER_Y_MAX + 0.15

      if (isNearStrikerX && isWithinStrikerY) {
        if (lastPointerY.current !== null) {
          const deltaY = Math.abs(headY - lastPointerY.current)
          if (deltaY > 0.004) {
            // User is dragging across the striker!
            const newProgress = Math.min(1, state.strikeProgress + deltaY * 2.8)
            experienceStore.updateStrikeProgress(newProgress)
            soundEngine.playStrikeFriction(newProgress)

            // Emit a few friction sparks along the striker
            if (Math.random() < 0.4) {
              emitSparkBurst(headWorldPos, 3, 0.6)
            }
          }
        }
        lastPointerY.current = headY
      } else {
        lastPointerY.current = null
        if (state.phase === 'STRIKING') {
          experienceStore.cancelStrike()
        }
      }
    }

    // --- BURNING CHAR PROGRESSION ---
    if (state.phase === 'BURNING' || state.phase === 'EXTINGUISHING') {
      // Wood char color darkening
      if (woodMeshRef.current) {
        const mat = woodMeshRef.current.material as THREE.MeshStandardMaterial
        const charColor = new THREE.Color('#d4b78c').lerp(new THREE.Color('#0a0806'), state.burnProgress * 0.9)
        mat.color.copy(charColor)
      }

      // Head ember glow
      if (emberMeshRef.current) {
        const emberMat = emberMeshRef.current.material as THREE.MeshBasicMaterial
        const isExtinguishing = state.phase === 'EXTINGUISHING'
        emberMat.opacity = isExtinguishing ? 0.4 : 0.85
      }
    } else {
      if (woodMeshRef.current) {
        const mat = woodMeshRef.current.material as THREE.MeshStandardMaterial
        mat.color.set('#d4b78c')
      }
      if (emberMeshRef.current) {
        const emberMat = emberMeshRef.current.material as THREE.MeshBasicMaterial
        emberMat.opacity = 0
      }
    }
  })

  return (
    <group ref={groupRef} position={[-1.3, -0.6, 0.25]}>
      {/* Wooden Shaft */}
      <mesh ref={woodMeshRef} castShadow>
        <boxGeometry args={[MATCH_WIDTH, MATCH_LENGTH, MATCH_WIDTH]} />
        <meshStandardMaterial color="#d4b78c" roughness={0.78} />
      </mesh>

      {/* Sulfur Match Head */}
      <mesh ref={headMeshRef} position={[0, MATCH_LENGTH / 2, 0]} castShadow>
        <sphereGeometry args={[MATCH_WIDTH * 1.1, 16, 16]} />
        <meshStandardMaterial color="#4a150f" roughness={0.88} />
      </mesh>

      {/* Glowing Ember Core at tip */}
      <mesh ref={emberMeshRef} position={[0, MATCH_LENGTH / 2 + 0.01, 0]}>
        <sphereGeometry args={[MATCH_WIDTH * 0.95, 12, 12]} />
        <meshBasicMaterial color="#ff4010" transparent opacity={0} />
      </mesh>

      {/* Flame System anchored to Match Head */}
      <group position={[0, MATCH_LENGTH / 2 + 0.05, 0]}>
        <Flame velocity={velocity} />
        <Smoke />
      </group>

      {/* Sparks System */}
      <Sparks />
    </group>
  )
}
