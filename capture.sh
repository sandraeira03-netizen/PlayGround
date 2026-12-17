#!/usr/bin/env bash
set -euo pipefail

: "${CAPTURE_URL:?Set CAPTURE_URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR}"
RUNTIME_DIR="${RUNTIME_DIR:?Set RUNTIME_DIR}"

/usr/bin/time -p mkdir -p "$CAPTURE_DIR"

/usr/bin/time -p node - "$RUNTIME_DIR" "$CAPTURE_URL" "$CAPTURE_DIR" <<'JS'
import { createRequire } from 'node:module'
import { mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const runtime = join(process.env.HOME, '.local/share/omgithub-playwright')
const require = createRequire(join(runtime, 'package.json'))
const { chromium } = require('playwright')
const { readFileSync } = await import('node:fs')

const [, , runtimeDir, url, output] = process.argv
mkdirSync(output, { recursive: true })
const config = JSON.parse(readFileSync(join(runtime, process.platform === 'darwin' ? 'metal.json' : 'linux.json'), 'utf8'))
if (process.platform === 'linux') process.env.DISPLAY ||= ':' + readFileSync(join(runtime, 'display'), 'utf8').trim()

let browser
try {
  try {
    browser = await chromium.launch({ ...config.browser.launchOptions, timeout: 30000 })
  } catch (error) {
    console.error(`Temporary browser infrastructure failure: ${error.message}`)
    process.exitCode = 75
    process.exit()
  }

  for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
    const page = await context.newPage()
    page.setDefaultTimeout(30000)

    let navigation
    try {
      navigation = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 })
    } catch (error) {
      console.error(`Temporary navigation failure: ${error.message}`)
      await context.close().catch(() => {})
      process.exitCode = 75
      await browser.close().catch(() => {})
      process.exit()
    }

    if (!navigation) {
      console.error('Temporary navigation failure: no response')
      process.exitCode = 75
      await context.close().catch(() => {})
      await browser.close().catch(() => {})
      process.exit()
    }
    if (!navigation.ok()) {
      const temporary = [408, 429, 500, 502, 503, 504].includes(navigation.status())
      console.error(`${temporary ? 'Temporary' : 'Rendering'} navigation failure: HTTP ${navigation.status()} ${url}`)
      process.exitCode = temporary ? 75 : 1
      await context.close().catch(() => {})
      await browser.close().catch(() => {})
      process.exit()
    }

    try {
      await page.locator('#ui').waitFor({ state: 'visible', timeout: 30000 })
      await page.locator('#game').waitFor({ state: 'attached', timeout: 30000 })
      await page.waitForFunction(() => document.fonts.status === 'loaded', null, { timeout: 30000 })
      await page.waitForTimeout(2500)

      const uiVisible = await page.locator('#ui').isVisible()
      const canvasCount = await page.locator('#game canvas').count()
      if (!uiVisible) throw new Error('Rendering defect: #ui is not visible')
      if (canvasCount < 1) throw new Error('Rendering defect: Three.js canvas was not created')

      const path = join(output, `final-${name}.png`)
      await page.screenshot({ path, timeout: 30000, animations: 'disabled' })
      const size = statSync(path).size
      if (size < 10000) throw new Error(`Rendering defect: screenshot is unexpectedly small (${size} bytes)`)
    } catch (error) {
      console.error(`Capture/rendering defect: ${error.message}`)
      await context.close().catch(() => {})
      process.exitCode = 1
      await browser.close().catch(() => {})
      process.exit()
    }

    await context.close()
  }
} finally {
  await browser?.close().catch(error => {
    console.error(`Browser close failure: ${error.message}`)
    process.exitCode ||= 75
  })
}
JS
