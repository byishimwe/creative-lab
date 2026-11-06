import { useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'

export default function Scene({ active }: { active: boolean }) {
  const group = useRef<Group>(null)

  useFrame((state, delta) => {
    if (!group.current) return
    const speed = Math.min(delta * 3, 1)
    const target = active ? Math.PI / 2 : 0
    group.current.rotation.y += (target + state.pointer.x * 0.15 - group.current.rotation.y) * speed
    group.current.rotation.x += (state.pointer.y * 0.08 - group.current.rotation.x) * speed
    const desiredScale = active ? 1.12 : 1
    const size = group.current.scale.x + (desiredScale - group.current.scale.x) * speed
    group.current.scale.setScalar(size)
  })

  return (
    <>
      <color attach="background" args={['#151718']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[-3, 5, 4]} intensity={3.5} color="#ffe6c6" />
      <pointLight position={[3, -1, 3]} intensity={8} color="#c6e3d9" />
      <group ref={group}>
        <mesh>
          <torusKnotGeometry args={[0.95, 0.32, 160, 24, 2, 3]} />
          <meshStandardMaterial color={active ? '#a6d2bb' : '#d3b692'} roughness={0.27} metalness={0.65} />
        </mesh>
      </group>
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(Math.PI * 2) / 3} />
    </>
  )
}
