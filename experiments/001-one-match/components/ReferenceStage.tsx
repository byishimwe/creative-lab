import { useLayoutEffect, useRef, useState } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { CanvasTexture, MathUtils, OrthographicCamera, ShaderMaterial, TextureLoader, Vector2, Vector3 } from 'three'
import type { MatchMotion } from '../Scene'
import referenceUrl from '../assets/shadow-theatre-reference.png'
import { experienceStore } from '../interaction/experienceStore'
import { FINALE_ILLUMINATION_END, INCOMPLETE_QUIET_END, type CameraComposition } from '../interaction/cameraComposition'
import { referenceLandmarkField } from '../interaction/referenceLandmarks'
import { CAMERA_HEIGHT, CAMERA_LEAN, PHOTO_BOX, PHOTO_VIEW, PHOTO_WIDTH, type BoxPosition } from '../interaction/stageLayout'

const vertex = /* glsl */ `
  varying vec2 vScreen;
  void main() {
    vScreen = uv;
    gl_Position = vec4(position.xy, .999, 1.);
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uReference;
  uniform sampler2D uBoxLettering;
  uniform vec2 uScale;
  uniform vec2 uOffset;
  uniform vec2 uBoxOffset;
  uniform float uBoxVisibility;
  uniform vec2 uLightAt;
  uniform float uLight;
  uniform float uFlash;
  uniform float uFinale;
  uniform float uQuiet;
  uniform float uCount;
  uniform vec3 uMemory;
  varying vec2 vScreen;

  vec3 source(vec2 p) {
    return texture2D(uReference, vec2(p.x / 1672., 1. - p.y / 941.)).rgb;
  }

  float rect(vec2 p, vec2 low, vec2 high, float feather) {
    vec2 outside = max(low - p, p - high);
    return 1. - smoothstep(0., feather, max(outside.x, outside.y));
  }

  float side(vec2 p, vec2 a, vec2 b) {
    vec2 d = b - a;
    return (d.x * (p.y - a.y) - d.y * (p.x - a.x)) / length(d);
  }

  float quad(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d, float edge) {
    float border = min(min(side(p, a, b), side(p, b, c)), min(side(p, c, d), side(p, d, a)));
    return smoothstep(-edge, edge, border);
  }

  float oval(vec2 p, vec2 center, vec2 size) {
    vec2 d = (p - center) / size;
    return exp(-dot(d, d) * 1.6);
  }

  float capsule(vec2 p, vec2 start, vec2 finish, float width) {
    vec2 line = finish - start;
    float t = clamp(dot(p - start, line) / dot(line, line), 0., 1.);
    return 1. - smoothstep(width - 2., width + 2., length(p - start - line * t));
  }

  vec2 mirror(vec2 position, vec2 period) {
    return period - abs(mod(position, period * 2.) - period);
  }

  vec3 theatreSource(vec2 p) {
    vec3 color = source(p);
    // Continue the adjacent case edge and tabletop shadow through the red tab.
    float tab = quad(p, vec2(1296., 772.), vec2(1357., 772.),
                        vec2(1329., 879.), vec2(1270., 877.), 8.);
    return mix(color, source(p + vec2(55., 0.)), tab);
  }

  vec3 tabletop(vec2 p, float relocateBox) {
    vec3 color = theatreSource(p);
    // The reference's original lettering is replaced with nearby unlettered wood.
    float title = rect(p, vec2(61., 204.), vec2(554., 361.), 19.);
    color = mix(color, source(vec2(p.x, 70. + (p.y - 204.) * .71)) * 1.13, title);
    float wordmark = rect(p, vec2(61., 32.), vec2(204., 62.), 11.);
    float sound = rect(p, vec2(1485., 32.), vec2(1621., 61.), 11.);
    color = mix(color, source(p + vec2(0., 53.)), max(wordmark, sound));
    float instruction = rect(p, vec2(58., 862.), vec2(337., 893.), 14.);
    float replay = rect(p, vec2(1497., 864.), vec2(1618., 897.), 13.);
    color = mix(color, source(vec2(p.x, p.y * .37 + 580.)), max(instruction, replay));
    // Recover the tabletop beneath the original box and its soft cast shadow.
    if (relocateBox > .5) {
      float boxArea = quad(p, vec2(322., 417.), vec2(526., 444.),
                               vec2(510., 784.), vec2(268., 772.), 26.);
      float shadowArea = .91 * oval(p, vec2(418., 752.), vec2(146., 111.))
        * (1. - smoothstep(790., 854., p.y));
      // Mirror within unoccupied grain so the feather cannot pick up the box or footer ink.
      float grainX = 24. + mirror(vec2(p.x - 247., 0.), vec2(254., 1.)).x;
      color = mix(color, source(vec2(grainX, p.y - 9.)) * 1.22, max(boxArea, shadowArea));
    }
    // Portrait framing reaches beyond the photo. Extend it with real tabletop grain
    // from an unoccupied part of the same image instead of stretching border pixels.
    vec2 excess = max(-p, p - vec2(1672., 941.));
    float extension = smoothstep(0., 57., max(excess.x, excess.y));
    if (extension > 0.) {
      vec2 grain = vec2(45., 395.) + mirror(p * .88 + vec2(27., 96.), vec2(224., 420.));
      color = mix(color, source(grain) * .54, extension);
    }
    return color;
  }

  vec3 coverBoxInk(vec3 box, vec2 label, vec2 low, vec2 high, float paperY) {
    float blend = rect(label, low, high, 1.2);
    float y = paperY + .48 * (label.y - (low.y + high.y) * .5);
    vec2 paper = vec2(350. + label.x - .167 * y, 460. + .122 * label.x + y);
    return mix(box, source(paper), blend);
  }

  vec3 printBoxLabel(vec3 box, vec2 p) {
    // Flatten the photographed label to place the ink on the same slanted paper.
    vec2 offset = p - vec2(350., 460.);
    vec2 label = vec2(offset.x + .167 * offset.y, offset.y - .122 * offset.x) / 1.020374;
    if (label.x < 2. || label.x > 101. || label.y < 12. || label.y > 158.) return box;
    box = coverBoxInk(box, label, vec2(4., 13.5), vec2(98., 27.5), 9.);
    box = coverBoxInk(box, label, vec2(18., 30.), vec2(86., 40.), 45.);
    box = coverBoxInk(box, label, vec2(11., 127.), vec2(90., 138.5), 121.);
    box = coverBoxInk(box, label, vec2(18., 146.), vec2(84., 155.), 162.);
    vec4 ink = texture2D(uBoxLettering, vec2(label.x / 104., 1. - label.y / 174.));
    return mix(box, ink.rgb, ink.a);
  }

  void main() {
    vec2 p = (vScreen - .5) * uScale + uOffset;
    p.y = 941. - p.y;
    vec2 bp = p - uBoxOffset;
    float pool = oval(p, uLightAt, vec2(221., 205.)) * uLight;
    float flare = oval(p, uLightAt, vec2(374., 307.)) * uFlash;
    vec3 color = tabletop(p, step(1., length(uBoxOffset))) * (mix(.61, 1., uFinale) + pool * .81 + flare * .28);
    color *= 1. - .42 * uBoxVisibility * step(1., length(uBoxOffset)) * oval(bp, vec2(409., 717.), vec2(104., 98.));
    float theatre = quad(p, vec2(598., 76.), vec2(1457., 68.), vec2(1514., 795.), vec2(561., 804.), 5.);
    float handle = rect(p, vec2(995., 56.), vec2(1114., 73.), 5.);
    float aperture = quad(p, vec2(642., 116.), vec2(1420., 111.), vec2(1471., 698.), vec2(612., 700.), 8.);
    vec3 plate = theatreSource(p);
    float memory =
        uMemory.x * oval(p, vec2(779., 605.), vec2(132., 119.))
      + uMemory.y * oval(p, vec2(979., 542.), vec2(153., 94.))
      + uMemory.z * oval(p, vec2(1198., 432.), vec2(163., 129.));
    float inside = min(1., .026 + pool * .73 + flare * .36 + memory * .24 + uQuiet * .024);
    float caseLight = min(1., .66 + pool * .64 + flare * .32 + uQuiet * .12);
    vec3 stage = plate * mix(caseLight, inside, aperture);
    stage = mix(stage, plate, uFinale);
    color = mix(color, stage, max(theatre, handle));

    float sleeve = quad(bp, vec2(340., 445.), vec2(495., 465.), vec2(469., 673.), vec2(307., 651.), 3.5);
    float drawer = quad(bp, vec2(325., 636.), vec2(468., 657.), vec2(441., 752.), vec2(299., 728.), 3.5);
    float object = max(sleeve, drawer);
    vec3 box = printBoxLabel(source(bp), bp);
    float empty =
        step(uCount, .5) * capsule(bp, vec2(343., 650.), vec2(333., 708.), 11.)
      + step(uCount, 1.5) * capsule(bp, vec2(377., 657.), vec2(368., 719.), 11.)
      + step(uCount, 2.5) * capsule(bp, vec2(415., 666.), vec2(408., 717.), 12.);
    float underSleeve = smoothstep(0., 3., -side(bp, vec2(463., 667.), vec2(310., 644.)));
    vec3 drawerWood = source(vec2(393. + (bp.x - 379.) * .10, bp.y));
    box = mix(box, drawerWood * .68, clamp(empty, 0., 1.) * underSleeve);
    float boxLight = mix(.72, 1., uFinale) + pool * .69 + flare * .27;
    color = mix(color, box * boxLight, object * uBoxVisibility);
    gl_FragColor = vec4(color, 1.);
  }
`

const boxLabelLines = [
  { text: 'One Match', font: '650 18px', baseline: 27 },
  { text: 'The Night Garden', font: 'italic 600 8.5px', baseline: 39 },
  { text: 'Firelight Stories', font: '650 10px', baseline: 137 },
  { text: 'A Minute at a Time', font: '650 7.5px', baseline: 154 },
]

export default function ReferenceStage({ motion, box, composition }: {
  motion: MatchMotion; box: BoxPosition; composition: CameraComposition
}) {
  const reference = useLoader(TextureLoader, referenceUrl)
  const material = useRef<ShaderMaterial>(null)
  const { camera, invalidate } = useThree()
  const [projected] = useState(() => new Vector3())
  const [uniforms] = useState(() => ({
    uReference: { value: reference },
    uBoxLettering: { value: null },
    uScale: { value: new Vector2() },
    uOffset: { value: new Vector2() },
    uBoxOffset: { value: new Vector2() },
    uBoxVisibility: { value: 1 },
    uLightAt: { value: new Vector2() },
    uLight: { value: 0 },
    uFlash: { value: 0 },
    uFinale: { value: 0 },
    uQuiet: { value: 0 },
    uCount: { value: 3 },
    uMemory: { value: new Vector3() },
  }))

  useLayoutEffect(() => {
    experienceStore.setDiscoveryField(referenceLandmarkField)
    return () => experienceStore.setDiscoveryField(null)
  }, [])

  useLayoutEffect(() => {
    const labelUniform = material.current?.uniforms.uBoxLettering
    const canvas = document.createElement('canvas')
    const scale = 3
    canvas.width = 104 * scale
    canvas.height = 174 * scale
    const context = canvas.getContext('2d')
    if (!context || !labelUniform) return

    const texture = new CanvasTexture(canvas)
    labelUniform.value = texture
    context.scale(scale, scale)
    context.fillStyle = '#321b08'
    context.textAlign = 'center'

    const print = () => {
      if (labelUniform.value !== texture) return
      context.clearRect(0, 0, 104, 174)
      for (const line of boxLabelLines) {
        context.font = `${line.font} Newsreader, Georgia, serif`
        context.fillText(line.text, 51, line.baseline, 90)
      }
      texture.needsUpdate = true
      invalidate()
    }

    print()
    void Promise.allSettled(boxLabelLines.map(({ font, text }) => document.fonts.load(`${font} Newsreader`, text))).then(print)
    return () => {
      labelUniform.value = null
      texture.dispose()
    }
  }, [invalidate])

  useFrame(() => {
    if (!material.current || !(camera instanceof OrthographicCamera)) return
    const u = material.current.uniforms
    const incline = Math.cos(Math.atan(CAMERA_LEAN / CAMERA_HEIGHT))
    const horizontal = PHOTO_VIEW.width / PHOTO_WIDTH
    const vertical = PHOTO_VIEW.height / PHOTO_VIEW.worldHeight
    u.uScale.value.set((camera.right - camera.left) * horizontal, (camera.top - camera.bottom) * vertical)
    u.uOffset.value.set(
      PHOTO_VIEW.width * .5 + (camera.position.x - PHOTO_VIEW.x) * horizontal,
      PHOTO_VIEW.height * .5 + (camera.position.y + CAMERA_LEAN - PHOTO_VIEW.y) * incline * vertical,
    )
    u.uBoxOffset.value.set((box.boxX - PHOTO_BOX.x) * horizontal, -(box.boxY - PHOTO_BOX.y) * incline * vertical)
    u.uBoxVisibility.value = 1 - MathUtils.smoothstep(composition.blend, .12, .72)

    projected.copy(motion.lightPosition).project(camera)
    u.uLightAt.value.set(
      projected.x * .5 * u.uScale.value.x + u.uOffset.value.x,
      PHOTO_VIEW.height - (projected.y * .5 * u.uScale.value.y + u.uOffset.value.y),
    )

    const { ending, reducedMotion } = experienceStore.getState()
    const { discoveries } = experienceStore.frame
    const time = experienceStore.finaleProgress
    const quiet = ending === 'incomplete' ? MathUtils.smoothstep(time, .1, INCOMPLETE_QUIET_END) : 0
    const memory = (amount: number) => amount === 1 ? 1 : amount * amount * .32 * (1 - quiet)
    u.uMemory.value.set(memory(discoveries.flowers), memory(discoveries.bridge), memory(discoveries.pavilion))
    u.uLight.value = motion.intensity
    u.uFlash.value = motion.catchLight
    u.uCount.value = experienceStore.matchesInBox
    u.uFinale.value = ending === 'complete' ? MathUtils.smoothstep(time, reducedMotion ? .02 : .15, FINALE_ILLUMINATION_END) : 0
    u.uQuiet.value = quiet
  })

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment}
        uniforms={uniforms} depthWrite={false} depthTest={false} toneMapped={false} />
    </mesh>
  )
}
