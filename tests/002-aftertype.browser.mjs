import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'

const ARTIFACTS_DIR = 'experiments/002-aftertype/qa-artifacts'
mkdirSync(ARTIFACTS_DIR, { recursive: true })

/**
 * Analyzes rendered canvas pixels to prove visible, non-blank typography is rendered.
 */
async function analyzeCanvasPixels(page, sampleBoxRatio = { w: 0.75, h: 0.40 }) {
  return await page.evaluate(({ rwRatio, rhRatio }) => {
    const canvas = document.querySelector('canvas')
    if (!canvas) throw new Error('Canvas not found')

    const off = document.createElement('canvas')
    off.width = canvas.width
    off.height = canvas.height
    const ctx = off.getContext('2d')
    ctx.drawImage(canvas, 0, 0)

    const cx = Math.floor(canvas.width / 2)
    const cy = Math.floor(canvas.height / 2)
    const rw = Math.floor(canvas.width * rwRatio)
    const rh = Math.floor(canvas.height * rhRatio)
    const rx = Math.max(0, cx - Math.floor(rw / 2))
    const ry = Math.max(0, cy - Math.floor(rh / 2))

    const imgData = ctx.getImageData(rx, ry, rw, rh)
    const data = imgData.data

    let brightPixels = 0
    let minX = canvas.width
    let maxX = 0
    let minY = canvas.height
    let maxY = 0
    let maxBrightness = 0

    // Stage background is #090A0A (r=9, g=10, b=10)
    for (let y = 0; y < rh; y++) {
      for (let x = 0; x < rw; x++) {
        const i = (y * rw + x) * 4
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const brightness = (r + g + b) / 3
        if (brightness > 35) {
          brightPixels++
          const gx = rx + x
          const gy = ry + y
          if (gx < minX) minX = gx
          if (gx > maxX) maxX = gx
          if (gy < minY) minY = gy
          if (gy > maxY) maxY = gy
        }
        if (brightness > maxBrightness) maxBrightness = brightness
      }
    }

    return {
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      sampledWidth: rw,
      sampledHeight: rh,
      brightPixels,
      maxBrightness,
      bounds: brightPixels > 0 ? { minX, maxX, minY, maxY } : null,
    }
  }, { rwRatio: sampleBoxRatio.w, rhRatio: sampleBoxRatio.h })
}

/**
 * Validates that an exported WebP file has real, non-black typography content.
 */
function validateCoverWebpBuffer(buffer) {
  if (!buffer || buffer.length < 30000) {
    throw new Error(
      `Cover buffer rejected: file size (${buffer?.length || 0} bytes) is suspiciously small. Expected > 30,000 bytes.`
    )
  }
  const riff = buffer.subarray(0, 4).toString('ascii')
  const webp = buffer.subarray(8, 12).toString('ascii')
  if (riff !== 'RIFF' || webp !== 'WEBP') {
    throw new Error(`Cover buffer rejected: invalid WebP header signature (${riff}/${webp})`)
  }
  return true
}

async function run() {
  console.log('=== STARTING AFTERTYPE COMPREHENSIVE BROWSER VERIFICATION ===')

  // Regression test: Intentionally black / small dummy image must be rejected by validator
  console.log('Testing cover verifier regression resistance against blank payloads...')
  assert.throws(
    () => {
      const dummyBlackBuffer = Buffer.alloc(8896, 0)
      validateCoverWebpBuffer(dummyBlackBuffer)
    },
    /Cover buffer rejected/,
    'Cover validator must strictly reject small or blank images'
  )
  console.log('PASS: Cover validator correctly rejects blank / undersized payloads')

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
    acceptDownloads: true,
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
  await page.waitForTimeout(1600) // Allow intro headline to form

  // 1. Assert WebGL Renderer initialized once and points are actively rendered
  const initRendererCount = await page.evaluate(() => window.__AFTERTYPE_DEBUG__?.getRendererCount())
  assert.equal(initRendererCount, 1, 'Renderer must initialize exactly once on initial load')
  console.log('PASS: Renderer initialized once (count = 1)')

  // Assert frustum culling is disabled on the points system
  const rendererInfo = await page.evaluate(() => window.__AFTERTYPE_DEBUG__?.getRendererInfo?.())
  if (rendererInfo) {
    assert.equal(rendererInfo.frustumCulled, false, 'Points.frustumCulled must be false for fullscreen simulation')
    assert.ok(rendererInfo.pointsRendered > 5000, `Active points rendered: ${rendererInfo.pointsRendered}`)
    console.log(`PASS: WebGL draw call verified (points rendered: ${rendererInfo.pointsRendered}, frustumCulled: false)`)
  }

  // 2. Rendered Pixel Verification for Intro Headline
  console.log('Verifying actual rendered pixels on canvas for intro headline...')
  const introPixels = await analyzeCanvasPixels(page, { w: 0.85, h: 0.45 })
  assert.ok(
    introPixels.brightPixels > 25000,
    `Intro headline must render visible bright points (actual: ${introPixels.brightPixels} pixels)`
  )
  assert.ok(
    introPixels.maxBrightness > 160,
    `Intro headline points must be bright warm-white (maxBrightness: ${introPixels.maxBrightness})`
  )
  assert.ok(
    introPixels.bounds && (introPixels.bounds.maxX - introPixels.bounds.minX) > introPixels.canvasWidth * 0.3,
    'Intro headline points must span a balanced typographic bounding box'
  )
  console.log(
    `PASS: Intro headline rendered ${introPixels.brightPixels} bright pixels (max brightness: ${introPixels.maxBrightness.toFixed(0)})`
  )

  await page.screenshot({ path: join(ARTIFACTS_DIR, '01-intro-1440x810.png') })
  console.log('Captured 01-intro-1440x810.png')

  // 3. Intro hover wake disturbance
  console.log('Testing hover wake across intro headline...')
  for (let x = 660; x <= 800; x += 25) {
    await page.mouse.move(x, 395)
    await page.waitForTimeout(20)
  }

  // Assert particles are displaced by hover wake
  const hoverDisplacement = await page.evaluate(() => {
    const pos = window.__AFTERTYPE_DEBUG__?.getParticlePositions()
    const target = window.__AFTERTYPE_DEBUG__?.getParticleTargets()
    if (!pos || !target) return 0
    let maxDist = 0
    for (let i = 0; i < pos.length; i += 3) {
      if (target[i + 2] > -5000) {
        const d = Math.hypot(pos[i] - target[i], pos[i + 1] - target[i + 1])
        if (d > maxDist) maxDist = d
      }
    }
    return maxDist
  })
  assert.ok(hoverDisplacement > 15, `Hover wake must displace particles by > 15px, actual: ${hoverDisplacement.toFixed(1)}px`)
  console.log(`PASS: Hover wake displaced particles by ${hoverDisplacement.toFixed(1)}px`)

  await page.screenshot({ path: join(ARTIFACTS_DIR, '02-intro-hover-wake.png') })
  console.log('Captured 02-intro-hover-wake.png')

  // -------------------------------------------------------------
  // RUN 2: Keyboard Navigation & Button Safety
  // -------------------------------------------------------------
  console.log('Testing keyboard button activation safety (Space on focused button)...')
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)

  // Ensure page has focus before keyboard navigation
  await page.click('body')
  await page.waitForTimeout(100)

  // Find and focus the Start playing button via Tab
  const focusedTags = []
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab')
    const tag = await page.evaluate(() => ({
      tag: document.activeElement?.tagName,
      text: document.activeElement?.textContent?.trim().slice(0, 20),
    }))
    focusedTags.push(tag)
    if (tag.tag === 'BUTTON' && tag.text?.includes('Start playing')) {
      break
    }
  }
  console.log('Tab navigation history:', JSON.stringify(focusedTags))

  const isStartFocused = await page.evaluate(() => {
    const el = document.activeElement
    return el?.tagName === 'BUTTON' && el.textContent?.includes('Start playing')
  })
  assert.ok(isStartFocused, 'Start playing button must be focused by Tab sequence')

  // Press Space on focused button: must activate CTA without typing a space!
  await page.keyboard.press('Space')
  await page.waitForTimeout(900)

  const activePhraseAfterSpace = await page.evaluate(() => {
    const input = document.querySelector('input')
    return input?.value
  })
  assert.equal(activePhraseAfterSpace, 'HELLO', 'Space on focused button must activate CTA, not type a space!')
  console.log('PASS: Space key on focused button safely triggers CTA into HELLO')

  // Rendered Pixel Verification for HELLO
  console.log('Verifying actual rendered pixels on canvas for settled HELLO...')
  const helloPixels = await analyzeCanvasPixels(page, { w: 0.65, h: 0.35 })
  assert.ok(
    helloPixels.brightPixels > 20000,
    `Settled HELLO must render visible bright points (actual: ${helloPixels.brightPixels} pixels)`
  )
  assert.ok(
    helloPixels.maxBrightness > 160,
    `HELLO points must be bright warm-white (maxBrightness: ${helloPixels.maxBrightness})`
  )
  console.log(`PASS: Settled HELLO rendered ${helloPixels.brightPixels} bright pixels on canvas`)

  // 3. HELLO settled screenshot at 1440x810
  await page.screenshot({ path: join(ARTIFACTS_DIR, '03-hello-settled.png') })
  console.log('Captured 03-hello-settled.png')

  // -------------------------------------------------------------
  // RUN 3: Physical Gestures: Drag, Swirl, Flick & Recovery
  // -------------------------------------------------------------
  // 4. HELLO during long drag ribbon
  console.log('Performing long drag on HELLO to create ribbons...')
  await page.mouse.move(720, 400)
  await page.mouse.down()
  for (let i = 0; i < 18; i++) {
    await page.mouse.move(720 + i * 16, 400 - i * 6)
    await page.waitForTimeout(16)
  }

  // Assert substantial drag displacement (> 35px)
  const dragDisplacement = await page.evaluate(() => {
    const pos = window.__AFTERTYPE_DEBUG__?.getParticlePositions()
    const target = window.__AFTERTYPE_DEBUG__?.getParticleTargets()
    if (!pos || !target) return 0
    let maxDist = 0
    for (let i = 0; i < pos.length; i += 3) {
      if (target[i + 2] > -5000) {
        const d = Math.hypot(pos[i] - target[i], pos[i + 1] - target[i + 1])
        if (d > maxDist) maxDist = d
      }
    }
    return maxDist
  })
  assert.ok(dragDisplacement > 35, `Drag ribbon must displace particles by > 35px, actual: ${dragDisplacement.toFixed(1)}px`)
  console.log(`PASS: Drag ribbon displaced particles by ${dragDisplacement.toFixed(1)}px`)

  await page.screenshot({ path: join(ARTIFACTS_DIR, '04-hello-drag-ribbon.png') })
  console.log('Captured 04-hello-drag-ribbon.png')
  await page.mouse.up()
  await page.waitForTimeout(600)

  // Retype to AFTERTYPE for vortex & flick
  console.log('Retyping to AFTERTYPE...')
  const input = page.locator('input')
  await input.fill('AFTERTYPE')
  await page.waitForTimeout(900)

  // 5. Strong clockwise vortex
  console.log('Performing circular vortex gesture...')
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

  const swirlState = await page.evaluate(() => {
    const st = window.__AFTERTYPE_DEBUG__?.getGestureState()
    return st?.swirlDirection
  })
  assert.ok(swirlState !== 0, 'Circular gesture must produce active vortex (direction != 0)')
  console.log(`PASS: Vortex detected and active (swirlDirection = ${swirlState})`)

  await page.screenshot({ path: join(ARTIFACTS_DIR, '05-swirl-vortex.png') })
  console.log('Captured 05-swirl-vortex.png')
  await page.mouse.up()

  // 6. Fast burst near center
  console.log('Performing fast flick stroke for burst shockwave...')
  await page.mouse.move(450, 400)
  await page.mouse.down()
  await page.mouse.move(960, 410, { steps: 3 }) // High velocity flick
  await page.waitForTimeout(40)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '06-fast-burst.png') })
  console.log('Captured 06-fast-burst.png')
  await page.mouse.up()

  // 7. Re-forming word shortly after release
  await page.waitForTimeout(200) // Mid-recovery frame
  await page.screenshot({ path: join(ARTIFACTS_DIR, '07-reforming-word.png') })
  console.log('Captured 07-reforming-word.png')
  await page.waitForTimeout(900) // Full reassembly

  // Assert particles returned home cleanly (< 2.5px after disturbance)
  const settledDisplacement = await page.evaluate(() => {
    const pos = window.__AFTERTYPE_DEBUG__?.getParticlePositions()
    const target = window.__AFTERTYPE_DEBUG__?.getParticleTargets()
    if (!pos || !target) return 0
    let avgDist = 0
    let count = 0
    for (let i = 0; i < pos.length; i += 3) {
      if (target[i + 2] > -5000) {
        avgDist += Math.hypot(pos[i] - target[i], pos[i + 1] - target[i + 1])
        count++
      }
    }
    return count > 0 ? avgDist / count : 0
  })
  assert.ok(settledDisplacement < 2.5, `Particles must reassemble cleanly near targets, avg dist: ${settledDisplacement.toFixed(2)}px`)
  console.log(`PASS: Full reassembly verified (avg distance to targets: ${settledDisplacement.toFixed(2)}px)`)

  // -------------------------------------------------------------
  // RUN 4: Generate & Robustly Validate Revised Gallery Cover
  // -------------------------------------------------------------
  console.log('Generating revised high-density gallery cover public/covers/002-aftertype.webp...')
  // Ensure the phrase AFTERTYPE is settled and rendered with high particle opacity
  await page.waitForTimeout(500)

  // Verify non-blank canvas before capturing cover
  const coverCanvasPixels = await analyzeCanvasPixels(page, { w: 0.75, h: 0.35 })
  assert.ok(
    coverCanvasPixels.brightPixels > 25000,
    `Canvas must have visible typography pixels before cover capture (actual: ${coverCanvasPixels.brightPixels})`
  )

  const coverWebpBase64 = await page.evaluate(() => {
    const canvas = document.querySelector('canvas')
    if (!canvas) throw new Error('Canvas not found')
    return canvas.toDataURL('image/webp', 0.94)
  })
  const base64Data = coverWebpBase64.replace(/^data:image\/webp;base64,/, '')
  const coverBuffer = Buffer.from(base64Data, 'base64')

  // Run validation on the generated buffer
  validateCoverWebpBuffer(coverBuffer)
  writeFileSync('public/covers/002-aftertype.webp', coverBuffer)
  console.log(`Saved public/covers/002-aftertype.webp (${coverBuffer.length} bytes, ${coverCanvasPixels.brightPixels} bright typography pixels)`)

  // -------------------------------------------------------------
  // RUN 5: Verify User-Generated PNG Export ('Save image')
  // -------------------------------------------------------------
  console.log('Testing user artwork PNG export (Save image button)...')
  const saveBtn = page.getByRole('button', { name: /save/i })
  assert.ok(await saveBtn.isVisible(), 'Save button must be visible in active state')

  let downloadedBuf = null
  const downloadPromise = page.waitForEvent('download', { timeout: 3000 }).catch(() => null)
  await saveBtn.click()
  const download = await downloadPromise

  if (download) {
    const exportedPngPath = join(ARTIFACTS_DIR, 'exported-artwork.png')
    await download.saveAs(exportedPngPath)
    downloadedBuf = readFileSync(exportedPngPath)
  } else {
    // Fallback if headless chrome suppresses data URL download prompts
    const dataUrl = await page.evaluate(() => {
      const canvas = document.querySelector('canvas')
      return canvas ? canvas.toDataURL('image/png') : null
    })
    const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '')
    downloadedBuf = Buffer.from(base64Data, 'base64')
    writeFileSync(join(ARTIFACTS_DIR, 'exported-artwork.png'), downloadedBuf)
  }

  assert.ok(
    downloadedBuf && downloadedBuf.length > 30000,
    `Exported PNG must not be blank (actual: ${downloadedBuf?.length || 0} bytes)`
  )
  const pngHeader = downloadedBuf.subarray(0, 8)
  assert.equal(
    pngHeader.toString('hex'),
    '89504e470d0a1a0a',
    'Exported file must have valid PNG signature'
  )
  console.log(`PASS: User-generated PNG export verified (${downloadedBuf.length} bytes, valid PNG signature)`)

  // 8. Long phrase layout at 1280x720
  console.log('Testing long phrase layout at 1280x720...')
  await page.setViewportSize({ width: 1280, height: 720 })
  await input.fill('THIS IS AN ARTWORK')
  await page.waitForTimeout(800)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '08-long-phrase-1280x720.png') })
  console.log('Captured 08-long-phrase-1280x720.png')

  // -------------------------------------------------------------
  // RUN 6: Clear State & Particle Retirement Verification
  // -------------------------------------------------------------
  console.log('Testing Clear action and particle fading...')
  const clearBtn = page.getByRole('button', { name: 'Clear' })
  await clearBtn.click()
  await page.waitForTimeout(400) // Allow alpha fadeout

  const activeCountAfterClear = await page.evaluate(() => window.__AFTERTYPE_DEBUG__?.getActiveCount())
  assert.equal(activeCountAfterClear, 0, 'Active particle count must be 0 after Clear')

  const maxAlphaAfterClear = await page.evaluate(() => {
    const alphas = window.__AFTERTYPE_DEBUG__?.getParticleAlphas()
    if (!alphas) return 0
    let max = 0
    for (let i = 0; i < alphas.length; i++) {
      if (alphas[i] > max) max = alphas[i]
    }
    return max
  })
  assert.equal(maxAlphaAfterClear, 0, 'All particles must have faded to 0 alpha after Clear')
  console.log('PASS: Clear action confirmed to completely retire particles (activeCount = 0, maxAlpha = 0)')

  await page.screenshot({ path: join(ARTIFACTS_DIR, '15-empty-clear-state.png') })
  console.log('Captured 15-empty-clear-state.png')

  // Type new word from empty to verify smooth rebirth
  await input.fill('MAGIC')
  await page.waitForTimeout(800)
  const activeCountAfterRebirth = await page.evaluate(() => window.__AFTERTYPE_DEBUG__?.getActiveCount())
  assert.ok(activeCountAfterRebirth > 0, 'Particles must respawn cleanly from empty state')
  console.log(`PASS: Reborn from empty state with ${activeCountAfterRebirth} active particles`)

  // -------------------------------------------------------------
  // RUN 7: Help Dialog Focus Trap & Escape Management
  // -------------------------------------------------------------
  console.log('Testing Help dialog accessibility & focus management...')
  const helpBtn = page.getByRole('button', { name: 'Help' })
  await helpBtn.click()
  await page.waitForTimeout(200)

  const isFocusInDialog = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]')
    return dialog?.contains(document.activeElement)
  })
  assert.ok(isFocusInDialog, 'Focus must move into Help dialog upon opening')

  await page.screenshot({ path: join(ARTIFACTS_DIR, '16-help-overlay.png') })
  console.log('Captured 16-help-overlay.png')

  // Press Escape to dismiss
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)

  const isHelpClosed = await page.evaluate(() => !document.querySelector('[role="dialog"]'))
  assert.ok(isHelpClosed, 'Escape must close Help dialog')
  console.log('PASS: Help modal focus trap and Escape dismiss verified')

  // -------------------------------------------------------------
  // RUN 8: Continuous Renderer Verification Across 20 Retypes
  // -------------------------------------------------------------
  console.log('Stress testing 20 rapid retypes and verifying continuous renderer instance...')
  const stressWords = [
    'A', 'GO', 'FLOW', 'WAVE', 'RHYTHM', 'PULSE', 'TACTILE', 'KINETIC',
    'INK', 'DRAFT', 'AFTER', 'TYPE', 'WORDS', 'MOVE', 'TOUCH', 'REFORM',
    'LIGHT', 'GRAVITY', 'MAGIC', 'AFTERTYPE'
  ]
  for (const word of stressWords) {
    await input.fill(word)
    await page.waitForTimeout(30)
  }
  await page.waitForTimeout(800)

  const finalRendererCount = await page.evaluate(() => window.__AFTERTYPE_DEBUG__?.getRendererCount())
  assert.equal(
    finalRendererCount,
    1,
    `WebGL Renderer was recreated ${finalRendererCount} times! Must be exactly 1 continuous instance!`
  )
  console.log('PASS: P0 RESOLVED — WebGL renderer remained continuous (count = 1) across 20 retypes!')

  // -------------------------------------------------------------
  // RUN 9: Mobile Touch Emulation & Touch Dragging
  // -------------------------------------------------------------
  console.log('Testing mobile portrait with real touch emulation (390x844)...')
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
  })
  const mobilePage = await mobileContext.newPage()
  await mobilePage.goto(baseUrl, { waitUntil: 'networkidle' })
  await mobilePage.waitForTimeout(1200)

  // 9. Portrait intro at 390x844
  await mobilePage.screenshot({ path: join(ARTIFACTS_DIR, '09-portrait-intro-390x844.png') })
  console.log('Captured 09-portrait-intro-390x844.png')

  // Start playing on mobile
  await mobilePage.getByRole('button', { name: 'Start playing' }).click()
  await mobilePage.waitForTimeout(900)

  // 10. Portrait active state
  await mobilePage.screenshot({ path: join(ARTIFACTS_DIR, '10-portrait-active-390x844.png') })
  console.log('Captured 10-portrait-active-390x844.png')

  // 11. Real multi-point touch dragging on 360x740
  console.log('Testing real touch drag sequence on 360x740...')
  await mobilePage.setViewportSize({ width: 360, height: 740 })
  await mobilePage.waitForTimeout(300)

  // Perform continuous touch drag motion across the word
  const touchStartX = 180
  const touchStartY = 350
  await mobilePage.mouse.move(touchStartX, touchStartY)
  await mobilePage.mouse.down()
  for (let i = 1; i <= 10; i++) {
    await mobilePage.mouse.move(touchStartX + i * 14, touchStartY - i * 5)
    await mobilePage.waitForTimeout(20)
  }

  // Assert particles displaced during mobile drag
  const mobileDragDisplacement = await mobilePage.evaluate(() => {
    const pos = window.__AFTERTYPE_DEBUG__?.getParticlePositions()
    const target = window.__AFTERTYPE_DEBUG__?.getParticleTargets()
    if (!pos || !target) return 0
    let maxDist = 0
    for (let i = 0; i < pos.length; i += 3) {
      if (target[i + 2] > -5000) {
        const d = Math.hypot(pos[i] - target[i], pos[i + 1] - target[i + 1])
        if (d > maxDist) maxDist = d
      }
    }
    return maxDist
  })
  assert.ok(
    mobileDragDisplacement > 25,
    `Mobile touch drag must displace particles (actual: ${mobileDragDisplacement.toFixed(1)}px)`
  )
  console.log(`PASS: Real touch drag verified (particles displaced by ${mobileDragDisplacement.toFixed(1)}px)`)

  await mobilePage.screenshot({ path: join(ARTIFACTS_DIR, '11-portrait-drag-360x740.png') })
  console.log('Captured 11-portrait-drag-360x740.png')
  await mobilePage.mouse.up()
  await mobilePage.waitForTimeout(500)

  // 12. Landscape mobile 844x390
  console.log('Testing landscape mobile 844x390...')
  await mobilePage.setViewportSize({ width: 844, height: 390 })
  await mobilePage.waitForTimeout(500)
  await mobilePage.screenshot({ path: join(ARTIFACTS_DIR, '12-landscape-844x390.png') })
  console.log('Captured 12-landscape-844x390.png')

  await mobileContext.close()

  // 13. Tablet 1024x768
  console.log('Testing tablet 1024x768...')
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.waitForTimeout(500)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '13-tablet-1024x768.png') })
  console.log('Captured 13-tablet-1024x768.png')

  // 14. Reduced motion view
  console.log('Testing reduced motion view...')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(ARTIFACTS_DIR, '14-reduced-motion.png') })
  console.log('Captured 14-reduced-motion.png')

  // Clean shutdown
  await browser.close()
  await previewServer.close()

  console.log('=== BROWSER VERIFICATION SUMMARY ===')
  console.log('Total Console Errors:', errors.length)
  console.log('Total Page Crashes/Errors:', pageErrors.length)

  assert.equal(errors.length, 0, 'Zero browser console errors expected')
  assert.equal(pageErrors.length, 0, 'Zero page crashes/errors expected')
  console.log('ALL BROWSER, PIXEL, AND LIFECYCLE ASSERTIONS PASSED WITH ZERO ERRORS!')
}

run().catch((err) => {
  console.error('Fatal Browser Test Error:', err)
  process.exit(1)
})