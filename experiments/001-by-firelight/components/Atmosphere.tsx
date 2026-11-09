import { useRef, useState } from 'react'
import { AdditiveBlending, DynamicDrawUsage, Float32BufferAttribute, ShaderMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { experienceStore } from '../interaction/experienceStore'
import type { MatchMotion } from '../Scene'

const CAPACITY = 80

const vertex = /* glsl */ `
  uniform float uPixels;
  attribute float aSize;
  attribute float aLife;
  attribute float aKind;
  varying float vLife;
  varying float vKind;
  varying vec2 vSeed;
  void main() {
    vLife = aLife;
    vKind = aKind;
    vSeed = position.xy * 2.;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    gl_PointSize = max(1., uPixels * aSize);
  }
`

const fragment = /* glsl */ `
  varying float vLife;
  varying float vKind;
  varying vec2 vSeed;
  float hash(vec2 point) {
    return fract(sin(dot(point, vec2(12.9898, 78.233))) * 43758.5453);
  }
  float noise(vec2 point) {
    vec2 cell = floor(point);
    vec2 f = fract(point);
    vec2 t = f * f * (3. - 2. * f);
    return mix(mix(hash(cell), hash(cell + vec2(1., 0.)), t.x),
      mix(hash(cell + vec2(0., 1.)), hash(cell + vec2(1., 1.)), t.x), t.y);
  }
  void main() {
    if (vLife <= 0.) discard;
    vec2 p = gl_PointCoord * 2. - 1.;
    float r = length(p);
    float flick = .85 + .15 * sin(vSeed.x * 43. + vLife * 18.);
    float spark = exp(-r * r * 5.) * (1. - smoothstep(.48, 1., r)) * vLife * flick;
    float curl = noise(p * vec2(4., 2.) + vSeed * 7.) * .72 +
      noise(p * 7. + vSeed * 14.) * .28;
    float smoke = (1. - smoothstep(.06, 1., r)) * smoothstep(.29, .89, curl)
      * sin(clamp(vLife, 0., 1.) * 3.14159) * .1;
    vec3 c = mix(vec3(.73, .59, .48), mix(vec3(1., .22, .035), vec3(1., .84, .43), vLife), vKind);
    gl_FragColor = vec4(c, mix(smoke, spark, vKind));
  }
`

function createPool() {
  return {
    particles: Array.from({ length: CAPACITY }, () => ({
      x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, life: 0, span: 1, size: 0, seed: 0, spark: false,
    })),
    position: new Float32BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(DynamicDrawUsage),
    size: new Float32BufferAttribute(new Float32Array(CAPACITY), 1).setUsage(DynamicDrawUsage),
    life: new Float32BufferAttribute(new Float32Array(CAPACITY), 1).setUsage(DynamicDrawUsage),
    kind: new Float32BufferAttribute(new Float32Array(CAPACITY), 1).setUsage(DynamicDrawUsage),
    uniforms: { uPixels: { value: 1 } },
    cursor: 0,
    lastClock: 0,
    lastSpark: 0,
    lastRun: -1,
    nextSmoke: 0,
  }
}

export default function Atmosphere({ motion }: { motion: MatchMotion }) {
  const material = useRef<ShaderMaterial>(null)
  const [pool] = useState(createPool)

  useFrame(({ gl, size, camera, invalidate }) => {
    const dt = motion.clock - pool.lastClock
    pool.lastClock = motion.clock
    const { phase, reducedMotion, run } = experienceStore.getState()
    const reset = run !== pool.lastRun
    if (reset) {
      pool.lastRun = run
      pool.lastSpark = motion.sparkEvent
      pool.nextSmoke = 0
      for (const particle of pool.particles) particle.life = 0
    }

    const emit = (spark: boolean) => {
      const p = pool.particles[pool.cursor]
      pool.cursor = (pool.cursor + 1) % CAPACITY
      const origin = spark ? motion.contact : motion.head
      p.x = origin.x
      p.y = origin.y + (spark ? 0 : 0.21 * motion.shape)
      p.z = origin.z + 0.02
      p.dx = (Math.random() - 0.5) * (spark ? .86 : 0.14)
      p.dy = spark ? motion.scrapeDirection * (.39 + Math.random() * .62) : 0.13 + Math.random() * 0.16
      p.dz = spark ? Math.random() * 0.42 : 0.12
      p.span = spark ? 0.14 + Math.random() * 0.42 : 1.15 + Math.random() * 0.95
      p.life = p.span
      p.size = spark ? 0.013 + Math.random() * 0.024 : 0.078 + Math.random() * 0.055
      p.seed = Math.random() * 6.28
      p.spark = spark
    }

    if (pool.lastSpark !== motion.sparkEvent) {
      pool.lastSpark = motion.sparkEvent
      const count = reducedMotion ? 2 : phase === 'IGNITING' ? 16 : 4
      for (let i = 0; i < count; i++) emit(true)
    }

    if (!reducedMotion && dt > 0 && motion.clock >= pool.nextSmoke &&
        (phase === 'BURNING' || (phase === 'EXTINGUISHING' && experienceStore.frame.elapsed < 0.34))) {
      emit(false)
      pool.nextSmoke = motion.clock + (phase === 'BURNING' ? 0.12 : 0.052)
    }

    if (material.current) material.current.uniforms.uPixels.value = size.height * gl.getPixelRatio() /
      ('top' in camera && 'bottom' in camera ? Number(camera.top) - Number(camera.bottom) : 4)

    let active = false
    for (let i = 0; i < CAPACITY; i++) {
      const p = pool.particles[i]
      if (p.life <= 0) continue
      active = true
      p.life = Math.max(0, p.life - dt)
      p.x += (p.dx + (p.spark ? 0 : Math.sin(motion.clock * 3 + p.seed) * 0.09)) * dt
      p.y += p.dy * dt
      p.z += p.dz * dt
      if (p.spark) p.dy -= 1.85 * dt
      pool.position.setXYZ(i, p.x, p.y, p.z)
      pool.size.setX(i, p.size * (p.spark ? 1 : 1 + (1 - p.life / p.span) * 1.75))
      pool.kind.setX(i, Number(p.spark))
    }
    if (!active && !reset) return
    for (let i = 0; i < CAPACITY; i++) pool.life.setX(i, pool.particles[i].life / pool.particles[i].span)
    pool.position.needsUpdate = pool.size.needsUpdate = pool.life.needsUpdate = pool.kind.needsUpdate = true
    if (active && dt > 0) invalidate()
  })

  return (
    <points frustumCulled={false} renderOrder={5}>
      <bufferGeometry>
        <primitive object={pool.position} attach="attributes-position" />
        <primitive object={pool.size} attach="attributes-aSize" />
        <primitive object={pool.life} attach="attributes-aLife" />
        <primitive object={pool.kind} attach="attributes-aKind" />
      </bufferGeometry>
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={pool.uniforms}
        transparent depthWrite={false} blending={AdditiveBlending} />
    </points>
  )
}
