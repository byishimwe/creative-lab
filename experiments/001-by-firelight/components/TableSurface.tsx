import { useEffect, useState } from 'react'
import { generateWoodTexture } from '../assets/woodTexture'

export default function TableSurface() {
  const [textures] = useState(generateWoodTexture)
  useEffect(() => () => {
    textures.diffuseMap.dispose()
    textures.roughnessMap.dispose()
  }, [textures])

  return (
    <mesh position={[0, 0, -0.018]} receiveShadow>
      <planeGeometry args={[26, 20]} />
      <meshStandardMaterial map={textures.diffuseMap} roughnessMap={textures.roughnessMap}
        bumpMap={textures.diffuseMap} bumpScale={0.023} roughness={0.85}
        color="#aa8c73" metalness={0.02} />
    </mesh>
  )
}
