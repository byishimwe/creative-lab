import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Color,
  ConeGeometry,
  DodecahedronGeometry,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from 'three'
import { getAutumnWarmth } from '../timeline/constants.ts'
import { createRng, rngRange } from '../utils/rng.ts'
import { createGroundTextures, terrainHeight } from './terrain.ts'

export interface ClearingProps {
  progressRef: { current: number }
  isLowPower: boolean
}

interface StoneSpec {
  x: number
  z: number
  scale: [number, number, number]
  rotY: number
  seed: number
}

const STONE_SPECS: readonly StoneSpec[] = [
  { x: -3.2, z: 2.35, scale: [0.68, 0.36, 0.52], rotY: 0.4, seed: 11 },
  { x: -2.55, z: 2.65, scale: [0.34, 0.22, 0.28], rotY: 1.7, seed: 22 },
  { x: 3.45, z: 1.8, scale: [0.58, 0.31, 0.46], rotY: 2.3, seed: 33 },
  { x: 4.1, z: -1.9, scale: [0.76, 0.42, 0.62], rotY: 0.9, seed: 44 },
  { x: -5.4, z: -1.6, scale: [0.62, 0.34, 0.54], rotY: 1.2, seed: 55 },
  { x: 1.85, z: 3.65, scale: [0.3, 0.18, 0.24], rotY: 2.8, seed: 66 },
]

function createWeatheredStoneGeometry(seed: number): DodecahedronGeometry {
  const rng = createRng(seed)
  const geo = new DodecahedronGeometry(1, 1)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const n = 0.86 + 0.24 * Math.sin(x * 3.1 + seed) * Math.cos(z * 2.7 - seed) + rng() * 0.06
    pos.setXYZ(i, x * n, y * n * 0.88, z * n)
  }
  geo.computeVertexNormals()
  return geo
}

const SUMMER_GRASS = new Color('#4d5c32')
const AUTUMN_GRASS = new Color('#6d6237')

export function Clearing({ progressRef, isLowPower }: ClearingProps) {
  const grassRef = useRef<InstancedMesh>(null)
  const grassCount = isLowPower ? 400 : 900
  const terrainSegments = isLowPower ? 72 : 128

  const groundTextures = useMemo(() => createGroundTextures(), [])

  const terrainGeometry = useMemo(() => {
    const geo = new PlaneGeometry(90, 90, terrainSegments, terrainSegments)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      pos.setY(i, terrainHeight(x, z))
    }
    geo.computeVertexNormals()
    return geo
  }, [terrainSegments])

  const stoneGeometries = useMemo(
    () => STONE_SPECS.map((s) => createWeatheredStoneGeometry(s.seed)),
    [],
  )

  const grassAssets = useMemo(() => {
    const geo = new ConeGeometry(0.022, 0.16, 3, 1)
    geo.translate(0, 0.08, 0)
    const mat = new MeshStandardMaterial({
      color: SUMMER_GRASS.clone(),
      roughness: 0.92,
      metalness: 0.0,
      side: DoubleSide,
    })
    return { geo, mat }
  }, [])

  useEffect(() => {
    const mesh = grassRef.current
    if (!mesh) return

    const rng = createRng(5150)
    const dummyMat = new Matrix4()
    const pos = new Vector3()
    const quat = new Quaternion()
    const scale = new Vector3()
    const eulerVec = new Vector3()

    for (let i = 0; i < grassCount; i++) {
      // Cluster grass around clearing perimeter, stones, and mid-ground (leave center soil clear)
      const angle = rng() * Math.PI * 2
      const radius = rng() < 0.75 ? rngRange(rng, 2.2, 13.5) : rngRange(rng, 1.2, 3.8)
      const gx = Math.cos(angle) * radius
      const gz = Math.sin(angle) * radius
      const gy = terrainHeight(gx, gz)

      pos.set(gx, gy - 0.02, gz)
      eulerVec.set(rngRange(rng, -0.22, 0.22), rng() * Math.PI * 2, rngRange(rng, -0.22, 0.22))
      quat.setFromEuler({
        x: eulerVec.x,
        y: eulerVec.y,
        z: eulerVec.z,
        order: 'XYZ',
      } as never)
      const s = rngRange(rng, 0.65, 1.35)
      scale.set(s, rngRange(rng, 0.6, 1.3), s)
      dummyMat.compose(pos, quat, scale)
      mesh.setMatrixAt(i, dummyMat)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [grassCount])

  useEffect(() => {
    return () => {
      groundTextures.dispose()
      terrainGeometry.dispose()
      stoneGeometries.forEach((g) => g.dispose())
      grassAssets.geo.dispose()
      grassAssets.mat.dispose()
    }
  }, [groundTextures, terrainGeometry, stoneGeometries, grassAssets])

  useFrame(() => {
    const warmth = getAutumnWarmth(progressRef.current)
    grassAssets.mat.color.copy(SUMMER_GRASS).lerp(AUTUMN_GRASS, warmth)
  })

  return (
    <group name="clearing">
      <mesh geometry={terrainGeometry} receiveShadow>
        <meshStandardMaterial
          map={groundTextures.map}
          roughnessMap={groundTextures.roughnessMap}
          bumpMap={groundTextures.bumpMap}
          bumpScale={0.04}
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>

      {STONE_SPECS.map((stone, idx) => (
        <mesh
          key={stone.seed}
          geometry={stoneGeometries[idx]}
          position={[stone.x, terrainHeight(stone.x, stone.z) + stone.scale[1] * 0.28, stone.z]}
          rotation={[0, stone.rotY, 0]}
          scale={stone.scale}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#5c5b55" roughness={0.92} metalness={0.02} />
        </mesh>
      ))}

      <instancedMesh
        ref={grassRef}
        args={[grassAssets.geo, grassAssets.mat, grassCount]}
        receiveShadow
      />
    </group>
  )
}
