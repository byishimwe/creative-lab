import { useRef } from 'react'
import { PointLight } from 'three'
import { useFrame } from '@react-three/fiber'
import type { MatchMotion } from '../Scene'

// The point light shades the held match. The reference compositor handles its own exposure.
export default function SceneLighting({ motion }: { motion: MatchMotion }) {
  const light = useRef<PointLight>(null)
  useFrame(() => {
    if (!light.current) return
    light.current.position.copy(motion.lightPosition)
    light.current.intensity = motion.intensity * 1.95 + motion.catchLight * .88
  })
  return (
    <>
      <hemisphereLight args={['#ffe3c4', '#27221a', .63]} />
      <directionalLight position={[-3, 3, 5]} color="#ffdbaf" intensity={.52} />
      <pointLight ref={light} color="#ffb06b" intensity={0} distance={3} decay={2} />
    </>
  )
}
