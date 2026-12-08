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
  medium: string
  year: string
  stageDescription: string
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
  fluidColorA: '#E8DFD1',
  fluidColorB: '#D9B68C',
  droneFreqHz: 65.41, // C2
} as const

const CUSTOM_THEMES: Record<string, StudyTheme> = {
  '001-by-firelight': {
    slug: '001-by-firelight',
    subtitle: 'Interactive Diorama',
    tagLabel: 'STUDY 001 • WEBGL',
    medium: 'WebGL / GLSL',
    year: '2026',
    stageDescription:
      'Strike a match and reveal a garden hidden inside a layered paper shadow theatre. Built with real-time WebGL lighting and custom depth shaders.',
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
      {
        id: 'firelight-detail',
        kind: 'image',
        src: '/covers/001-by-firelight.webp',
        alt: 'By Firelight — close study of lantern warmth and bridge reflection',
        caption: 'PLATE 03 / EMBER BLOOM & DISCOVERY',
        detailNote: 'Three matches. Persistent discoveries carved by attention and flame.',
        cropPosition: '52% 58%',
        zoom: 1.32,
      },
    ],
  },
  '002-aftertype': {
    slug: '002-aftertype',
    subtitle: 'Luminous Particle Physics',
    tagLabel: 'STUDY 002 • HYBRID',
    medium: 'Canvas / Physics / Hybrid',
    year: '2026',
    stageDescription:
      'Words become tactile matter suspended in dark space. Type freely, then push, drag, gather, swirl, and flick thousands of luminous grains before they reform.',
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
        id: 'aftertype-detail',
        kind: 'image',
        src: '/covers/002-aftertype.webp',
        alt: 'Aftertype — close dispersion of silver-white particle trajectories',
        caption: 'PLATE 02 / FLUID RIBBON & VELOCITY DRAG',
        detailNote: 'Gesture recognizer translating pointer impulse into radial swirl and flick.',
        cropPosition: '48% 50%',
        zoom: 1.4,
      },
      {
        id: 'aftertype-specimen',
        kind: 'specimen',
        alt: 'Aftertype — kinetic gesture vocabulary specimen',
        caption: 'PLATE 03 / GESTURE VOCABULARY SPECIMEN',
        detailNote: 'Six direct physical forces acting on every character particle.',
        specimenWords: ['PUSH', 'DRAG', 'GATHER', 'SWIRL', 'FLICK', 'REFORM'],
      },
    ],
  },
  '003-the-ordinary-reimagined': {
    slug: '003-the-ordinary-reimagined',
    subtitle: 'Architectural Chiaroscuro',
    tagLabel: 'STUDY 003 • HYBRID',
    medium: 'Three.js / GSAP / Hybrid',
    year: '2026',
    stageDescription:
      'One everyday lamp presented first through sterile e-commerce tropes, then dissolved by a viscous GLSL umber pour and rebuilt through Light as Space.',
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
        caption: 'PLATE 01 / LIGHT AS SPACE',
        detailNote: 'Architectural shadow study honoring materiality over template noise.',
      },
      {
        id: 'ordinary-daylight',
        kind: 'image',
        src: ordinaryDaylightUrl,
        alt: 'The Ordinary, Reimagined — generic daylight retail presentation before dissolution',
        caption: 'PLATE 02 / THE GENERIC TEMPLATE (BEFORE)',
        detailNote: 'Sterile daylight studio conventions prior to the viscous GLSL pour.',
      },
      {
        id: 'ordinary-nocturnal',
        kind: 'image',
        src: ordinaryNocturnalUrl,
        alt: 'The Ordinary, Reimagined — nocturnal warm brass illumination of the AUREN lamp',
        caption: 'PLATE 03 / NOCTURNAL WARMTH (REBUILT)',
        detailNote: 'Chiaroscuro atmosphere calibrated to the object’s own glow.',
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
  const fallbackFrames: StudyStageFrame[] = experiment.cover
    ? [
        {
          id: `${experiment.slug}-cover`,
          kind: 'image',
          src: experiment.cover,
          alt: `${experiment.title} — primary exhibition plate`,
          caption: 'PLATE 01 / EXHIBITION CAPTURE',
          detailNote: experiment.notes ?? experiment.description,
        },
        {
          id: `${experiment.slug}-detail`,
          kind: 'image',
          src: experiment.cover,
          alt: `${experiment.title} — atmospheric detail study`,
          caption: 'PLATE 02 / DETAIL CROP',
          detailNote: 'Interactive study preserved in its autonomous runtime.',
          cropPosition: '50% 45%',
          zoom: 1.28,
        },
      ]
    : [
        {
          id: `${experiment.slug}-specimen`,
          kind: 'specimen',
          alt: `${experiment.title} — architectural study specimen`,
          caption: 'PLATE 01 / STUDY SPECIMEN',
          detailNote: experiment.notes ?? experiment.description,
          specimenWords: (experiment.tags ?? [experiment.type, 'STUDY', code]).slice(0, 6).map((t) => t.toUpperCase()),
        },
      ]

  return {
    slug: experiment.slug,
    subtitle: experiment.tags?.[0]
      ? experiment.tags[0].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : `${typeLabel} Study`,
    tagLabel: `STUDY ${code} • ${typeLabel}`,
    medium: DEFAULT_MEDIUM_BY_TYPE[experiment.type],
    year,
    stageDescription: experiment.notes || experiment.description,
    bgHex: '#0F0F13',
    accentHex: '#E8DFD1',
    accentInkHex: '#0A0A0C',
    lightTintHex: '#D9C8B2',
    fluidColorA: '#E8DFD1',
    fluidColorB: '#8E8A84',
    droneFreqHz: 69.3,
    frames: fallbackFrames,
  }
}
