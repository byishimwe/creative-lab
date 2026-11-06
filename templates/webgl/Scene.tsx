import { useRef } from 'react'
import { Float, OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'

function StudyObject() {
  const mesh = useRef<Mesh>(null)

  useFrame((state, delta) => {
    if (!mesh.current) return
    mesh.current.rotation.y += delta * 0.18
    mesh.current.rotation.x += (state.pointer.y * 0.12 - mesh.current.rotation.x) * Math.min(delta * 3, 1)
  })

  return (
    <Float speed={1.3} rotationIntensity={0.16} floatIntensity={0.35}>
      <mesh ref={mesh} castShadow>
        <icosahedronGeometry args={[1.25, 4]} />
        <meshStandardMaterial color="#c9a880" metalness={0.55} roughness={0.23} flatShading />
      </mesh>
    </Float>
  )
}

export default function Scene() {
  return (
    <>
      <color attach="background" args={['#111215']} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[-4, 6, 5]} intensity={3.5} color="#ffe6c6" />
      <pointLight position={[4, -2, -3]} intensity={16} color="#7188c9" />
      <StudyObject />
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(Math.PI * 2) / 3} />
    </>
  )
}
