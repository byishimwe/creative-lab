import { useRef } from 'react'
import { Color, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'
import { MATCH_LENGTH } from '../interaction/stageLayout'
import type { MatchMotion } from '../Scene'
import Flame from './Flame'

const WIDTH = 0.024
const coolWood = new Color('#3b1e13')
const hotWood = new Color('#a74116')

export default function HeldMatch({ motion }: { motion: MatchMotion }) {
  const group = useRef<Group>(null)
  const shaft = useRef<Mesh>(null)
  const char = useRef<Mesh>(null)
  const scorched = useRef<Mesh>(null)
  const scorchedWood = useRef<MeshBasicMaterial>(null)
  const head = useRef<MeshStandardMaterial>(null)
  const flameBase = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!group.current || !shaft.current || !char.current || !scorched.current || !scorchedWood.current || !head.current || !flameBase.current) return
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
    // The flame stays at the aim point as the wood recedes into a short, fragile ash tip.
    const consumed = MATCH_LENGTH * .83 * (burn + .13 * Math.sin(Math.PI * burn))
    const remaining = MATCH_LENGTH - consumed
    const toasted = Math.min(remaining * .55, .085 * MathUtils.smoothstep(burn, 0, .12))
    const ash = Math.min(consumed, .105)
    shaft.current.position.y = -(remaining + toasted) / 2
    shaft.current.scale.y = remaining - toasted
    scorched.current.visible = toasted > .001
    scorched.current.position.y = -toasted / 2
    scorched.current.scale.y = Math.max(toasted, .001)
    char.current.visible = ash > .004
    char.current.position.y = ash / 2
    char.current.scale.y = Math.max(ash, .001)
    const spentHead = MathUtils.smoothstep(burn, 0, .1)
    const heat = phase === 'EXTINGUISHING' ? 1.6 * Math.exp(-elapsed * 4) : motion.shape
    // Near the point light, ordinary shading washes out the burnt wood.
    scorchedWood.current.color.copy(coolWood).lerp(hotWood, Math.min(1, heat * .72))
    head.current.color.set(phase === 'HOLDING' || phase === 'STRIKING' ? '#73332c' : '#301a13')
    head.current.emissiveIntensity = heat * (1.8 - .65 * spentHead)
    head.current.visible = spentHead < 1
  })

  return (
    <>
      <group ref={group} visible={false}>
        <mesh ref={shaft}>
          <boxGeometry args={[WIDTH, 1, WIDTH]} />
          <meshStandardMaterial color="#d0ae83" emissive="#7e583a" emissiveIntensity={0.27} roughness={0.81} />
        </mesh>
        <mesh ref={scorched}>
          <boxGeometry args={[WIDTH, 1, WIDTH]} />
          <meshBasicMaterial ref={scorchedWood} color={coolWood} />
        </mesh>
        <mesh ref={char}>
          <cylinderGeometry args={[WIDTH * .21, WIDTH * .57, 1, 5]} />
          <meshBasicMaterial color="#291913" />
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
