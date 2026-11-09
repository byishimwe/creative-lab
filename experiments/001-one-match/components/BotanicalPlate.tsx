import { useEffect, useRef, useState } from 'react'
import { ShaderMaterial, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { useFrame } from '@react-three/fiber'
import { generateBotanicalPlate } from '../assets/botanicalArtwork'
import { experienceStore } from '../interaction/experienceStore'
import { PLATE, STUDY_CENTERS, STUDY_IDS } from '../interaction/stageLayout'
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
  uniform float uCatch;
  uniform vec3 uMemory;
  uniform vec3 uRecognition;
  uniform vec3 uCenters[3];
  uniform float uFinale;
  uniform float uAssist;
  varying vec2 vUv;
  varying vec3 vWorld;

  void main() {
    float grainEdge = sin(vUv.x * 127.) * .00028 + sin(vUv.x * 457.) * .00015;
    vec2 corner = max(abs(vUv - .5) - .49, 0.);
    if (dot(corner, corner) > .000078 || vUv.y < .0015 + grainEdge) discard;

    vec3 paper = texture2D(uPaper, vUv).rgb;
    vec4 engraving = texture2D(uEngraving, vUv);
    vec2 offset = vWorld.xy - uFlame.xy;
    float lift = uFlame.z - vWorld.z;
    float d2 = dot(offset, offset) + 2.2 * lift * lift;
    float light = uLight * exp(-d2 * 5.2);
    float bounce = (uLight * .12 + uCatch * .24) * exp(-d2 * 1.35);
    float path = vUv.x * .78 + vUv.y * .45;
    float join = smoothstep(.02, .19, uFinale) * smoothstep(0., .21, uFinale * 1.66 - path);
    float settle = smoothstep(.18, .9, uFinale);
    float pass = (path - uFinale * 1.35) * 9.;
    float sweep = exp(-pass * pass) * smoothstep(.04, .24, uFinale) * (1. - smoothstep(.59, .94, uFinale));
    float focal = 1. - .63 * length((vUv - vec2(.41, .68)) * vec2(.89, 1.));
    float gutter = smoothstep(.008, .08, vUv.x);
    float rim = exp(-min(1. - vUv.x, vUv.y) * 137.) * .025;
    float ink = clamp(dot(engraving.rgb, vec3(1.)), 0., 1.);
    float memory = dot(engraving.rgb, uMemory * uMemory);
    float recognition = 0.;
    float hint = 0.;
    for (int i = 0; i < 3; i++) {
      vec2 radial = vWorld.xy - uCenters[i].xy;
      float r2 = dot(radial, radial);
      float age = uRecognition[i];
      float crest = (sqrt(r2) - age * .83) * 5.5;
      recognition += engraving[i] * exp(-crest * crest) * (1. - smoothstep(.13, .88, age));
      hint += (1. - step(.999, uMemory[i])) * exp(-r2 * 26.);
    }

    vec2 room = (vUv - vec2(.13, .85)) * vec2(1., .74);
    float roomLight = .61 + .39 * exp(-dot(room, room) * 2.8);
    vec3 ambient = paper * vec3(.158, .124, .103) * roomLight * mix(.59, 1., gutter);
    vec3 firelight = paper * vec3(1., .72, .45) * (light * .71 + bounce);
    vec3 lamplight = paper * vec3(.97, .91, .81) * settle * focal * mix(.64, 1., gutter);
    float drawn = clamp(ink + engraving.a * join, 0., 1.);
    vec3 color = ambient + firelight * (1. - ink * .58) + lamplight * (1. - drawn * .78);
    color += vec3(.61, .30, .13) * (memory * .35 + ink * light * .16 + recognition * .40) * (1. - settle);
    color += vec3(.79, .43, .21) * (engraving.a * join * (.13 + sweep * .23) + ink * sweep * .10) * (1. - settle);
    float turn = smoothstep(.951, .996, vUv.x - vUv.y);
    color += vec3(.58, .32, .15) * hint * ink * uAssist + rim * (1. + light * 2. + settle);
    color += vec3(.16, .117, .083) * turn * (roomLight * .17 + light * .3 + settle * .59);
    gl_FragColor = vec4(color, 1.);
  }
`

const half = PLATE.size / 2
const signatureOffsets = [0.009, -0.004, 0.013, 0.001, 0.018]
const stitches = [-1.12, -0.76, -0.39, -0.02, 0.35, 0.72, 1.09]

export default function BotanicalPlate({ motion }: { motion: MatchMotion }) {
  const material = useRef<ShaderMaterial>(null)
  const [textures] = useState(generateBotanicalPlate)
  const [cover] = useState(() => new RoundedBoxGeometry(PLATE.size + .25, PLATE.size + .13, .065, 2, .03))
  const [seen] = useState(() => ({ run: -1, dates: [-Infinity, -Infinity, -Infinity] }))
  const [uniforms] = useState(() => ({
    uPaper: { value: textures.paper },
    uEngraving: { value: textures.engraving },
    uFlame: { value: motion.head },
    uLight: { value: 0 },
    uCatch: { value: 0 },
    uMemory: { value: new Vector3() },
    uRecognition: { value: new Vector3(1, 1, 1) },
    uCenters: { value: STUDY_IDS.map(id => new Vector3(...STUDY_CENTERS[id], PLATE.z)) },
    uFinale: { value: 0 },
    uAssist: { value: 0 },
  }))

  useEffect(() => () => {
    textures.paper.dispose()
    textures.engraving.dispose()
    cover.dispose()
  }, [textures, cover])

  useFrame(() => {
    if (!material.current) return
    const uniforms = material.current.uniforms
    const { phase, matchesRemaining, reducedMotion, run } = experienceStore.getState()
    const { discoveries, elapsed } = experienceStore.frame
    if (seen.run !== run) {
      seen.run = run
      seen.dates.fill(-Infinity)
    }
    STUDY_IDS.forEach((id, i) => {
      if (discoveries[id] === 1 && seen.dates[i] === -Infinity) seen.dates[i] = motion.clock
      uniforms.uRecognition.value.setComponent(i, reducedMotion ? 1 : Math.min(1, motion.clock - seen.dates[i]))
    })
    uniforms.uLight.value = motion.intensity
    uniforms.uCatch.value = motion.catchLight
    uniforms.uMemory.value.set(discoveries.root, discoveries.leaf, discoveries.bloom)
    uniforms.uFinale.value = phase === 'COMPLETE' ? 1 : phase === 'FINAL_REVEAL'
      ? Math.min(1, elapsed / (reducedMotion ? 0.55 : 3.4)) : 0
    uniforms.uAssist.value = phase === 'BURNING' && matchesRemaining < 2
      ? (matchesRemaining === 0 ? 0.23 : 0.1) : 0
  })

  return (
    <group position={[PLATE.x, PLATE.y, PLATE.z]}>
      <mesh geometry={cover} position={[-.055, .001, -.1]} castShadow receiveShadow>
        <meshStandardMaterial color="#403d2d" emissive="#161910" emissiveIntensity={.55} roughness={.94} />
      </mesh>
      <mesh position={[-half - .045, 0, -.041]} receiveShadow>
        <boxGeometry args={[.203, PLATE.size + .052, .074]} />
        <meshStandardMaterial color="#51422d" emissive="#392719" emissiveIntensity={.43} roughness={.89} />
      </mesh>
      <mesh position={[half - .42, -half - .10, -.06]} rotation-z={-.23} castShadow receiveShadow>
        <boxGeometry args={[.072, .29, .01]} />
        <meshStandardMaterial color="#763126" emissive="#381511" emissiveIntensity={.4} roughness={.92} />
      </mesh>
      {signatureOffsets.map((offset, i) => (
        <mesh key={offset} position={[-offset / 2, -offset * .57, -.079 + i * .014]} receiveShadow>
          <boxGeometry args={[PLATE.size - .022 + offset, PLATE.size - .007, .013]} />
          <meshStandardMaterial color={i % 2 ? '#a68557' : '#d4b484'}
            emissive="#503823" emissiveIntensity={.56} roughness={.96} />
        </mesh>
      ))}
      <mesh>
        <planeGeometry args={[PLATE.size, PLATE.size]} />
        <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
      </mesh>
      {stitches.map((y, i) => (
        <group key={y} position={[-half + .048, y, .005]}>
          {[-.06, .06].map(x => (
            <mesh key={x} position={[x, .002, .001]}>
              <circleGeometry args={[.014, 9]} />
              <meshBasicMaterial color="#17110b" transparent opacity={.74} />
            </mesh>
          ))}
          <mesh position={[-.006, .008, .007]} rotation-z={Math.PI / 2 + (i % 2 ? .07 : -.08)}>
            <capsuleGeometry args={[.0068, .133, 2, 5]} />
            <meshStandardMaterial color="#9d794d" emissive="#694722" emissiveIntensity={.55} roughness={.96} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
