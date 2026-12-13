import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, Color, ShaderMaterial } from 'three'
import { getAutumnWarmth } from '../timeline/constants.ts'

export interface SkyDomeProps {
  progressRef: { current: number }
}

const SUMMER_ZENITH = new Color('#7ba3c4')
const SUMMER_HORIZON = new Color('#dde4e6')
const AUTUMN_ZENITH = new Color('#8c9fb4')
const AUTUMN_HORIZON = new Color('#ebd9c3')

export function SkyDome({ progressRef }: SkyDomeProps) {
  const material = useMemo(() => {
    return new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: SUMMER_ZENITH.clone() },
        uHorizon: { value: SUMMER_HORIZON.clone() },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          float curve = pow(h, 0.55);
          vec3 col = mix(uHorizon, uZenith, curve);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  }, [])

  useEffect(() => {
    return () => material.dispose()
  }, [material])

  useFrame(() => {
    const warmth = getAutumnWarmth(progressRef.current)
    material.uniforms.uZenith.value.copy(SUMMER_ZENITH).lerp(AUTUMN_ZENITH, warmth)
    material.uniforms.uHorizon.value.copy(SUMMER_HORIZON).lerp(AUTUMN_HORIZON, warmth)
  })

  return (
    <mesh material={material} renderOrder={-10}>
      <sphereGeometry args={[65, 32, 20]} />
    </mesh>
  )
}
