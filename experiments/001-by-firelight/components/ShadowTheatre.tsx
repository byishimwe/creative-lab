import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MathUtils, ShaderMaterial, Vector2 } from 'three'
import { useFrame } from '@react-three/fiber'
import type { MatchMotion } from '../Scene'
import { generateTheatreArtwork, LAYERS } from '../assets/theatreArtwork'
import { experienceStore } from '../interaction/experienceStore'
import { LANDMARKS, THEATRE, pixelToUv } from '../interaction/stageLayout'
import TheatreFrame from './TheatreFrame'

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.);
    vPosition = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uPaper;
  uniform sampler2D uBlocker;
  uniform vec2 uAperture;
  uniform vec3 uFlame;
  uniform float uLight;
  uniform float uFlash;
  uniform float uBlockerZ;
  uniform float uDepth;
  uniform vec2 uLandmark;
  uniform float uMemory;
  uniform float uAcknowledge;
  uniform float uFinale;
  uniform float uWindows;
  uniform float uQuiet;
  uniform float uAmbient;
  uniform float uIsPavilion;
  varying vec2 vUv;
  varying vec3 vPosition;

  void main() {
    vec4 cutout = texture2D(uPaper, vUv);
    if (cutout.a < .46) discard;

    vec3 delta = uFlame - vPosition;
    float distance2 = dot(delta, delta);
    float direct = uLight * exp(-distance2 * 5.9) * (.38 + .62 * max(0., delta.z) / sqrt(max(.005, distance2)));
    float bounce = (uLight * .09 + uFlash * .23) * exp(-distance2 * 1.95);
    if (uLight > .015 && uBlockerZ > uDepth && uFlame.z > uBlockerZ + .01) {
      // Project the next cutout toward the flame onto this receiver. Two taps soften the edge.
      float along = (uBlockerZ - vPosition.z) / max(.015, delta.z);
      vec2 shadowUV = vUv + delta.xy * along / uAperture;
      if (all(greaterThan(shadowUV, vec2(0.))) && all(lessThan(shadowUV, vec2(1.)))) {
        float shadow = (texture2D(uBlocker, shadowUV - .002).a + texture2D(uBlocker, shadowUV + .002).a) * .5;
        direct *= 1. - .68 * shadow;
      }
    }

    vec2 region = (vUv - uLandmark) * uAperture;
    float locality = exp(-dot(region, region) * 5.);
    float memory = locality * (uMemory + uAcknowledge * .53) * (1. - uFinale);
    float edge = max(0., cutout.a - texture2D(uPaper, vUv + vec2(.0027, .0035)).a);
    vec2 lampOffset = (vUv - vec2(.62,.43)) * vec2(1.13,.87);
    float practical = exp(-dot(lampOffset,lampOffset) * 3.1);
    // The finished box is lit from behind. The front paper catches the smallest wash.
    float backwash = uDepth < .18 ? .81 + .23 * practical : .59 + .36 * practical;
    if (uFinale > .01 && uBlockerZ > uDepth) {
      vec2 shadowUV = vUv + vec2(.012,.014) + lampOffset * .036;
      float cutShadow = texture2D(uBlocker, shadowUV).a;
      backwash *= 1. - cutShadow * .17;
    }

    vec3 paper = cutout.rgb;
    float panes = uIsPavilion * smoothstep(.92,.97,paper.r) * smoothstep(.65,.72,paper.g);
    paper = mix(paper, paper * .53, panes * (1. - uWindows));
    vec3 color = paper * (uAmbient + direct * 1.08 + bounce + uFinale * backwash);
    color += vec3(.28,.124,.044) * memory * (.58 + .42 * edge);
    color += paper * uQuiet;
    color += vec3(.41,.20,.072) * edge * (direct * .81 + uFinale * (.18 + practical * .78));
    color += vec3(.075,.034,.006) * uFinale * practical * (1. - uDepth);
    color += vec3(.16,.094,.043) * panes * uWindows;
    gl_FragColor = vec4(color, 1.);
  }
`

export default function ShadowTheatre({ motion }: { motion: MatchMotion }) {
  const [art] = useState(generateTheatreArtwork)
  const [recognition] = useState(() => new Float32Array(LAYERS.length).fill(-10))
  const run = useRef(-1)
  const materials = useRef<Array<ShaderMaterial | null>>([])
  const [uniforms] = useState(() => LAYERS.map(({ id, z }, index) => {
    const next = LAYERS[index + 1]
    const target = id === 'flowers' || id === 'bridge' || id === 'pavilion' ? LANDMARKS[id] : null
    return {
      uPaper: { value: art.textures[index] },
      uBlocker: { value: art.textures[next ? index + 1 : index] },
      uAperture: { value: new Vector2(THEATRE.width, THEATRE.height) },
      uFlame: { value: motion.lightPosition },
      uLight: { value: 0 },
      uFlash: { value: 0 },
      uBlockerZ: { value: next?.z ?? z },
      uDepth: { value: z },
      uLandmark: { value: new Vector2(...(target ? pixelToUv(target.pixel) : [0, 0])) },
      uMemory: { value: 0 },
      uAcknowledge: { value: 0 },
      uFinale: { value: 0 },
      uWindows: { value: 0 },
      uQuiet: { value: 0 },
      uAmbient: { value: id === 'curtains' ? .14 : id === 'flowers' ? .048 : .022 },
      uIsPavilion: { value: Number(id === 'pavilion') },
    }
  }))

  useLayoutEffect(() => {
    experienceStore.setDiscoveryField(art.field)
    return () => experienceStore.setDiscoveryField(null)
  }, [art])

  useEffect(() => () => {
    art.textures.forEach(texture => texture.dispose())
  }, [art])

  useFrame(() => {
    const state = experienceStore.getState()
    const time = experienceStore.finaleProgress
    const discoveries = experienceStore.frame.discoveries
    if (run.current !== state.run) {
      run.current = state.run
      recognition.fill(-10)
    }
    const full = state.ending === 'complete'
    const quiet = state.ending === 'incomplete' ? MathUtils.smoothstep(time, .15, .8) : 0
    const windows = full ? MathUtils.smoothstep(time, .2, .53) : 0
    for (let i = 0; i < LAYERS.length; i++) {
      const material = materials.current[i]
      if (!material) continue
      const { id, delay } = LAYERS[i]
      const amount = id === 'flowers' || id === 'bridge' || id === 'pavilion' ? discoveries[id] : 0
      if (amount === 1 && recognition[i] < 0) recognition[i] = motion.clock
      const age = Math.max(0, motion.clock - recognition[i])
      const acknowledged = state.reducedMotion ? 0 : Math.max(0, 1 - age / .88)
      const fade = state.reducedMotion ? MathUtils.smoothstep(time, .05, .89)
        : MathUtils.smoothstep(time, delay, Math.min(.93, delay + .34))
      const u = material.uniforms
      u.uLight.value = motion.intensity
      u.uFlash.value = motion.catchLight
      u.uMemory.value = amount === 1 ? .78 : (1 - quiet) * amount * amount * .27
      u.uAcknowledge.value = acknowledged
      u.uFinale.value = full ? fade : 0
      u.uWindows.value = windows
      u.uQuiet.value = quiet * (id === 'curtains' ? .12 : id === 'backing' ? .075 : .018)
    }
  })

  return (
    <group position={[THEATRE.x, THEATRE.y, 0]}>
      <TheatreFrame />
      {LAYERS.map(({ id, z }, i) => (
        <mesh key={id} position={[0, 0, z]}>
          <planeGeometry args={[THEATRE.width, THEATRE.height]} />
          <shaderMaterial ref={material => { materials.current[i] = material }}
            vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms[i]} />
        </mesh>
      ))}
    </group>
  )
}
