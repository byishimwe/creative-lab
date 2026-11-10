import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'

const ARTIFACTS_DIR = 'experiments/002-aftertype/qa-artifacts'
mkdirSync(ARTIFACTS_DIR, { recursive: true })

async function run() {
  console.log('--- STARTING AFTERTYPE BROWSER VERIFICATION ---')

  const previewServer = await preview({ preview: { port: 4173 } })
  const baseUrl = 'http://localhost:4173/experiments/002-aftertype/'
  console.log(`Preview server running at ${baseUrl}`)

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
  })

  const errors = []
  const pageErrors = []

  const context = await browser.newContext({
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 2,
  })

  const page = await context.newPage()
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error('[Browser Error]', msg.text())
      errors.push(msg.text())
    }
  })
  page.on('pageerror', (err) => {
    console.error('[Page Crash/Error]', err.message)
    pageErrors.push(err.message)
  })

  // -------------------------------------------------------------
  // RUN 1: Opening & Intro at 1440x810
  // -------------------------------------------------------------
  console.log('Navigating to Aftertype direct route...')
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1400) // Allow intro headline to form

  // 1. Opening at 1440x810
  await page.screenshot({ path: join(ARTIFACTS_DIR, '01-intro-1440x810.png') })
  console.log('Captured 01-intro-1440x810.png')

  // 2. Intro after hover disturbance
  // Move pointer through the central particle headline
  await page.mouse.move(720, 360)
  await page.mouse.move(760, 370)
  await page.mouse.move(800, 380)
  await page.waitForTimeout(100)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '02-intro-hover-wake.png') })
  console.log('Captured 02-intro-hover-wake.png')

  // -------------------------------------------------------------
  // RUN 2: Direct typing from intro with "Nick!"
  // -------------------------------------------------------------
  console.log('Direct typing "Nick!" from intro...')
  await page.keyboard.press('N')
  await page.waitForTimeout(100)
  await page.keyboard.type('ick!')
  await page.waitForTimeout(600) // Allow particles to morph and settle

  // -------------------------------------------------------------
  // RUN 3: CTA Pathway with "HELLO" -> "AFTERTYPE"
  // -------------------------------------------------------------
  console.log('Clicking About to return to intro...')
  await page.getByLabel('About Aftertype').click()
  await page.waitForTimeout(600)

  console.log('Clicking "Start playing"...')
  await page.getByRole('button', { name: 'Start playing' }).click()
  await page.waitForTimeout(900) // Morph into HELLO

  // 3. HELLO settled at 1440x810
  await page.screenshot({ path: join(ARTIFACTS_DIR, '03-hello-settled.png') })
  console.log('Captured 03-hello-settled.png')

  // 4. HELLO during long drag ribbon
  console.log('Performing long drag on HELLO...')
  await page.mouse.move(720, 400)
  await page.mouse.down()
  // Drag diagonally to pull flowing ribbons
  for (let i = 0; i < 15; i++) {
    await page.mouse.move(720 + i * 20, 400 - i * 8)
    await page.waitForTimeout(16)
  }
  await page.screenshot({ path: join(ARTIFACTS_DIR, '04-hello-drag-ribbon.png') })
  console.log('Captured 04-hello-drag-ribbon.png')
  await page.mouse.up()

  // Retype to AFTERTYPE
  console.log('Retyping to AFTERTYPE...')
  const input = page.getByLabel('Text to render as particles')
  await input.fill('AFTERTYPE')
  await page.waitForTimeout(900)

  // 5. Strong clockwise vortex
  console.log('Performing circular gesture for vortex...')
  const cx = 720
  const cy = 400
  const r = 90
  await page.mouse.move(cx + r, cy)
  await page.mouse.down()
  for (let i = 0; i <= 24; i++) {
    const angle = -(i / 12) * Math.PI // CW rotation
    await page.mouse.move(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r)
    await page.waitForTimeout(18)
  }
  await page.screenshot({ path: join(ARTIFACTS_DIR, '05-swirl-vortex.png') })
  console.log('Captured 05-swirl-vortex.png')
  await page.mouse.up()

  // 6. Fast burst near center
  console.log('Performing fast flick stroke...')
  await page.mouse.move(400, 400)
  await page.mouse.down()
  await page.mouse.move(950, 410, { steps: 3 }) // High velocity flick
  await page.waitForTimeout(40)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '06-fast-burst.png') })
  console.log('Captured 06-fast-burst.png')
  await page.mouse.up()

  // 7. Re-forming word shortly after release
  await page.waitForTimeout(250) // Mid-recovery
  await page.screenshot({ path: join(ARTIFACTS_DIR, '07-reforming-word.png') })
  console.log('Captured 07-reforming-word.png')
  await page.waitForTimeout(800) // Settle completely

  // Generate official gallery cover (16:9 capture of AFTERTYPE)
  console.log('Generating official gallery cover public/covers/002-aftertype.webp...')
  const coverWebpBase64 = await page.evaluate(() => {
    const canvas = document.querySelector('canvas')
    if (!canvas) throw new Error('Canvas not found')
    return canvas.toDataURL('image/webp', 0.92)
  })
  const base64Data = coverWebpBase64.replace(/^data:image\/webp;base64,/, '')
  writeFileSync('public/covers/002-aftertype.webp', Buffer.from(base64Data, 'base64'))
  console.log('Saved public/covers/002-aftertype.webp')

  // 8. Long phrase layout at 1280x720
  console.log('Testing long phrase at 1280x720...')
  await page.setViewportSize({ width: 1280, height: 720 })
  await input.fill('THIS IS AN ARTWORK')
  await page.waitForTimeout(800)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '08-long-phrase-1280x720.png') })
  console.log('Captured 08-long-phrase-1280x720.png')

  // -------------------------------------------------------------
  // RUN 4: Mobile Viewports
  // -------------------------------------------------------------
  // 9. Portrait intro at 390x844
  console.log('Testing portrait mobile 390x844...')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('About Aftertype').click()
  await page.waitForTimeout(800)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '09-portrait-intro-390x844.png') })
  console.log('Captured 09-portrait-intro-390x844.png')

  // 10. Portrait active state
  await page.getByRole('button', { name: 'Start playing' }).click()
  await page.waitForTimeout(800)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '10-portrait-active-390x844.png') })
  console.log('Captured 10-portrait-active-390x844.png')

  // 11. Portrait drag and release at 360x740
  console.log('Testing portrait mobile 360x740...')
  await page.setViewportSize({ width: 360, height: 740 })
  await page.mouse.move(180, 370)
  await page.mouse.down()
  await page.mouse.move(240, 320, { steps: 5 })
  await page.screenshot({ path: join(ARTIFACTS_DIR, '11-portrait-drag-360x740.png') })
  console.log('Captured 11-portrait-drag-360x740.png')
  await page.mouse.up()
  await page.waitForTimeout(600)

  // 12. Landscape phone at 844x390
  console.log('Testing landscape mobile 844x390...')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(600)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '12-landscape-844x390.png') })
  console.log('Captured 12-landscape-844x390.png')

  // 13. Tablet at 1024x768
  console.log('Testing tablet 1024x768...')
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.waitForTimeout(600)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '13-tablet-1024x768.png') })
  console.log('Captured 13-tablet-1024x768.png')

  // 14. Reduced motion view
  console.log('Testing reduced motion view...')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '14-reduced-motion.png') })
  console.log('Captured 14-reduced-motion.png')

  // 15. Empty state after Clear
  console.log('Testing empty state after Clear...')
  const clearButton = page.getByRole('button', { name: 'Clear' })
  if (await clearButton.isVisible()) {
    await clearButton.click()
  } else {
    await input.fill('')
  }
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '15-empty-clear-state.png') })
  console.log('Captured 15-empty-clear-state.png')

  // 16. Help dialog
  console.log('Testing Help dialog...')
  await page.getByRole('button', { name: 'Help' }).click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '16-help-overlay.png') })
  console.log('Captured 16-help-overlay.png')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  // -------------------------------------------------------------
  // RUN 5: Resilience & Rapid Typing Stress Test
  // -------------------------------------------------------------
  console.log('Stress testing 20 rapid retypes...')
  const stressWords = [
    'A', 'GO', 'FLOW', 'WAVE', 'RHYTHM', 'PULSE', 'TACTILE', 'KINETIC',
    'INK', 'DRAFT', 'AFTER', 'TYPE', 'WORDS', 'MOVE', 'TOUCH', 'REFORM',
    'LIGHT', 'GRAVITY', 'MAGIC', 'AFTERTYPE'
  ]
  for (const word of stressWords) {
    await input.fill(word)
    await page.waitForTimeout(40)
  }
  await page.waitForTimeout(800)

  // Clean shutdown
  await browser.close()
  await previewServer.close()

  console.log('--- BROWSER VERIFICATION SUMMARY ---')
  console.log('Total Console Errors:', errors.length)
  console.log('Total Page Crashes/Errors:', pageErrors.length)

  if (errors.length > 0 || pageErrors.length > 0) {
    console.error('FAIL: Detected browser errors during interaction verification!')
    process.exitCode = 1
  } else {
    console.log('PASS: All 16 viewports/interaction states verified with 0 errors.')
  }
}

run().catch((err) => {
  console.error('Fatal Browser Test Error:', err)
  process.exit(1)
})
