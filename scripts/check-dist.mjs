#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { labRoot, listExperimentFolders } from './lib.mjs'

const dist = join(labRoot, 'dist')
const pages = ['index.html', ...listExperimentFolders().map((slug) => `experiments/${slug}/index.html`)]
const errors = []

for (const page of pages) {
  const file = join(dist, page)
  if (!existsSync(file)) { errors.push(`Missing built HTML: ${page}`); continue }
  const html = readFileSync(file, 'utf8')
  if (!/<html\b/i.test(html) || !/<title>\s*[^<\s][^<]*<\/title>/i.test(html)) {
    errors.push(`Invalid HTML output: ${page}`)
  }
  if (!/<script[^>]+type="module"|<script[^>]+crossorigin[^>]*>/.test(html)) errors.push(`No JavaScript module emitted: ${page}`)
  for (const asset of html.matchAll(/(?:src|href)="(\/assets\/[^"#?]+)"/g)) {
    if (!existsSync(join(dist, asset[1].slice(1)))) errors.push(`Referenced built asset missing for ${page}: ${asset[1]}`)
  }
}

for (const error of errors) console.error(`ERROR ${error}`)
if (errors.length) process.exitCode = 1
else console.log(`Production output: ${pages.length} HTML page(s) and referenced assets verified.`)
