import { useCallback, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import TableSurface from './components/TableSurface'
import BotanicalPlate from './components/BotanicalPlate'
import Matchbox from './components/Matchbox'
import HeldMatch from './components/HeldMatch'
import SceneLighting from './components/SceneLighting'
import { experienceStore } from './interaction/experienceStore'
import { screenToTableWorld } from './interaction/pointerMapping'
import { soundEngine } from './effects/audioManager'

export default function Scene({
  targetWorldPosRef,
}: {
  targetWorldPosRef: React.RefObject<THREE.Vector3>
}) {
  const { camera, gl } = useThree()
  const targetPos = targetWorldPosRef.current || new THREE.Vector3(-1.3, -0.6, 0.25)
  const lastDiscoveredCount = useRef(0)
  const lastPhase = useRef('ARRIVAL')

  // Initialize experience
  useEffect(() => {
    experienceStore.init()

    // Listen to store updates for audio triggers
    return experienceStore.subscribe(() => {
      const state = experienceStore.getState()

      // Discovery chime trigger
      if (state.totalDiscoveriesCount > lastDiscoveredCount.current) {
        soundEngine.playDiscoveryChime()
        lastDiscoveredCount.current = state.totalDiscoveriesCount
      }

      // Finale swell trigger
      if (state.phase === 'FINAL_REVEAL' && lastPhase.current !== 'FINAL_REVEAL') {
        soundEngine.playFinaleSwell()
      }

      // Reset count if reset
      if (state.phase === 'READY' && lastPhase.current === 'COMPLETE') {
        lastDiscoveredCount.current = 0
      }

      lastPhase.current = state.phase
    })
  }, [])

  // Raycast pointer to table plane
  const updatePointer = useCallback(
    (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top

      const tempVec = new THREE.Vector3()
      if (screenToTableWorld(x, y, rect.width, rect.height, camera, tempVec)) {
        targetPos.x = tempVec.x
        targetPos.y = tempVec.y
      }
    },
    [camera, gl.domElement, targetPos]
  )

  useEffect(() => {
    const dom = gl.domElement

    const onPointerMove = (e: PointerEvent) => {
      const state = experienceStore.getState()
      const isHolding =
        state.phase === 'HOLDING' ||
        state.phase === 'STRIKING' ||
        state.phase === 'IGNITING' ||
        state.phase === 'BURNING' ||
        state.phase === 'EXTINGUISHING'

      if (isHolding) {
        updatePointer(e.clientX, e.clientY)
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      const state = experienceStore.getState()
      const isHolding =
        state.phase === 'HOLDING' ||
        state.phase === 'STRIKING' ||
        state.phase === 'IGNITING' ||
        state.phase === 'BURNING' ||
        state.phase === 'EXTINGUISHING'

      if (isHolding && e.touches.length > 0) {
        e.preventDefault()
        updatePointer(e.touches[0].clientX, e.touches[0].clientY)
      }
    }

    dom.addEventListener('pointermove', onPointerMove, { passive: true })
    dom.addEventListener('touchmove', onTouchMove, { passive: false })

    return () => {
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('touchmove', onTouchMove)
    }
  }, [gl.domElement, updatePointer])

  return (
    <group>
      {/* Dark Oak Study Table Surface */}
      <TableSurface />

      {/* Engraved Botanical Specimen Plate */}
      <BotanicalPlate />

      {/* Swedish Matchbox */}
      <Matchbox />

      {/* Slender Matchstick & Flame */}
      <HeldMatch targetWorldPos={targetPos} />

      {/* Scene Lighting & Shadows */}
      <SceneLighting />
    </group>
  )
}
