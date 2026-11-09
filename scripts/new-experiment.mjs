#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { allowedTypes, isValidDate, kigaliDate, labRoot, listExperimentFolders, parseFlags, slugify } from './lib.mjs'

const usage = `Creative Lab — create an independent experiment

Interactive:  npm run lab:new
Automatic:    npm run lab:new -- --name "Magnetic Type" --type hybrid [--date YYYY-MM-DD]
Types:        dom | webgl | hybrid
Notes:        Run from the project root. Restart Vite after adding a new HTML entry.`

async function main() {
  const flags = parseFlags(process.argv.slice(2), ['name', 'type', 'date', 'root', 'help'])
  if (flags.help) { console.log(usage); return }

  let name = flags.name?.trim()
  let type = flags.type?.toLowerCase()
  let rl
  if ((!name || !type) && process.stdin.isTTY) {
    rl = createInterface({ input, output })
    if (!name) name = (await rl.question('Experiment name: ')).trim()
    if (!type) type = (await rl.question('Type (dom / webgl / hybrid): ')).trim().toLowerCase()
    rl.close()
  }

  if (!name || !type) throw new Error(`Both --name and --type are required in non-interactive mode.\n${usage}`)
  if (name.length > 80) throw new Error('Experiment name cannot exceed 80 characters')
  if (!allowedTypes.includes(type)) throw new Error(`Invalid type "${type}". Choose: ${allowedTypes.join(', ')}`)
  const slug = slugify(name)
  if (!slug) throw new Error('Name must contain at least one letter or digit')
  const date = flags.date || kigaliDate()
  if (!isValidDate(date)) throw new Error(`Invalid date: ${date}. Use YYYY-MM-DD.`)

  const root = flags.root ? resolve(flags.root) : labRoot
  const folders = listExperimentFolders(root)
  const maxId = folders.reduce((max, folder) => Math.max(max, Number(folder.slice(0, 3))), 0)
  const id = maxId + 1
  if (id > 999) throw new Error('Creative Lab only supports three-digit IDs (001–999)')
  const folderName = `${String(id).padStart(3, '0')}-${slug}`
  const target = join(root, 'experiments', folderName)
  const temp = join(root, 'experiments', `.${folderName}-tmp`)
  const source = join(labRoot, 'templates', type)
  if (existsSync(target) || existsSync(temp)) throw new Error(`Destination already exists: ${folderName}`)
  if (!existsSync(source)) throw new Error(`Template not found: ${type}`)

  mkdirSync(temp, { recursive: true })
  try {
    const tokens = {
      '__TITLE_HTML__': name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'),
      '__TITLE_JS__': JSON.stringify(name),
      '__TITLE_MD__': name.replace(/\s+/g, ' ').replace(/[\\`*_[\]<>#]/g, '\\$&'),
      '__EXPERIMENT_SLUG__': folderName,
    }
    const placeholders = new RegExp(Object.keys(tokens).join('|'), 'g')
    const render = (path) => readFileSync(path, 'utf8').replace(placeholders, (placeholder) => tokens[placeholder])
    for (const entry of readdirSync(source, { withFileTypes: true })) {
      if (!entry.isFile()) throw new Error(`Unexpected template subdirectory: ${entry.name}`)
      writeFileSync(join(temp, entry.name), render(join(source, entry.name)), 'utf8')
    }
    writeFileSync(join(temp, 'README.md'), render(join(labRoot, 'templates', 'README.md')), 'utf8')
    const metadata = {
      id, slug: folderName, title: name, type, date,
      description: 'Describe the finished experiment here.',
      status: 'draft',
      cover: null, demoUrl: null, postUrl: null, publishedAt: null,
      tags: [], notes: '',
    }
    writeFileSync(join(temp, 'metadata.json'), `${JSON.stringify(metadata, null, 2)}\n`, 'utf8')
    renameSync(temp, target)
    console.log(`\nCreated ${folderName} [${type}]`)
    console.log(`Edit: experiments/${folderName}/App.tsx`)
    console.log(`Document: experiments/${folderName}/README.md`)
    console.log(`Local: http://localhost:5173/experiments/${folderName}/`)
    console.log(`Next: npm run dev (restart Vite if already running)\n`)
  } catch (error) {
    rmSync(temp, { recursive: true, force: true })
    throw error
  }
}

main().catch((error) => { console.error(`Creative Lab: ${error.message}`); process.exitCode = 1 })
