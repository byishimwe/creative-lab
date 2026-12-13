import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, DirectionalLight, FogExp2, HemisphereLight } from 'three'
import { getAutumnWarmth } from '../timeline/constants.ts'

export interface LightingProps {
  progressRef: { current: number }
  isLowPower: boolean
}

const SUMMER_SUN = new Color('#fff4de')
const AUTUMN_SUN = new Color('#ffd9aa')
const SUMMER_FOG = new Color('#dce3e4')
const AUTUMN_FOG = new Color('#ead9c5')
const SUMMER_SKY = new Color('#cfe0ec')
const AUTUMN_SKY = new Color('#e4d5c3')

export function Lighting({ progressRef, isLowPower }: LightingProps) {
  const sunRef = useRef<DirectionalLight>(null)
  const hemiRef = useRef<HemisphereLight>(null)
  const fogRef = useRef<FogExp2>(null)
  const shadowSize = isLowPower ? 1024 : 2048

  useFrame(() => {
    const warmth = getAutumnWarmth(progressRef.current)
    if (sunRef.current) {
      sunRef.current.color.copy(SUMMER_SUN).lerp(AUTUMN_SUN, warmth)
      sunRef.current.intensity = 2.65 + warmth * 0.2
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(SUMMER_SKY).lerp(AUTUMN_SKY, warmth)
    }
    if (fogRef.current) {
      fogRef.current.color.copy(SUMMER_FOG).lerp(AUTUMN_FOG, warmth)
    }
  })

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={['#dce3e4', 0.0155]} />
      <hemisphereLight ref={hemiRef} args={['#cfe0ec', '#4a4738', 0.88]} />
      <directionalLight
        ref={sunRef}
        position={[11, 14, 9]}
        intensity={2.65}
        color="#fff4de"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-9, 6, -8]} intensity={0.45} color="#b8cde0" />
    </>
  )
}
