import { useRef } from 'react'
import { DirectionalLight, MathUtils, PointLight, SpotLight } from 'three'
import { useFrame } from '@react-three/fiber'
import type { MatchMotion } from '../Scene'
import { experienceStore } from '../interaction/experienceStore'

export default function SceneLighting({ motion }: { motion: MatchMotion }) {
  const light = useRef<PointLight>(null)
  const finale = useRef<SpotLight>(null)
  const key = useRef<DirectionalLight>(null)

  useFrame(() => {
    if (light.current) {
      light.current.position.copy(motion.head)
      light.current.position.z += 0.065
      light.current.intensity = motion.intensity * 1.51 + motion.catchLight * .67
    }
    if (finale.current) {
      const { phase, reducedMotion } = experienceStore.getState()
      finale.current.intensity = phase === 'COMPLETE' ? 8 : phase === 'FINAL_REVEAL'
        ? 8 * MathUtils.smoothstep(experienceStore.frame.elapsed, 0, reducedMotion ? 0.5 : 2.2) : 0
    }
  })

  useFrame(({ gl }) => {
    if (gl.shadowMap.needsUpdate && key.current) key.current.shadow.needsUpdate = true
  })

  return (
    <>
      <hemisphereLight args={['#ffe3c4', '#27221a', 0.63]} />
      <directionalLight ref={key} position={[-3, 3, 5]} color="#ffdbaf" intensity={0.52} castShadow
        shadow-autoUpdate={false} shadow-needsUpdate shadow-mapSize={[512, 512]} shadow-camera-left={-4} shadow-camera-right={4}
        shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
      <pointLight ref={light} color="#ffb06b" intensity={0} distance={3} decay={2} />
      <spotLight ref={finale} position={[0.8, 0.8, 2.8]} color="#ffd4a8" intensity={0}
        distance={6} decay={2} angle={0.85} penumbra={0.9} />
    </>
  )
}
