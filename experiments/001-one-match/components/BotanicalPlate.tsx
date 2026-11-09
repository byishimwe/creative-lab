import { useEffect, useRef, useState } from 'react'
import { ShaderMaterial, Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { generateBotanicalPlate } from '../assets/botanicalArtwork'
import { experienceStore } from '../interaction/experienceStore'
import { PLATE, STUDY_CENTERS } from '../interaction/stageLayout'
import type { MatchMotion } from '../Scene'

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;

  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uPaper;
  uniform sampler2D uEngraving;
  uniform vec3 uFlame;
  uniform float uLight;
  uniform vec3 uMemory;
  uniform vec3 uCenters[3];
  uniform float uFinale;
  uniform float uAssist;
  varying vec2 vUv;
  varying vec3 vWorld;

  void main() {
    vec3 paper = texture2D(uPaper, vUv).rgb;
    vec4 engraving = texture2D(uEngraving, vUv);
    vec2 offset = vWorld.xy - uFlame.xy;
    float d2 = dot(offset, offset) + 1.9 * pow(uFlame.z - vWorld.z, 2.);
    float light = uLight * exp(-d2 * 4.4);
    float warm = uLight * exp(-d2 * 1.7);
    float join = smoothstep(.04, .23, uFinale) *
      smoothstep(0., .18, uFinale * 1.62 - vUv.x * .78 - vUv.y * .45);
    float settle = smoothstep(.13, .82, uFinale);
    float sweep = exp(-pow((vUv.x + vUv.y * .48 - uFinale * 1.8) * 6., 2.)) *
      smoothstep(.02, .23, uFinale) * (1. - smoothstep(.65, 1., uFinale));
    float memory = dot(engraving.rgb, uMemory * uMemory);
    float ink = clamp(dot(engraving.rgb, vec3(1.)), 0., 1.);
    float hint = 0.;
    for (int i = 0; i < 3; i++) {
      float distanceToStudy = distance(vWorld.xy, uCenters[i].xy);
      hint += (1. - step(.999, uMemory[i])) * exp(-distanceToStudy * distanceToStudy * 26.);
    }

    float edge = min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y));
    float rim = (1. - smoothstep(.001, .005, edge)) * .019;
    vec3 color = vec3(.032, .024, .019) + paper * (.045 + light * .88 + warm * .15 + settle * .85);
    color += vec3(.81, .48, .24) * rim * (1. + warm * 5. + settle * 4.);
    color += ink * vec3(.86, .53, .29) * (light * .68 + warm * .19 + settle * .7);
    color += vec3(.88, .49, .24) * memory * (.48 - settle * .36);
    color += vec3(.88, .54, .28) * (engraving.a * join * (.47 + sweep * .22) + ink * sweep * .12);
    color += vec3(.48, .25, .10) * hint * ink * uAssist;
    gl_FragColor = vec4(color, 1.);
  }
`

export default function BotanicalPlate({ motion }: { motion: MatchMotion }) {
  const material = useRef<ShaderMaterial>(null)
  const [textures] = useState(generateBotanicalPlate)
  const [uniforms] = useState(() => ({
    uPaper: { value: textures.paper },
    uEngraving: { value: textures.engraving },
    uFlame: { value: motion.head },
    uLight: { value: 0 },
    uMemory: { value: new Vector3() },
    uCenters: { value: Object.values(STUDY_CENTERS).map(([x, y]) => new Vector3(x, y, 0)) },
    uFinale: { value: 0 },
    uAssist: { value: 0 },
  }))

  useEffect(() => () => {
    textures.paper.dispose()
    textures.engraving.dispose()
  }, [textures])

  useFrame(() => {
    if (!material.current) return
    const uniforms = material.current.uniforms
    const { phase, matchesRemaining, reducedMotion } = experienceStore.getState()
    const { discoveries, elapsed } = experienceStore.frame
    uniforms.uLight.value = motion.intensity
    uniforms.uMemory.value.set(discoveries.root, discoveries.leaf, discoveries.bloom)
    uniforms.uFinale.value = phase === 'COMPLETE' ? 1 : phase === 'FINAL_REVEAL'
      ? Math.min(1, elapsed / (reducedMotion ? 0.55 : 3.4)) : 0
    uniforms.uAssist.value = phase === 'BURNING' && matchesRemaining < 2
      ? (matchesRemaining === 0 ? 0.27 : 0.12) : 0
  })

  return (
    <group position={[PLATE.x, PLATE.y, PLATE.z]}>
      <mesh position={[0, 0, -0.012]} castShadow>
        <boxGeometry args={[PLATE.size, PLATE.size, 0.022]} />
        <meshStandardMaterial color="#352519" roughness={0.88} />
      </mesh>
      <mesh>
        <planeGeometry args={[PLATE.size, PLATE.size]} />
        <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
      </mesh>
    </group>
  )
}
