import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { generateMatchboxTextures, type MatchboxTextures } from '../assets/matchboxTexture'
import { experienceStore, useExperienceStore } from '../interaction/experienceStore'
import { soundEngine } from '../effects/audioManager'

// Matchbox center position
export const MATCHBOX_POS: [number, number, number] = [-1.35, -0.65, 0.08]
export const BOX_WIDTH = 0.54
export const BOX_HEIGHT = 0.82
export const BOX_DEPTH = 0.16

// Striker strip is on the right face of the box (+X)
export const STRIKER_X = MATCHBOX_POS[0] + BOX_WIDTH / 2
export const STRIKER_Y_MIN = MATCHBOX_POS[1] - BOX_HEIGHT / 2
export const STRIKER_Y_MAX = MATCHBOX_POS[1] + BOX_HEIGHT / 2

export default function Matchbox() {
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const state = useExperienceStore()

  const textures: MatchboxTextures = useMemo(() => {
    return generateMatchboxTextures()
  }, [])

  // Create materials for the sleeve faces:
  // [right (+X striker), left (-X), top (+Y), bottom (-Y), front (+Z label), back (-Z cardboard)]
  const sleeveMaterials = useMemo(() => {
    const cardboardMat = new THREE.MeshStandardMaterial({
      map: textures.cardboardMap,
      roughness: 0.85,
      metalness: 0.05,
      color: '#a89376',
    })
    const strikerMat = new THREE.MeshStandardMaterial({
      map: textures.strikerMap,
      roughness: 0.95,
      metalness: 0.1,
      color: '#4a281c',
      bumpMap: textures.strikerMap,
      bumpScale: 0.02,
    })
    const labelMat = new THREE.MeshStandardMaterial({
      map: textures.labelMap,
      roughness: 0.78,
      metalness: 0.04,
    })

    return [
      strikerMat, // +X: Right face has the phosphorus striking strip!
      cardboardMat, // -X
      cardboardMat, // +Y
      cardboardMat, // -Y
      labelMat, // +Z: Top label
      cardboardMat, // -Z
    ]
  }, [textures])

  const drawerMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: textures.cardboardMap,
      roughness: 0.88,
      color: '#8c7659',
    })
  }, [textures])

  const matchWoodMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#d4b78c',
      roughness: 0.75,
    })
  }, [])

  const matchHeadMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#5c1f18',
      roughness: 0.85,
    })
  }, [])

  // Gentle float / hover response
  useFrame((_, delta) => {
    if (!groupRef.current) return
    const isInteractable = state.phase === 'READY' || state.phase === 'READY_NEXT'
    const targetZ = MATCHBOX_POS[2] + (hovered && isInteractable ? 0.03 : 0)
    groupRef.current.position.z += (targetZ - groupRef.current.position.z) * (delta * 8)
  })

  const handlePointerDown = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    if (state.phase === 'READY' || state.phase === 'READY_NEXT') {
      const picked = experienceStore.pickupMatch()
      if (picked) {
        soundEngine.playPickup()
      }
    }
  }

  // Count matches visible inside drawer: matchesRemaining - 1 (since 1 is held if HOLDING/BURNING)
  const isHolding = state.phase === 'HOLDING' || state.phase === 'STRIKING' || state.phase === 'IGNITING' || state.phase === 'BURNING'
  const matchesInside = Math.max(0, state.matchesRemaining - (isHolding ? 1 : 0))

  return (
    <group
      ref={groupRef}
      position={MATCHBOX_POS}
      rotation={[0.08, 0.05, 0.06]}
      onPointerOver={() => {
        setHovered(true)
        if (state.phase === 'READY' || state.phase === 'READY_NEXT') {
          document.body.style.cursor = 'pointer'
        }
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'default'
      }}
      onPointerDown={handlePointerDown}
    >
      {/* Outer Sleeve */}
      <mesh castShadow receiveShadow material={sleeveMaterials}>
        <boxGeometry args={[BOX_WIDTH, BOX_HEIGHT, BOX_DEPTH]} />
      </mesh>

      {/* Drawer slightly slid out to the bottom (-Y) */}
      <group position={[0, -0.09, -0.01]}>
        <mesh receiveShadow material={drawerMaterial}>
          <boxGeometry args={[BOX_WIDTH * 0.92, BOX_HEIGHT * 0.85, BOX_DEPTH * 0.78]} />
        </mesh>

        {/* Matches resting inside the drawer */}
        {Array.from({ length: 3 }).map((_, idx) => {
          if (idx >= matchesInside) return null
          const offsetX = (idx - 1) * 0.12
          return (
            <group key={idx} position={[offsetX, -0.02, 0.03]}>
              {/* Matchstick shaft */}
              <mesh material={matchWoodMat}>
                <boxGeometry args={[0.025, 0.62, 0.025]} />
              </mesh>
              {/* Match head */}
              <mesh position={[0, 0.32, 0]} material={matchHeadMat}>
                <sphereGeometry args={[0.026, 12, 12]} />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* Subtle striker visual indicator glow when HOLDING */}
      {state.phase === 'HOLDING' && (
        <mesh position={[BOX_WIDTH / 2 + 0.015, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[BOX_DEPTH * 1.1, BOX_HEIGHT * 0.9]} />
          <meshBasicMaterial color="#f0a040" transparent opacity={0.25} />
        </mesh>
      )}
    </group>
  )
}
