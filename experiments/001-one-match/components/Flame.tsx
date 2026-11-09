import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'

const flameVertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uVelocity;
  uniform float uScale;

  varying vec2 vUv;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Air drag bend: top of flame bends opposite to velocity
    float heightFactor = smoothstep(0.0, 1.0, uv.y);
    pos.x -= uVelocity.x * heightFactor * 0.12;
    pos.y -= uVelocity.y * heightFactor * 0.08;

    // Organic wavy heat shimmer
    pos.x += sin(uTime * 12.0 + uv.y * 6.0) * 0.025 * heightFactor;
    pos.z += cos(uTime * 10.0 + uv.y * 5.0) * 0.02 * heightFactor;

    pos *= uScale;
    vPosition = pos;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const flameFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFlicker;
  uniform float uBurnProgress;

  varying vec2 vUv;
  varying vec3 vPosition;

  // Simple procedural noise for flame tendrils
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  void main() {
    vec2 uv = vUv;

    // Animate upward flame texture flow
    float n1 = noise(vec2(uv.x * 4.0, uv.y * 5.0 - uTime * 6.0));
    float n2 = noise(vec2(uv.x * 8.0, uv.y * 9.0 - uTime * 11.0));
    float turbulence = (n1 * 0.65 + n2 * 0.35);

    // Tapered teardrop flame shape
    float dx = abs(uv.x - 0.5) * 2.0;
    // Bottom is wider, top pinches to a sharp tip
    float widthAtY = (1.0 - uv.y * 0.85) * 0.65;
    float dist = dx / max(0.05, widthAtY);

    // Distort edge by noise
    dist += (turbulence - 0.5) * 0.45;

    // Discard outside flame silhouette
    if (dist > 1.0 || uv.y > 0.98 || uv.y < 0.02) {
      discard;
    }

    // Flame Color Gradient:
    // Core (near-white / light yellow) -> Middle (warm amber gold) -> Edge (deep ruby red/orange)
    vec3 coreColor = vec3(1.0, 0.96, 0.82);
    vec3 midColor = vec3(0.98, 0.62, 0.16);
    vec3 edgeColor = vec3(0.85, 0.22, 0.05);

    // Radial distance from center
    float coreFactor = smoothstep(0.45, 0.0, dist) * (1.0 - smoothstep(0.0, 0.7, uv.y));
    float midFactor = smoothstep(0.85, 0.25, dist);

    vec3 finalColor = mix(edgeColor, midColor, midFactor);
    finalColor = mix(finalColor, coreColor, coreFactor);

    // Sputter near end of burn
    float sputter = 1.0;
    if (uBurnProgress > 0.85) {
      sputter = 0.7 + sin(uTime * 35.0) * 0.3;
    }

    // Soft alpha falloff at edges
    float alpha = smoothstep(1.0, 0.5, dist) * (1.0 - smoothstep(0.7, 1.0, uv.y));
    alpha *= uFlicker * sputter;

    gl_FragColor = vec4(finalColor * (1.2 + coreFactor * 0.6), alpha * 0.95);
  }
`

export default function Flame({
  velocity,
}: {
  velocity: React.RefObject<THREE.Vector3>
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const currentScale = useRef(0)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uScale: { value: 0 },
      uFlicker: { value: 1.0 },
      uBurnProgress: { value: 0 },
    }),
    []
  )

  useFrame((_, delta) => {
    if (!matRef.current || !meshRef.current) return
    const state = experienceStore.getState()
    const mat = matRef.current

    mat.uniforms.uTime.value += delta

    // Velocity update
    if (velocity.current) {
      mat.uniforms.uVelocity.value.set(velocity.current.x, velocity.current.y)
    }

    // Determine target scale based on phase
    let targetScale = 0
    if (state.phase === 'IGNITING') {
      targetScale = 1.35 // Sudden expansion burst!
    } else if (state.phase === 'BURNING') {
      targetScale = 1.0
    } else if (state.phase === 'EXTINGUISHING') {
      targetScale = 0.0
    }

    const scaleLerp = state.phase === 'IGNITING' ? 18 : 6
    currentScale.current += (targetScale - currentScale.current) * (delta * scaleLerp)
    mat.uniforms.uScale.value = currentScale.current
    meshRef.current.visible = currentScale.current > 0.02

    // Organic micro-flicker
    const time = mat.uniforms.uTime.value
    const flicker = 1.0 + Math.sin(time * 18.0) * 0.05 + Math.cos(time * 29.0) * 0.03
    mat.uniforms.uFlicker.value = flicker
    mat.uniforms.uBurnProgress.value = state.burnProgress
  })

  return (
    <group>
      {/* 2 Cross planes for 3D volumetric flame perception */}
      <mesh ref={meshRef}>
        <planeGeometry args={[0.22, 0.44, 16, 24]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={flameVertexShader}
          fragmentShader={flameFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Cross plane for rotational body */}
      <mesh rotation={[0, Math.PI / 2, 0]} scale={[0.85, 1, 1]}>
        <planeGeometry args={[0.22, 0.44, 16, 24]} />
        <shaderMaterial
          vertexShader={flameVertexShader}
          fragmentShader={flameFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle warm halo glow sphere */}
      <mesh position={[0, 0.15, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshBasicMaterial
          color="#ff9922"
          transparent
          opacity={currentScale.current * 0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
