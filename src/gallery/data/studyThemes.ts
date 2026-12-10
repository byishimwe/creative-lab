import firelightReferenceUrl from '../../../experiments/001-by-firelight/assets/shadow-theatre-reference.png'
import ordinaryDaylightUrl from '../../../experiments/003-the-ordinary-reimagined/assets/ordinary-lamp-hero.webp'
import ordinaryNocturnalUrl from '../../../experiments/003-the-ordinary-reimagined/assets/extraordinary-lamp-hero.jpg'
import type { ExperimentRecord } from './experiments'

export type StudyStageFrame = {
  id: string
  kind: 'image' | 'specimen'
  src?: string
  alt: string
  caption: string
  detailNote?: string
  specimenWords?: string[]
}

export type StudyTheme = {
  slug: string
  premise: string
  medium: string
  year: string
  stageDescription: string
  editorialHeadline: string
  editorialParagraphs: string[]
  craftTitle: string
  craftParagraphs: string[]
  techSpecs: Array<{ label: string; value: string }>
  primaryPlate: StudyStageFrame
  secondaryPlates: StudyStageFrame[]
  bgHex: string
  accentHex: string
  accentInkHex: string
  droneFreqHz: number
}

export const HORIZON_HOME_THEME = {
  bgHex: '#EDE9E2',
  droneFreqHz: 110.0, // A2 warm dawn harmonic
} as const

const CUSTOM_THEMES: Record<string, StudyTheme> = {
  '001-by-firelight': {
    slug: '001-by-firelight',
    premise: 'Interactive shadow theatre',
    medium: 'WebGL / GLSL',
    year: '2026',
    stageDescription:
      'Strike a match and reveal a garden hidden inside a layered paper shadow theatre. Built with real-time WebGL lighting and custom depth shaders.',
    editorialHeadline: 'Attention becomes the only light source in the theatre',
    editorialParagraphs: [
      'By Firelight begins in near-total darkness with three wooden matches and a silent paper stage. Instead of presenting an illuminated 3D scene upfront, the work asks the visitor to strike a flame and carry it slowly across layered archival silhouettes.',
      'As the match sweeps across the proscenium, custom depth and warmth shaders carve out botanical reliefs, a stone footbridge, and a distant pavilion—rewarding patience with persistent discoveries before the ember fades.',
    ],
    craftTitle: 'Layered paper depth and flame physics',
    craftParagraphs: [
      'Each cutout plane samples a unified radial light falloff and subtle warm scatter, while a procedural strike-and-burn audio engine synthesizes flint friction, crackle, and harmonic shimmer in real time.',
      'Raycasting remains aligned across offset viewports and pixel-density scales so every discovery landmark responds accurately to deliberate pointer movement.',
    ],
    techSpecs: [
      { label: 'Renderer', value: 'Three.js / R3F + Custom GLSL' },
      { label: 'Audio', value: 'Procedural Web Audio synthesis' },
      { label: 'Interaction', value: 'Strike gesture & flame carry' },
    ],
    primaryPlate: {
      id: 'firelight-cover',
      kind: 'image',
      src: '/covers/001-by-firelight.webp',
      alt: 'By Firelight — illuminated paper shadow theatre',
      caption: 'Plate 01 · The matchbox and paper theatre',
      detailNote: 'Real-time warm point-light falloff across layered archival card.',
    },
    secondaryPlates: [
      {
        id: 'firelight-reference',
        kind: 'image',
        src: firelightReferenceUrl,
        alt: 'By Firelight — architectural paper cut depth study',
        caption: 'Plate 02 · Cut-paper depth architecture',
        detailNote: 'Multi-plane silhouette framing, flora cutouts, and ember atmosphere.',
      },
    ],
    bgHex: '#140D08',
    accentHex: '#E89D48',
    accentInkHex: '#140D08',
    droneFreqHz: 146.83, // D3 warm ember resonance
  },
  '002-aftertype': {
    slug: '002-aftertype',
    premise: 'Living particle typography',
    medium: 'Canvas / Physics / Hybrid',
    year: '2026',
    stageDescription:
      'Words become tactile matter suspended in dark space. Type freely, then push, drag, gather, swirl, and flick thousands of luminous grains before they reform.',
    editorialHeadline: 'Typography treated as responsive physical matter',
    editorialParagraphs: [
      'Aftertype strips away static font rendering and samples any typed phrase—including accents and emojis—into thousands of autonomous luminous particles anchored by spring-return targets.',
      'A dedicated gesture state machine distinguishes gentle hovering from dragging, circular swirling, gathering, and high-velocity flicks, letting visitors sculpt language with their hands before watching it settle back into legibility.',
    ],
    craftTitle: 'Zero-allocation particle buffers at 60fps',
    craftParagraphs: [
      'Retargeting text preserves existing particle identities and typed-array velocity buffers so letters morph fluidly without frame hitches or abrupt resets.',
      'Motion forces scale smoothly under reduced-motion settings while keeping full keyboard typing and pointer gestures intact.',
    ],
    techSpecs: [
      { label: 'Simulation', value: 'Typed-array spring & force solver' },
      { label: 'Gestures', value: 'Push · Drag · Gather · Swirl · Flick' },
      { label: 'Typography', value: 'Grapheme-aware canvas sampling' },
    ],
    primaryPlate: {
      id: 'aftertype-cover',
      kind: 'image',
      src: '/covers/002-aftertype.webp',
      alt: 'Aftertype — luminous particle typography suspended in dark void',
      caption: 'Plate 01 · Luminous typographic field',
      detailNote: 'Grapheme-aware particle sampling with spring-return cohesion.',
    },
    secondaryPlates: [
      {
        id: 'aftertype-specimen',
        kind: 'specimen',
        alt: 'Aftertype — kinetic gesture vocabulary specimen',
        caption: 'Plate 02 · Gesture vocabulary specimen',
        detailNote: 'Six direct physical forces acting on every character particle.',
        specimenWords: ['Push', 'Drag', 'Gather', 'Swirl', 'Flick', 'Reform'],
      },
    ],
    bgHex: '#07080B',
    accentHex: '#F1F5F9',
    accentInkHex: '#07080B',
    droneFreqHz: 164.81, // E3 crisp silver resonance
  },
  '003-the-ordinary-reimagined': {
    slug: '003-the-ordinary-reimagined',
    premise: 'Light as space',
    medium: 'Three.js / GSAP / Hybrid',
    year: '2026',
    stageDescription:
      'One everyday lamp presented first through sterile e-commerce tropes, then dissolved by a viscous GLSL umber pour and rebuilt through Light as Space.',
    editorialHeadline: 'Letting the character of an object dictate its digital stage',
    editorialParagraphs: [
      'The Ordinary, Reimagined opens as a deliberately generic daylight product page—complete with sterile badges, clinical grid cards, and retail boilerplate—for a quiet architectural lamp.',
      'Moments later, a viscous GLSL umber pour sweeps across the screen, dissolving the template noise and rebuilding the experience around the object’s own nature: warm brass illumination, deep concrete shadow, and Light as Space.',
    ],
    craftTitle: 'From daylight retail grid to nocturnal warmth',
    craftParagraphs: [
      'A custom fragment-shader displacement wave bridges two opposing art directions inside a single continuous scroll narrative orchestrated with GSAP.',
      'Typography, contrast ratios, and spatial pacing shift dynamically as the lamp’s glow replaces flat ambient light.',
    ],
    techSpecs: [
      { label: 'Dissolution', value: 'Custom viscous GLSL shader pour' },
      { label: 'Choreography', value: 'GSAP scroll & state transitions' },
      { label: 'Thesis', value: 'Auren Table Lamp — Light as Space' },
    ],
    primaryPlate: {
      id: 'ordinary-cover',
      kind: 'image',
      src: '/covers/003-the-ordinary-reimagined.jpg',
      alt: 'The Ordinary, Reimagined — Auren table lamp in architectural concrete chiaroscuro',
      caption: 'Plate 01 · The viscous dissolution',
      detailNote: 'Umber GLSL pour parting generic daylight conventions into nocturnal warmth.',
    },
    secondaryPlates: [
      {
        id: 'ordinary-before',
        kind: 'image',
        src: ordinaryDaylightUrl,
        alt: 'The Ordinary, Reimagined — generic daylight retail presentation before dissolution',
        caption: 'Before · Generic retail template',
        detailNote: 'Flat daylight studio presentation prior to the GLSL pour.',
      },
      {
        id: 'ordinary-after',
        kind: 'image',
        src: ordinaryNocturnalUrl,
        alt: 'The Ordinary, Reimagined — nocturnal warm brass illumination of the Auren lamp',
        caption: 'After · Light as space',
        detailNote: 'Chiaroscuro atmosphere calibrated to the lamp’s own brass glow.',
      },
    ],
    bgHex: '#14100D',
    accentHex: '#E5C392',
    accentInkHex: '#14100D',
    droneFreqHz: 130.81, // C3 warm umber resonance
  },
}

const DEFAULT_MEDIUM_BY_TYPE: Record<ExperimentRecord['type'], string> = {
  webgl: 'WebGL / GLSL',
  hybrid: 'Three.js / DOM / Hybrid',
  dom: 'DOM / Motion / CSS',
}

export function getStudyTheme(experiment: ExperimentRecord): StudyTheme {
  const custom = CUSTOM_THEMES[experiment.slug]
  if (custom) return custom

  const typeLabel = experiment.type === 'webgl' ? 'WebGL' : experiment.type === 'hybrid' ? 'Hybrid' : 'DOM'
  const year = experiment.date.slice(0, 4) || '2026'
  const primaryPlate: StudyStageFrame = experiment.cover
    ? {
        id: `${experiment.slug}-cover`,
        kind: 'image',
        src: experiment.cover,
        alt: `${experiment.title} — primary exhibition plate`,
        caption: 'Plate 01 · Exhibition capture',
        detailNote: experiment.notes ?? experiment.description,
      }
    : {
        id: `${experiment.slug}-specimen`,
        kind: 'specimen',
        alt: `${experiment.title} — architectural study specimen`,
        caption: 'Plate 01 · Study specimen',
        detailNote: experiment.notes ?? experiment.description,
        specimenWords: (experiment.tags ?? [typeLabel, 'Study']).slice(0, 6),
      }

  return {
    slug: experiment.slug,
    premise: experiment.description,
    medium: DEFAULT_MEDIUM_BY_TYPE[experiment.type],
    year,
    stageDescription: experiment.notes || experiment.description,
    editorialHeadline: experiment.description,
    editorialParagraphs: [experiment.notes || experiment.description],
    craftTitle: 'Autonomous study architecture',
    craftParagraphs: [
      'Built as a self-contained multi-page entry with its own rendering pipeline and interaction model.',
    ],
    techSpecs: [
      { label: 'Medium', value: DEFAULT_MEDIUM_BY_TYPE[experiment.type] },
      { label: 'Year', value: year },
    ],
    primaryPlate,
    secondaryPlates: [],
    bgHex: '#0F0F13',
    accentHex: '#E8DFD1',
    accentInkHex: '#0A0A0C',
    droneFreqHz: 116.54,
  }
}
