import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const labRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const allowedTypes = Object.freeze(['dom', 'webgl', 'hybrid'])

export function slugify(input) {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52)
    .replace(/-+$/g, '')
}

export function parseFlags(argv, allowed) {
  const flags = {}
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (!arg.startsWith('--')) throw new Error(`Unexpected argument: ${arg}`)
    const key = arg.slice(2)
    if (!allowed.includes(key)) throw new Error(`Unknown option: --${key}`)
    if (key === 'help' || key === 'strict') {
      flags[key] = true
      continue
    }
    const value = argv[++i]
    if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for --${key}`)
    flags[key] = value
  }
  return flags
}

export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value
}

export function kigaliDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Kigali', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date)
  const value = Object.fromEntries(parts.filter((p) => p.type !== 'literal').map((p) => [p.type, p.value]))
  return `${value.year}-${value.month}-${value.day}`
}

export function listExperimentFolders(root = labRoot) {
  const folder = join(root, 'experiments')
  if (!existsSync(folder)) return []
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d{3}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.name))
    .map((entry) => entry.name)
    .sort()
}

export function readMetadata(root, slug) {
  return JSON.parse(readFileSync(join(root, 'experiments', slug, 'metadata.json'), 'utf8'))
}

export function isHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value)
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname)
  } catch {
    return false
  }
}
