import { useRef, useState } from 'react'
import { Group, MathUtils, MeshStandardMaterial, ShaderMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'
import { MATCH_LENGTH } from '../interaction/stageLayout'
import type { MatchMotion } from '../Scene'
import Flame from './Flame'

const WIDTH = 0.024
const shaftVertex = /* glsl */ `
  uniform float uRemaining;
  uniform float uAsh;
  varying float vAlong;
  varying float vFace;
  varying vec2 vGrain;
  void main() {
    vec3 stick = position;
    vAlong = (stick.y + .5) * (uRemaining + uAsh) - uRemaining;
    float ashTip = smoothstep(-.015, max(.006, uAsh), vAlong);
    stick.xz *= 1. - .68 * ashTip;
    stick.x += .024 * ashTip * ashTip;
    stick.y = vAlong;
    vFace = .78 + .22 * max(0., normal.z);
    vGrain = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(stick, 1.);
  }
`

const shaftFragment = /* glsl */ `
  uniform float uScorch;
  uniform float uHeat;
  varying float vAlong;
  varying float vFace;
  varying vec2 vGrain;
  void main() {
    float grain = sin(vGrain.x * 640. + vGrain.y * 460. + sin(vAlong * 42.) * .8);
    float edge = vAlong + .006 * grain;
    float toasted = uScorch * smoothstep(-.087, -.012, edge);
    float charcoal = uScorch * smoothstep(-.014, .032, edge);
    vec3 color = mix(vec3(.78, .59, .37), vec3(.28, .109, .041), toasted);
    color = mix(color, vec3(.082, .048, .029), charcoal);
    float ember = exp(-abs(edge + .004) * 120.) * uScorch * uHeat;
    color = color * vFace * (.96 + .04 * grain) + vec3(.58, .16, .026) * ember;
    gl_FragColor = vec4(color, 1.);
  }
`

export default function HeldMatch({ motion }: { motion: MatchMotion }) {
  const group = useRef<Group>(null)
  const shaft = useRef<ShaderMaterial>(null)
  const head = useRef<MeshStandardMaterial>(null)
  const flameBase = useRef<Group>(null)
  const shaftUniforms = useState(() => ({
    uRemaining: { value: MATCH_LENGTH }, uAsh: { value: 0 }, uScorch: { value: 0 }, uHeat: { value: 0 },
  }))[0]

  useFrame((_, delta) => {
    if (!group.current || !shaft.current || !head.current || !flameBase.current) return
    const { phase, reducedMotion } = experienceStore.getState()
    const { burn, elapsed } = experienceStore.frame
    group.current.visible = motion.active
    flameBase.current.visible = motion.active || motion.shape > 0.012
    group.current.position.copy(motion.head)
    flameBase.current.position.copy(motion.head)
    if (!motion.active) return

    const tilt = MathUtils.clamp(motion.velocity.x * .055, -.28, .25)
    const angle = phase === 'STRIKING' || phase === 'IGNITING' ? 1.11 : .42 + tilt
    const age = motion.clock - motion.pickupAt
    if (!reducedMotion && phase === 'HOLDING' && age < .33) {
      group.current.rotation.z = MathUtils.lerp(motion.pickupAngle, angle, MathUtils.smoothstep(age, .03, .33))
    } else {
      group.current.rotation.z = MathUtils.damp(group.current.rotation.z, angle, 17, delta)
    }
    // The burn front stays at the aim point while the remaining wood shortens.
    const consumed = MATCH_LENGTH * .83 * (burn + .13 * Math.sin(Math.PI * burn))
    const heat = phase === 'EXTINGUISHING' ? .55 * Math.exp(-elapsed * 4) : motion.shape
    const wood = shaft.current.uniforms
    wood.uRemaining.value = MATCH_LENGTH - consumed
    wood.uAsh.value = Math.min(consumed, .10) * (1 - .42 * MathUtils.smoothstep(burn, .6, 1))
    wood.uScorch.value = MathUtils.smoothstep(burn, 0, .12)
    wood.uHeat.value = Math.min(1, heat)
    const headOpacity = 1 - MathUtils.smoothstep(burn, .008, .07)
    head.current.color.set(phase === 'HOLDING' || phase === 'STRIKING' ? '#73332c' : '#301a13')
    head.current.emissiveIntensity = heat * 1.8
    head.current.opacity = headOpacity
    head.current.visible = headOpacity > 0
  })

  return (
    <>
      <group ref={group} visible={false}>
        <mesh frustumCulled={false}>
          <boxGeometry args={[WIDTH, 1, WIDTH, 1, 20, 1]} />
          <shaderMaterial ref={shaft} vertexShader={shaftVertex} fragmentShader={shaftFragment} uniforms={shaftUniforms} />
        </mesh>
        <mesh scale={[1, 1.22, 0.89]}>
          <sphereGeometry args={[0.022, 14, 10]} />
          <meshStandardMaterial ref={head} color="#73332c" emissive="#a92809" emissiveIntensity={0} roughness={0.89}
            transparent depthWrite={false} />
        </mesh>
      </group>
      <group ref={flameBase} visible={false}><Flame motion={motion} /></group>
    </>
  )
}
