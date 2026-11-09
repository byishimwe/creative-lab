import { useMemo } from 'react'
import * as THREE from 'three'
import { generateWoodTexture, type WoodTextures } from '../assets/woodTexture'

export default function TableSurface() {
  const textures: WoodTextures = useMemo(() => {
    return generateWoodTexture()
  }, [])

  return (
    <mesh position={[0, 0, -0.015]} receiveShadow>
      <planeGeometry args={[8.0, 6.0, 16, 16]} />
      <meshStandardMaterial
        map={textures.diffuseMap}
        roughnessMap={textures.roughnessMap}
        roughness={0.88}
        metalness={0.06}
        color={new THREE.Color('#14100c')}
      />
    </mesh>
  )
}
