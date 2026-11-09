import { useRef } from 'react'
import { Group, MathUtils, Mesh, MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'
import { MATCH_LENGTH } from '../interaction/stageLayout'
import type { MatchMotion } from '../Scene'
import Flame from './Flame'

const WIDTH = 0.024

export default function HeldMatch({ motion }: { motion: MatchMotion }) {
  const group = useRef<Group>(null)
  const shaft = useRef<Mesh>(null)
  const char = useRef<Mesh>(null)
  const head = useRef<MeshStandardMaterial>(null)
  const flameBase = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!group.current || !shaft.current || !char.current || !head.current || !flameBase.current) return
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
    const burnt = burn * MATCH_LENGTH * 0.83
    shaft.current.position.y = -(MATCH_LENGTH - burnt) / 2
    shaft.current.scale.y = MATCH_LENGTH - burnt
    char.current.visible = burnt > 0.007
    char.current.position.y = burnt * 0.5
    char.current.scale.y = Math.max(burnt, 0.001)
    head.current.color.set(phase === 'HOLDING' || phase === 'STRIKING' ? '#73332c' : '#301a13')
    head.current.emissiveIntensity = phase === 'EXTINGUISHING' ? 1.6 * Math.exp(-elapsed * 4) : motion.shape * 1.8
  })

  return (
    <>
      <group ref={group} visible={false}>
        <mesh ref={shaft}>
          <boxGeometry args={[WIDTH, 1, WIDTH]} />
          <meshStandardMaterial color="#d0ae83" emissive="#7e583a" emissiveIntensity={0.27} roughness={0.81} />
        </mesh>
        <mesh ref={char}>
          <boxGeometry args={[WIDTH * 0.83, 1, WIDTH * 0.8]} />
          <meshStandardMaterial color="#241a17" roughness={0.96} />
        </mesh>
        <mesh scale={[1, 1.22, 0.89]}>
          <sphereGeometry args={[0.022, 14, 10]} />
          <meshStandardMaterial ref={head} color="#73332c" emissive="#a92809" emissiveIntensity={0} roughness={0.89} />
        </mesh>
      </group>
      <group ref={flameBase} visible={false}><Flame motion={motion} /></group>
    </>
  )
}
