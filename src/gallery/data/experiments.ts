export type ExperimentType = 'dom' | 'webgl' | 'hybrid'

export type ExperimentRecord = {
  id: number
  slug: string
  title: string
  description: string
  type: ExperimentType
  date: string
  status: 'draft' | 'published'
  cover: string | null
  demoUrl?: string
  postUrl?: string | null
  publishedAt?: string
  tags?: string[]
  notes?: string
}

const metadataModules = import.meta.glob<ExperimentRecord>('../../../experiments/*/metadata.json', {
  eager: true,
  import: 'default',
})

export const allExperiments: ExperimentRecord[] = Object.values(metadataModules).sort(
  (a, b) => a.id - b.id,
)

export const visibleExperiments: ExperimentRecord[] = import.meta.env.DEV
  ? allExperiments
  : allExperiments.filter((item) => item.status === 'published')

export const publishedCount = allExperiments.filter((item) => item.status === 'published').length

export function formatStudyNumber(id: number): string {
  return String(id).padStart(2, '0')
}

export function formatIndexCode(id: number): string {
  return String(id).padStart(3, '0')
}

export function getExperimentHref(slug: string): string {
  return `/experiments/${slug}/`
}

export function getExperimentSourceUrl(slug: string): string {
  return `https://github.com/byishimwe/creative-lab/tree/main/experiments/${slug}`
}
