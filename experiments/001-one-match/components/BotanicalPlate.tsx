import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { generateBotanicalPlate, type BotanicalTextures } from '../assets/botanicalArtwork'
import { experienceStore } from '../interaction/experienceStore'

// Plate dimensions in world units (centered at [0.35, 0.05])
export const PLATE_WIDTH = 2.4
export const PLATE_HEIGHT = 2.4
export const PLATE_CENTER: [number, number] = [0.35, 0.05]

const revealVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const revealFragmentShader = /* glsl */ `
  uniform sampler2D uDiffuseMap;
  uniform sampler2D uDiscoveryMask;
  uniform sampler2D uGlowMap;

  uniform vec3 uFlamePos;
  uniform float uFlameActive;
  uniform float uFlameRadius;
  uniform vec3 uDiscoveries; // x: root, y: leaf, z: bloom [0..1]
  uniform float uFinaleProgress; // [0..1]
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vec4 diffuse = texture2D(uDiffuseMap, vUv);
    vec4 mask = texture2D(uDiscoveryMask, vUv);
    vec4 glow = texture2D(uGlowMap, vUv);

    // 1. Proximity to active flame
    float distToFlame = length(vWorldPosition.xy - uFlamePos.xy);
    float flameHeight = max(0.0, uFlamePos.z - vWorldPosition.z);
    float effectiveDist = sqrt(distToFlame * distToFlame + flameHeight * flameHeight * 1.5);

    // Smooth soft falloff
    float proximity = clamp(1.0 - effectiveDist / uFlameRadius, 0.0, 1.0);
    proximity = smoothstep(0.0, 1.0, proximity);

    // Subtle breathing flicker when flame is active
    float flicker = 1.0 + sin(uTime * 14.0) * 0.03 + cos(uTime * 23.0) * 0.02;
    float activeLight = proximity * uFlameActive * flicker;

    // 2. Persistent discovery contribution
    // mask.r = root, mask.g = leaf, mask.b = bloom
    float persistentDiscovery =
      mask.r * uDiscoveries.x +
      mask.g * uDiscoveries.y +
      mask.b * uDiscoveries.z;
    persistentDiscovery = clamp(persistentDiscovery, 0.0, 1.0);

    // 3. Finale global illumination
    float finaleFactor = smoothstep(0.0, 1.0, uFinaleProgress);

    // Combined visibility
    // Darkness baseline is very dark (~0.05)
    float baseVisibility = 0.035;
    float totalIllumination = baseVisibility + activeLight * 0.95 + persistentDiscovery * 0.55 + finaleFactor * 0.92;
    totalIllumination = clamp(totalIllumination, 0.0, 1.0);

    // Color mixing:
    // Base paper tone
    vec3 darkBase = diffuse.rgb * (0.08 + totalIllumination * 0.92);

    // Warm copper/gold ink glow in revealed and active areas
    vec3 copperColor = vec3(0.96, 0.68, 0.32);
    float copperGlow = (activeLight * 0.6 + persistentDiscovery * 0.85 + finaleFactor * 1.0) * glow.r;
    vec3 illuminated = mix(darkBase, darkBase + copperColor * copperGlow * 1.4, 0.7);

    // Warm candlelight tint on illuminated areas
    vec3 flameTint = vec3(1.05, 0.88, 0.65);
    illuminated *= mix(vec3(1.0), flameTint, activeLight * 0.8 + finaleFactor * 0.5);

    gl_FragColor = vec4(illuminated, 1.0);
  }
`

export default function BotanicalPlate() {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  // Generate high-res textures once
  const textures: BotanicalTextures = useMemo(() => {
    return generateBotanicalPlate()
  }, [])

  // Shader uniforms
  const uniforms = useMemo(
    () => ({
      uDiffuseMap: { value: textures.diffuseMap },
      uDiscoveryMask: { value: textures.discoveryMaskMap },
      uGlowMap: { value: textures.copperGlowMap },
      uFlamePos: { value: new THREE.Vector3(-1.4, -0.9, 0.4) },
      uFlameActive: { value: 0.0 },
      uFlameRadius: { value: 1.35 },
      uDiscoveries: { value: new THREE.Vector3(0, 0, 0) },
      uFinaleProgress: { value: 0.0 },
      uTime: { value: 0 },
    }),
    [textures]
  )

  const finaleProgressRef = useRef(0)

  useFrame((_, delta) => {
    if (!materialRef.current) return
    const mat = materialRef.current
    const state = experienceStore.getState()

    mat.uniforms.uTime.value += delta

    // Flame position & activity
    mat.uniforms.uFlamePos.value.set(...state.flamePosition)
    const isBurning = state.phase === 'BURNING' || state.phase === 'IGNITING'
    const targetActive = isBurning ? (state.phase === 'IGNITING' ? 1.4 : 1.0) : 0.0
    mat.uniforms.uFlameActive.value += (targetActive - mat.uniforms.uFlameActive.value) * (delta * 6)

    // Discoveries progress
    mat.uniforms.uDiscoveries.value.set(
      state.discoveries.root.progress,
      state.discoveries.leaf.progress,
      state.discoveries.bloom.progress
    )

    // Finale progress transition
    if (state.phase === 'FINAL_REVEAL' || state.phase === 'COMPLETE') {
      finaleProgressRef.current = Math.min(1.0, finaleProgressRef.current + delta * 0.35)
    } else {
      finaleProgressRef.current = 0.0
    }
    mat.uniforms.uFinaleProgress.value = finaleProgressRef.current
  })

  return (
    <group position={[PLATE_CENTER[0], PLATE_CENTER[1], 0]}>
      {/* Specimen Paper Plane */}
      <mesh ref={meshRef} receiveShadow>
        <planeGeometry args={[PLATE_WIDTH, PLATE_HEIGHT, 32, 32]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={revealVertexShader}
          fragmentShader={revealFragmentShader}
          uniforms={uniforms}
          transparent={false}
          depthWrite={true}
        />
      </mesh>

      {/* Paper drop shadow on dark table */}
      <mesh position={[0.02, -0.02, -0.005]}>
        <planeGeometry args={[PLATE_WIDTH + 0.04, PLATE_HEIGHT + 0.04]} />
        <meshBasicMaterial color="#040302" transparent opacity={0.65} />
      </mesh>
    </group>
  )
}
