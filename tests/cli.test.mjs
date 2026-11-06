import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { slugify, isValidDate, kigaliDate } from '../scripts/lib.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
function run(name, args = []) {
  return spawnSync(process.execPath, [join(root, 'scripts', name), ...args], { encoding: 'utf8', cwd: root })
}

test('slugify safely normalizes names', () => {
  assert.equal(slugify('  Déjà Vú / Magnetic Type!  '), 'deja-vu-magnetic-type')
  assert.equal(slugify('../../'), '')
})

test('date helpers enforce real dates', () => {
  assert.equal(isValidDate('2026-02-29'), false)
  assert.equal(isValidDate('2026-11-09'), true)
  assert.match(kigaliDate(new Date('2026-11-08T23:10:00.000Z')), /2026-11-09/)
})

test('generator creates independent DOM, WebGL and Hybrid entries and verifies them', () => {
  const temp = mkdtempSync(join(tmpdir(), 'creative-lab-test-'))
  try {
    for (const [name, type] of [['Magnetic Type', 'dom'], ['Material Study', 'webgl'], ['Tactile Product', 'hybrid']]) {
      const r = run('new-experiment.mjs', ['--name', name, '--type', type, '--date', '2026-11-09', '--root', temp])
      assert.equal(r.status, 0, r.stderr)
    }
    const folders = readdirSync(join(temp, 'experiments'))
    assert.deepEqual(folders.sort(), ['001-magnetic-type', '002-material-study', '003-tactile-product'])
    assert.equal(JSON.parse(readFileSync(join(temp, 'experiments/003-tactile-product/metadata.json'), 'utf8')).type, 'hybrid')
    assert.match(readFileSync(join(temp, 'experiments/001-magnetic-type/App.tsx'), 'utf8'), /const title = "Magnetic Type"/)
    assert.match(readFileSync(join(temp, 'experiments/003-tactile-product/App.tsx'), 'utf8'), /pointer-events-none/)
    const check = run('check-experiments.mjs', ['--root', temp])
    assert.equal(check.status, 0, check.stderr)
    const strict = run('check-experiments.mjs', ['--root', temp, '--strict'])
    assert.equal(strict.status, 1)
    const record = run('record-post.mjs', ['--slug', '001-magnetic-type', '--demo', 'https://example.com/demo', '--post', 'https://example.com/post', '--root', temp])
    assert.equal(record.status, 0, record.stderr)
    assert.equal(JSON.parse(readFileSync(join(temp, 'experiments/001-magnetic-type/metadata.json'), 'utf8')).status, 'published')
    assert.equal(run('check-experiments.mjs', ['--root', temp]).status, 0)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
})

test('generator rejects invalid template without creating a project', () => {
  const temp = mkdtempSync(join(tmpdir(), 'creative-lab-error-'))
  try {
    const invalid = run('new-experiment.mjs', ['--name', 'Not allowed', '--type', 'full-website', '--root', temp])
    assert.equal(invalid.status, 1)
    assert.match(invalid.stderr, /Invalid type/)
  } finally { rmSync(temp, { recursive: true, force: true }) }
})
