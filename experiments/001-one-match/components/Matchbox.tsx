import { useEffect, useRef, useState } from 'react'
import { MathUtils, MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { generateMatchboxTextures } from '../assets/matchboxTexture'
import { experienceStore } from '../interaction/experienceStore'
import { useExperienceStore } from '../interaction/useExperienceStore'
import { BOX, DRAWER, drawerMatch } from '../interaction/stageLayout'
import type { MatchMotion } from '../Scene'

export default function Matchbox({ x, y, motion }: { x: number; y: number; motion: MatchMotion }) {
  const { phase } = useExperienceStore()
  const count = experienceStore.matchesInBox
  const [textures] = useState(generateMatchboxTextures)
  const highlight = useRef<MeshStandardMaterial>(null)
  const active = phase === 'HOLDING' || phase === 'STRIKING'

  useEffect(() => () => {
    for (const texture of Object.values(textures)) texture.dispose()
  }, [textures])

  useFrame((_, delta) => {
    if (!highlight.current) return
    highlight.current.emissiveIntensity = MathUtils.damp(
      highlight.current.emissiveIntensity, active ? 0.56 : motion.hovering ? 0.31 : 0.11, 12, delta,
    )
  })

  return (
    <group position={[x, y, 0]} rotation-z={BOX.angle}>
      <mesh position={[0, 0, 0.118]} castShadow receiveShadow>
        <boxGeometry args={[BOX.width, BOX.height, 0.044]} />
        <meshStandardMaterial map={textures.cardboardMap} bumpMap={textures.cardboardMap} bumpScale={.004} roughness={0.93} />
      </mesh>
      <mesh position={[-0.055, 0, 0.141]} receiveShadow>
        <planeGeometry args={[0.345, 0.663]} />
        <meshStandardMaterial map={textures.labelMap} roughness={0.87}
          emissive="#b09774" emissiveIntensity={0.24} emissiveMap={textures.labelMap} />
      </mesh>
      <mesh position={[BOX.strikerX, 0, BOX.strikerZ]} receiveShadow>
        <planeGeometry args={[BOX.strikerHalfWidth * 2, BOX.strikerHalfLength * 2]} />
        <meshStandardMaterial ref={highlight} map={textures.strikerMap}
          color="#e0b195" roughness={0.84} bumpMap={textures.strikerMap} bumpScale={0.007}
          emissive="#b36c3b" emissiveIntensity={0.075} emissiveMap={textures.strikerMap} />
      </mesh>
      {[-1, 1].map(side => (
        <mesh key={side} position={[side * (BOX.width / 2 - 0.018), 0, 0.062]} castShadow receiveShadow>
          <boxGeometry args={[0.036, BOX.height, 0.124]} />
          <meshStandardMaterial map={textures.cardboardMap} color="#b69774" roughness={0.89} />
        </mesh>
      ))}
      <group position={[0, DRAWER.y, DRAWER.z]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.416, 0.68, 0.032]} />
          <meshStandardMaterial map={textures.cardboardMap} color="#a28769" roughness={0.9} />
        </mesh>
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * 0.195, 0, 0.03]} castShadow receiveShadow>
            <boxGeometry args={[0.022, 0.68, 0.067]} />
            <meshStandardMaterial map={textures.cardboardMap} roughness={0.93} />
          </mesh>
        ))}
        <mesh position={[0, -0.333, 0.03]} castShadow>
          <boxGeometry args={[0.405, 0.023, 0.067]} />
          <meshStandardMaterial map={textures.cardboardMap} roughness={0.9} />
        </mesh>
        {Array.from({ length: count }, (_, index) => drawerMatch(index)).map(({ x, y, angle }) => (
          <group key={x} position={[x, y, 0.045]} rotation-z={angle}>
            <mesh>
              <boxGeometry args={[0.026, 0.477, 0.024]} />
              <meshStandardMaterial color="#caa47c" emissive="#493323" emissiveIntensity={0.25} roughness={0.87} />
            </mesh>
            <mesh position={[0, -0.233, 0.006]} scale={[1, 1.19, 0.91]}>
              <sphereGeometry args={[0.023, 12, 8]} />
              <meshStandardMaterial color="#8a3731" emissive="#3c110a" emissiveIntensity={0.42} roughness={0.94} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
