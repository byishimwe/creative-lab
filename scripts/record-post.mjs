#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { isHttpUrl, kigaliDate, labRoot, listExperimentFolders, parseFlags } from './lib.mjs'

function main() {
  const flags = parseFlags(process.argv.slice(2), ['slug', 'demo', 'post', 'cover', 'root', 'help'])
  if (flags.help) {
    console.log('Usage: npm run lab:record -- --slug 001-my-study --demo https://... --post https://... [--cover /path.png]')
    return
  }
  if (!flags.slug || !flags.demo || !flags.post) throw new Error('Provide --slug, --demo and --post: this command records REAL existing public links; it does not upload or publish anything')
  const root = flags.root ? resolve(flags.root) : labRoot
  if (!listExperimentFolders(root).includes(flags.slug)) throw new Error(`Unknown experiment: ${flags.slug}`)
  if (!isHttpUrl(flags.demo) || !isHttpUrl(flags.post)) throw new Error('Demo and public-post links must be real HTTP(S) URLs')
  if (flags.cover && !flags.cover.startsWith('/')) throw new Error('Cover must be a root-relative path')
  const filename = join(root, 'experiments', flags.slug, 'metadata.json')
  const data = JSON.parse(readFileSync(filename, 'utf8'))
  if (data.status === 'published') throw new Error('Already recorded as published; edit metadata.json if a correction is required')
  data.demoUrl = flags.demo
  data.postUrl = flags.post
  data.publishedAt = new Date().toISOString()
  data.status = 'published'
  if (flags.cover) data.cover = flags.cover
  writeFileSync(filename, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  console.log(`Recorded published links for ${flags.slug} (${kigaliDate()}). This command does not publish to social platforms.`)
  if (data.date !== kigaliDate()) console.warn(`NOTE: Scheduled experiment date ${data.date} differs from today's Kigali date ${kigaliDate()}; don't count this as same-day publishing without independent evidence.`)
}

try { main() } catch (error) { console.error(`Creative Lab: ${error.message}`); process.exitCode = 1 }
