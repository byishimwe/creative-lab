import firelightReferenceUrl from '../../../experiments/001-by-firelight/assets/shadow-theatre-reference.png'
import ordinaryDaylightUrl from '../../../experiments/003-the-ordinary-reimagined/assets/ordinary-lamp-hero.webp'
import ordinaryNocturnalUrl from '../../../experiments/003-the-ordinary-reimagined/assets/extraordinary-lamp-hero.jpg'
import { formatIndexCode, type ExperimentRecord } from './experiments'

export type StudyStageFrame = {
  id: string
  kind: 'image' | 'specimen'
  src?: string
  alt: string
  caption: string
  detailNote?: string
  cropPosition?: string
  zoom?: number
  specimenWords?: string[]
}

export type StudyTheme = {
  slug: string
  subtitle: string
  tagLabel: string
  headerLabel: string
  medium: string
  craftList: string[]
  year: string
  stageDescription: string
  heroAccentTop: string
  heroAccentBottom: string
  editorialHeadline: string
  editorialParagraphs: string[]
  craftTitle: string
  craftParagraphs: string[]
  techSpecs: Array<{ label: string; value: string }>
  detailPair: [StudyStageFrame, StudyStageFrame]
  bgHex: string
  accentHex: string
  accentInkHex: string
  lightTintHex: string
  fluidColorA: string
  fluidColorB: string
  droneFreqHz: number
  frames: StudyStageFrame[]
}

export const SANCTUARY_HOME_THEME = {
  bgHex: '#0A0A0C',
  lightTintHex: '#E8DFD1',
  fluidColorA: '#F2EFE9',
  fluidColorB: '#D9B68C',
  droneFreqHz: 65.41, // C2
} as const

const CUSTOM_THEMES: Record<string, StudyTheme> = {
  '001-by-firelight': {
    slug: '001-by-firelight',
    subtitle: 'Interactive Diorama',
    tagLabel: 'STUDY 001 • WEBGL',
    headerLabel: 'STUDY 001 • BY FIRELIGHT',
    medium: 'WebGL / GLSL',
    craftList: ['WebGL & Custom GLSL', 'Real-Time Point Lighting', 'Procedural Web Audio'],
    year: '2026',
    stageDescription:
      'Strike a match and reveal a garden hidden inside a layered paper shadow theatre. Built with real-time WebGL lighting and custom depth shaders.',
    heroAccentTop: 'INTERACTIVE',
    heroAccentBottom: 'DIORAMA',
    editorialHeadline: 'Attention becomes the only light source in the theatre',
    editorialParagraphs: [
      'By Firelight begins in near-total darkness with three wooden matches and a silent paper stage. Instead of presenting an illuminated 3D scene upfront, the work asks the visitor to strike a flame and carry it slowly across layered archival silhouettes.',
      'As the match sweeps across the proscenium, custom depth and warmth shaders carve out botanical reliefs, a stone footbridge, and a distant pavilion—rewarding patience with persistent discoveries before the ember fades.',
    ],
    craftTitle: 'Layered paper depth and flame physics',
    craftParagraphs: [
      'Each cutout plane samples a unified radial light falloff and subtle warm scatter, while a procedural strike-and-burn audio engine synthesizes flint friction, crackle, and harmonic shimmer in real time.',
      'Raycasting remains aligned across offset viewports and DPI scales so every discovery landmark responds accurately to deliberate pointer movement.',
    ],
    techSpecs: [
      { label: 'RENDERER', value: 'Three.js / R3F + Custom GLSL' },
      { label: 'AUDIO', value: 'Procedural Web Audio Synthesis' },
      { label: 'INTERACTION', value: 'Strike Gesture & Flame Carry' },
    ],
    bgHex: '#140D08',
    accentHex: '#E89D48',
    accentInkHex: '#140D08',
    lightTintHex: '#F2B872',
    fluidColorA: '#E89D48',
    fluidColorB: '#8F4A1C',
    droneFreqHz: 73.42, // D2
    frames: [
      {
        id: 'firelight-cover',
        kind: 'image',
        src: '/covers/001-by-firelight.webp',
        alt: 'By Firelight — illuminated paper shadow theatre',
        caption: 'PLATE 01 / THE MATCHBOX & PAPER THEATRE',
        detailNote: 'Real-time warm point-light falloff across layered archival card.',
      },
      {
        id: 'firelight-reference',
        kind: 'image',
        src: firelightReferenceUrl,
        alt: 'By Firelight — architectural paper cut depth study',
        caption: 'PLATE 02 / CUT-PAPER DEPTH ARCHITECTURE',
        detailNote: 'Multi-plane silhouette framing, flora cutouts, and ember atmosphere.',
      },
    ],
    detailPair: [
      {
        id: 'firelight-pair-left',
        kind: 'image',
        src: firelightReferenceUrl,
        alt: 'By Firelight — matchbox striker detail',
        caption: 'DETAIL A / STRIKE & IGNITION',
        detailNote: 'Deliberate friction across the striker ignites one of three finite matches.',
        cropPosition: '22% 55%',
        zoom: 1.24,
      },
      {
        id: 'firelight-pair-right',
        kind: 'image',
        src: '/covers/001-by-firelight.webp',
        alt: 'By Firelight — bridge and lantern glow',
        caption: 'DETAIL B / PERSISTENT DISCOVERY',
        detailNote: 'Landmarks illuminated by sustained attention remain lit across matches.',
        cropPosition: '54% 58%',
        zoom: 1.32,
      },
    ],
  },
  '002-aftertype': {
    slug: '002-aftertype',
    subtitle: 'Luminous Particle Physics',
    tagLabel: 'STUDY 002 • HYBRID',
    headerLabel: 'STUDY 002 • AFTERTYPE',
    medium: 'Canvas / Physics / Hybrid',
    craftList: ['Particle Physics Simulation', 'Gesture Recognition', 'Grapheme Typography'],
    year: '2026',
    stageDescription:
      'Words become tactile matter suspended in dark space. Type freely, then push, drag, gather, swirl, and flick thousands of luminous grains before they reform.',
    heroAccentTop: 'LUMINOUS',
    heroAccentBottom: 'PARTICLES',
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
      { label: 'SIMULATION', value: 'Typed-Array Spring & Force Solver' },
      { label: 'GESTURES', value: 'Push · Drag · Gather · Swirl · Flick' },
      { label: 'TYPOGRAPHY', value: 'Grapheme-Aware Canvas Sampling' },
    ],
    bgHex: '#07080B',
    accentHex: '#F1F5F9',
    accentInkHex: '#07080B',
    lightTintHex: '#CBD5E1',
    fluidColorA: '#F1F5F9',
    fluidColorB: '#64748B',
    droneFreqHz: 82.41, // E2
    frames: [
      {
        id: 'aftertype-cover',
        kind: 'image',
        src: '/covers/002-aftertype.webp',
        alt: 'Aftertype — luminous particle typography suspended in dark void',
        caption: 'PLATE 01 / LUMINOUS TYPOGRAPHIC FIELD',
        detailNote: 'Grapheme-aware particle sampling with spring-return cohesion.',
      },
      {
        id: 'aftertype-specimen',
        kind: 'specimen',
        alt: 'Aftertype — kinetic gesture vocabulary specimen',
        caption: 'PLATE 02 / GESTURE VOCABULARY SPECIMEN',
        detailNote: 'Six direct physical forces acting on every character particle.',
        specimenWords: ['PUSH', 'DRAG', 'GATHER', 'SWIRL', 'FLICK', 'REFORM'],
      },
    ],
    detailPair: [
      {
        id: 'aftertype-pair-left',
        kind: 'image',
        src: '/covers/002-aftertype.webp',
        alt: 'Aftertype — dense glyph contour',
        caption: 'DETAIL A / EQUILIBRIUM & COHESION',
        detailNote: 'Particles settle into crisp typographic contours when forces subside.',
        cropPosition: '48% 36%',
        zoom: 1.38,
      },
      {
        id: 'aftertype-pair-right',
        kind: 'image',
        src: '/covers/002-aftertype.webp',
        alt: 'Aftertype — particle dispersion trails',
        caption: 'DETAIL B / RIBBON & SWIRL TRAJECTORIES',
        detailNote: 'Rotational curl and pointer drag stretch glyphs into luminous ribbons.',
        cropPosition: '60% 68%',
        zoom: 1.45,
      },
    ],
  },
  '003-the-ordinary-reimagined': {
    slug: '003-the-ordinary-reimagined',
    subtitle: 'Architectural Chiaroscuro',
    tagLabel: 'STUDY 003 • HYBRID',
    headerLabel: 'STUDY 003 • THE ORDINARY, REIMAGINED',
    medium: 'Three.js / GSAP / Hybrid',
    craftList: ['Viscous GLSL Pour', 'Scroll Choreography', 'Editorial Chiaroscuro'],
    year: '2026',
    stageDescription:
      'One everyday lamp presented first through sterile e-commerce tropes, then dissolved by a viscous GLSL umber pour and rebuilt through Light as Space.',
    heroAccentTop: 'ARCHITECTURAL',
    heroAccentBottom: 'CHIAROSCURO',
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
      { label: 'DISSOLUTION', value: 'Custom Viscous GLSL Shader Pour' },
      { label: 'CHOREOGRAPHY', value: 'GSAP Scroll & State Transitions' },
      { label: 'THESIS', value: 'AUREN Table Lamp — Light as Space' },
    ],
    bgHex: '#14100D',
    accentHex: '#E5C392',
    accentInkHex: '#14100D',
    lightTintHex: '#D4A76A',
    fluidColorA: '#D4A76A',
    fluidColorB: '#3D2B1F',
    droneFreqHz: 65.41, // C2
    frames: [
      {
        id: 'ordinary-cover',
        kind: 'image',
        src: '/covers/003-the-ordinary-reimagined.jpg',
        alt: 'The Ordinary, Reimagined — AUREN table lamp in architectural concrete chiaroscuro',
        caption: 'PLATE 01 / THE VISCOUS DISSOLUTION',
        detailNote: 'Umber GLSL pour parting generic daylight conventions into nocturnal warmth.',
      },
    ],
    detailPair: [
      {
        id: 'ordinary-pair-left',
        kind: 'image',
        src: ordinaryDaylightUrl,
        alt: 'The Ordinary, Reimagined — generic daylight retail presentation before dissolution',
        caption: 'DETAIL A / BEFORE — GENERIC RETAIL TEMPLATE',
        detailNote: 'Flat daylight studio presentation prior to the GLSL pour.',
      },
      {
        id: 'ordinary-pair-right',
        kind: 'image',
        src: ordinaryNocturnalUrl,
        alt: 'The Ordinary, Reimagined — nocturnal warm brass illumination of the AUREN lamp',
        caption: 'DETAIL B / AFTER — LIGHT AS SPACE',
        detailNote: 'Chiaroscuro atmosphere calibrated to the lamp’s own brass glow.',
      },
    ],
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

  const code = formatIndexCode(experiment.id)
  const typeLabel = experiment.type.toUpperCase()
  const year = experiment.date.slice(0, 4) || '2026'
  const primaryFrame: StudyStageFrame = experiment.cover
    ? {
        id: `${experiment.slug}-cover`,
        kind: 'image',
        src: experiment.cover,
        alt: `${experiment.title} — primary exhibition plate`,
        caption: 'PLATE 01 / EXHIBITION CAPTURE',
        detailNote: experiment.notes ?? experiment.description,
      }
    : {
        id: `${experiment.slug}-specimen`,
        kind: 'specimen',
        alt: `${experiment.title} — architectural study specimen`,
        caption: 'PLATE 01 / STUDY SPECIMEN',
        detailNote: experiment.notes ?? experiment.description,
        specimenWords: (experiment.tags ?? [experiment.type, 'STUDY', code])
          .slice(0, 6)
          .map((t) => t.toUpperCase()),
      }

  const secondaryFrame: StudyStageFrame = experiment.cover
    ? {
        id: `${experiment.slug}-detail`,
        kind: 'image',
        src: experiment.cover,
        alt: `${experiment.title} — atmospheric detail study`,
        caption: 'DETAIL B / SURFACE STUDY',
        detailNote: 'Interactive study preserved in its autonomous runtime.',
        cropPosition: '50% 45%',
        zoom: 1.28,
      }
    : primaryFrame

  return {
    slug: experiment.slug,
    subtitle: experiment.tags?.[0]
      ? experiment.tags[0].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : `${typeLabel} Study`,
    tagLabel: `STUDY ${code} • ${typeLabel}`,
    headerLabel: `STUDY ${code} • ${experiment.title.toUpperCase()}`,
    medium: DEFAULT_MEDIUM_BY_TYPE[experiment.type],
    craftList: [DEFAULT_MEDIUM_BY_TYPE[experiment.type], 'Interactive Motion'],
    year,
    stageDescription: experiment.notes || experiment.description,
    heroAccentTop: typeLabel,
    heroAccentBottom: 'STUDY',
    editorialHeadline: experiment.description,
    editorialParagraphs: [experiment.notes || experiment.description],
    craftTitle: 'Autonomous study architecture',
    craftParagraphs: [
      'Built as a self-contained multi-page entry with its own rendering pipeline and interaction model.',
    ],
    techSpecs: [
      { label: 'MEDIUM', value: DEFAULT_MEDIUM_BY_TYPE[experiment.type] },
      { label: 'YEAR', value: year },
    ],
    detailPair: [primaryFrame, secondaryFrame],
    bgHex: '#0F0F13',
    accentHex: '#E8DFD1',
    accentInkHex: '#0A0A0C',
    lightTintHex: '#D9C8B2',
    fluidColorA: '#E8DFD1',
    fluidColorB: '#8E8A84',
    droneFreqHz: 69.3,
    frames: [primaryFrame],
  }
}
