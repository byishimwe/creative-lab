import { useRef, useState } from 'react'
import { AdditiveBlending, MathUtils, ShaderMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import type { MatchMotion } from '../Scene'
import { experienceStore } from '../interaction/experienceStore'

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const flame = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uWind;
  uniform float uMotion;
  varying vec2 vUv;

  void main() {
    float breath = (sin(uTime * 8.) * .055 + sin(uTime * 15. + .9) * .025) * uMotion;
    float h = (vUv.y - .055) / max(.06, uSize * (.61 + breath));
    float sway = (sin(uTime * 10. - h * 5.) * .12 + sin(uTime * 17. - h * 9.) * .036) * uMotion;
    float center = (sway + uWind * .38) * pow(clamp(h, 0., 1.15), 1.65);
    float x = (vUv.x - .5) * 2. - center;
    float width = mix(.15, .39, smoothstep(0., .26, h))
      * pow(1. - smoothstep(.24, 1.05, h), .85) * sqrt(max(.1, uSize));
    float edge = abs(x) / max(.01, width * (1. + .08 * uMotion * sin(h * 14. - uTime * 9.)));
    float envelope = smoothstep(-.045, .055, h) * (1. - smoothstep(.87, 1.03, h));
    float alpha = (1. - smoothstep(.64, 1.09, edge)) * envelope;
    float core = (1. - smoothstep(.15, .84, edge)) * (1. - smoothstep(.28, .80, h));
    vec3 color = mix(vec3(.94, .20, .026), vec3(1., .66, .20), 1. - smoothstep(.38, 1.02, edge));
    color = mix(color, vec3(1., .93, .68), core);
    float foot = (1. - smoothstep(.01, .14, h)) * (1. - smoothstep(.3, .95, edge));
    color = mix(color, vec3(.41, .55, .91), foot * .65);
    gl_FragColor = vec4(color, alpha * smoothstep(.035, .26, uSize));
  }
`

const halo = /* glsl */ `
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float r = length((vUv - .5) * 2.);
    float softness = exp(-r * r * 9.) * (1. - smoothstep(.54, 1., r));
    gl_FragColor = vec4(.93, .31, .065, softness * uStrength * .19);
  }
`

export default function Flame({ motion }: { motion: MatchMotion }) {
  const fire = useRef<ShaderMaterial>(null)
  const glow = useRef<ShaderMaterial>(null)
  const [uniforms] = useState(() => ({
    uTime: { value: 0 },
    uSize: { value: 0 },
    uWind: { value: 0 },
    uMotion: { value: 1 },
  }))
  const [haloUniforms] = useState(() => ({ uStrength: { value: 0 } }))

  useFrame(() => {
    if (!fire.current || !glow.current) return
    const uniforms = fire.current.uniforms
    uniforms.uTime.value = motion.clock
    uniforms.uSize.value = motion.shape
    uniforms.uWind.value = MathUtils.clamp(-motion.velocity.x * 0.48, -1, 1)
    uniforms.uMotion.value = experienceStore.getState().reducedMotion ? .24 : 1
    glow.current.uniforms.uStrength.value = motion.intensity
  })

  return (
    <>
      <mesh position={[0, 0.095, 0.03]} renderOrder={3}>
        <planeGeometry args={[0.64, 0.64]} />
        <shaderMaterial ref={glow} vertexShader={vertex} fragmentShader={halo} uniforms={haloUniforms}
          transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <mesh position={[0, 0.206, 0.047]} renderOrder={4}>
        <planeGeometry args={[0.255, 0.482]} />
        <shaderMaterial ref={fire} vertexShader={vertex} fragmentShader={flame} uniforms={uniforms}
          transparent depthWrite={false} />
      </mesh>
    </>
  )
}
