#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { allowedTypes, isHttpUrl, isValidDate, kigaliDate, labRoot, listExperimentFolders, parseFlags, readMetadata } from './lib.mjs'

function validate(root, strict = false) {
  const folders = listExperimentFolders(root)
  const errors = []
  const warnings = []
  const seenIds = new Set()
  let published = 0

  for (const folder of folders) {
    const location = join(root, 'experiments', folder)
    let meta
    try { meta = readMetadata(root, folder) }
    catch (error) { errors.push(`${folder}: invalid or missing metadata.json (${error.message})`); continue }

    for (const path of ['index.html', 'main.tsx', 'App.tsx', 'styles.css']) {
      if (!existsSync(join(location, path))) errors.push(`${folder}: missing ${path}`)
    }
    const readmePath = join(location, 'README.md')
    if (!statSync(readmePath, { throwIfNoEntry: false })?.isFile() || !readFileSync(readmePath, 'utf8').trim()) {
      errors.push(`${folder}: requires a non-empty README.md`)
    }
    if (meta.type === 'webgl' || meta.type === 'hybrid') {
      if (!existsSync(join(location, 'Scene.tsx'))) errors.push(`${folder}: missing Scene.tsx`)
    }
    const id = Number(folder.slice(0, 3))
    if (!Number.isInteger(meta.id) || meta.id !== id) errors.push(`${folder}: id doesn't match directory`)
    if (seenIds.has(meta.id)) errors.push(`${folder}: repeated ID ${meta.id}`)
    seenIds.add(meta.id)
    if (meta.slug !== folder) errors.push(`${folder}: slug doesn't match directory`)
    if (!allowedTypes.includes(meta.type)) errors.push(`${folder}: unknown template type`)
    if (typeof meta.title !== 'string' || !meta.title.trim()) errors.push(`${folder}: title is required`)
    if (typeof meta.description !== 'string' || !meta.description.trim() || meta.description === 'Describe the finished experiment here.') warnings.push(`${folder}: add a meaningful description before publishing`)
    if (!isValidDate(meta.date)) errors.push(`${folder}: invalid date`)
    if (!['draft', 'published'].includes(meta.status)) errors.push(`${folder}: status must be draft or published`)
    if (meta.cover !== null && (typeof meta.cover !== 'string' || !meta.cover.startsWith('/'))) errors.push(`${folder}: cover must be null or a root-relative path`)
    if (meta.status === 'published') {
      published += 1
      if (!isHttpUrl(meta.demoUrl)) errors.push(`${folder}: published experiment requires an actual HTTP(S) demoUrl`)
      if (!isHttpUrl(meta.postUrl)) errors.push(`${folder}: published experiment requires an actual HTTP(S) postUrl`)
      if (typeof meta.publishedAt !== 'string' || Number.isNaN(Date.parse(meta.publishedAt))) errors.push(`${folder}: published experiment requires publishedAt timestamp`)
      else if (isValidDate(meta.date) && kigaliDate(new Date(meta.publishedAt)) !== meta.date) warnings.push(`${folder}: published date differs from planned day in Kigali; count it as late, not same-day`)
    } else if (strict) {
      errors.push(`${folder}: still a draft (strict published check)`)
    }
    if (existsSync(join(location, 'index.html'))) {
      const html = readFileSync(join(location, 'index.html'), 'utf8')
      if (!html.includes('src="./main.tsx"')) errors.push(`${folder}: HTML must load its local main.tsx entry`)
    }
    if (existsSync(join(location, 'main.tsx'))) {
      const main = readFileSync(join(location, 'main.tsx'), 'utf8')
      if (!main.includes("'./styles.css'")) errors.push(`${folder}: main.tsx must import local styles.css`)
    }
  }

  if (strict && folders.length === 0) errors.push('No experiments exist for strict publication verification')
  return { folders, published, errors, warnings }
}

function main() {
  const flags = parseFlags(process.argv.slice(2), ['root', 'strict', 'help'])
  if (flags.help) { console.log('Usage: npm run lab:check [-- --strict]'); return }
  const root = flags.root ? resolve(flags.root) : labRoot
  const result = validate(root, Boolean(flags.strict))
  console.log(`Creative Lab: ${result.folders.length} experiment(s), ${result.published} published.`)
  for (const warning of result.warnings) console.warn(`WARNING ${warning}`)
  for (const error of result.errors) console.error(`ERROR ${error}`)
  if (result.errors.length) { process.exitCode = 1; return }
  console.log('Experiment structure and metadata: PASS')
}

main()
