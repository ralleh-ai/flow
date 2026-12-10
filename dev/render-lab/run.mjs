import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { arch, platform, release } from 'node:os'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { pngSize } from '../../.claude/skills/flow/scripts/preview.mjs'
import { moments, sketch } from './scene.mjs'
import { report } from './report.mjs'

const { values } = parseArgs({ options: {
  samples: { type: 'string', default: '9' },
  out: { type: 'string', default: fileURLToPath(new URL('./output/', import.meta.url)) },
} })
const samples = Number(values.samples)
if (!Number.isInteger(samples) || samples < 3 || samples > 100) throw Error('--samples must be between 3 and 100')
const output = resolve(values.out)
await mkdir(output, { recursive: true })
const images = new Map()

const require = createRequire(import.meta.url)
const playwright = process.env.FLOW_PLAYWRIGHT
  ? optionalPackage(process.env.FLOW_PLAYWRIGHT)
  : ['playwright', 'playwright-core', '@playwright/test'].map(optionalPackage).find(item => item.module)
    ?? { reason: 'Playwright is unavailable. Set FLOW_PLAYWRIGHT to an installed package.' }
const sharp = optionalPackage(process.env.FLOW_SHARP || 'sharp')
const resvg = optionalPackage(process.env.FLOW_RESVG || '@resvg/resvg-js')
const fixture = new URL('../../docs/examples/voice-console/preview.html', import.meta.url)
const windowsChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browserPath = process.env.FLOW_BROWSER || (platform() === 'win32' && existsSync(windowsChrome) ? windowsChrome : undefined)

function optionalPackage(name) {
  try { return { module: require(name) } }
  catch (error) { return { reason: `${name} could not be loaded (${error.code ?? error.name})` } }
}

const launch = () => playwright.module.chromium.launch({ executablePath: browserPath, timeout: 10000 })
async function capture(browser, moment, waitUntil) {
  const context = await browser.newContext({ viewport: { width: moment.width, height: moment.height }, reducedMotion: 'reduce' })
  try {
    const page = await context.newPage()
    await page.goto(new URL(moment.query, fixture).href, { waitUntil, timeout: 10000 })
    await page.locator(`#shortcutToggle[aria-expanded="${moment.open}"]`).waitFor({ timeout: 5000 })
    await page.locator('#shortcuts').waitFor({ state: moment.open ? 'visible' : 'hidden', timeout: 5000 })
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(Array.from(document.images, image => image.decode()))
    })
    return await page.screenshot({ animations: 'disabled', caret: 'hide', timeout: 10000 })
  } finally { await context.close() }
}

function strategy(id, name, type, ext, render, reason, prepare) {
  return { id, name, type, ext, render, reason, prepare }
}

const coldBrowser = waitUntil => async moment => {
  const browser = await launch()
  try { return await capture(browser, moment, waitUntil) }
  finally { await browser.close() }
}
const browserReason = playwright.reason
let sharedBrowser
const strategies = [
  strategy('browser-idle', 'Chromium cold · network idle', 'Live page', 'png', coldBrowser('networkidle'), browserReason),
  strategy('browser-ready', 'Chromium cold · state ready', 'Live page', 'png', coldBrowser('domcontentloaded'), browserReason),
  strategy('browser-warm', 'Chromium reused · state ready', 'Live page', 'png',
    moment => capture(sharedBrowser, moment, 'domcontentloaded'), browserReason,
    async () => { sharedBrowser = await launch() }),
  strategy('svg', 'Direct SVG', 'Vector sketch', 'svg', moment => Buffer.from(sketch(moment))),
  strategy('sharp', 'SVG to PNG · Sharp level 6', 'Sketch PNG', 'png',
    moment => sharp.module(Buffer.from(sketch(moment))).png({ compressionLevel: 6 }).toBuffer(), sharp.reason),
  strategy('sharp-fast', 'SVG to PNG · Sharp level 1', 'Sketch PNG', 'png',
    moment => sharp.module(Buffer.from(sketch(moment))).png({ compressionLevel: 1 }).toBuffer(), sharp.reason),
  strategy('resvg', 'SVG to PNG · resvg', 'Sketch PNG', 'png',
    moment => new resvg.module.Resvg(sketch(moment), { font: { defaultFontFamily: 'Segoe UI' } }).render().asPng(), resvg.reason),
]

function describeError(error) {
  const crash = error.message.match(/crash server failed to launch[^\r\n]*|TransactNamedPipe:[^\r\n]*/i)
  return crash ? `Chromium launch failed. ${crash[0]}` : error.message.split('\n')[0].slice(0, 280)
}

const cases = moments.map(moment => ({ moment, results: [] }))
const available = []
for (const method of strategies) {
  const entries = cases.map(entry => {
    const result = { id: method.id, name: method.name, type: method.type, format: method.ext, samples: [], reason: method.reason }
    entry.results.push(result)
    return { ...entry, result }
  })
  if (method.reason) continue
  try {
    const start = performance.now()
    await method.prepare?.()
    // Keep initialization and the first render separate from steady measurements.
    await render(method, entries[0])
    const firstMs = performance.now() - start
    for (const entry of entries) entry.result.firstMs = firstMs
    available.push({ method, entries })
  } catch (error) {
    for (const { result } of entries) result.reason = describeError(error)
  }
}

async function render(method, entry, measured = false) {
  const { moment, result } = entry
  const start = performance.now()
  const buffer = Buffer.from(await method.render(moment))
  const elapsed = performance.now() - start
  if (method.ext === 'png') {
    const size = pngSize(buffer)
    if (size.width !== moment.width || size.height !== moment.height) throw Error('Wrong image dimensions')
  }
  if (!measured) return
  result.samples.push(elapsed)
  const digest = createHash('sha256').update(buffer).digest('hex')
  if (result.digest && result.digest !== digest) result.varies = true
  if (!result.file) {
    result.digest = digest
    result.file = `${moment.id}-${method.id}.${method.ext}`
    result.bytes = buffer.length
    images.set(result.file, buffer)
    await writeFile(join(output, result.file), buffer)
  }
}

try {
  // Rotate execution order each round so no renderer consistently goes first.
  for (let round = 0; round < samples; round++) {
    for (let offset = 0; offset < available.length; offset++) {
      const { method, entries } = available[(offset + round) % available.length]
      for (const entry of entries) {
        if (entry.result.reason) continue
        try { await render(method, entry, true) }
        catch (error) { entry.result.reason = describeError(error) }
      }
    }
  }
} finally {
  await sharedBrowser?.close()
}

for (const { results } of cases) {
  const reference = results.find(result => result.id === 'browser-idle')
  for (const result of results) {
    if (result.reason) continue
    const sorted = [...result.samples].sort((a, b) => a - b)
    const middle = Math.floor(sorted.length / 2)
    result.median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
    result.p95 = sorted[Math.ceil(sorted.length * 0.95) - 1]
    if (result.type === 'Live page') {
      result.match = !reference.reason && !reference.varies && !result.varies && result.digest === reference.digest
    }
  }
}

const data = { generated: new Date().toISOString(), runtime: `${platform()} ${release()} · ${arch()} · Node ${process.version}`, samples, cases }
await writeFile(join(output, 'results.json'), JSON.stringify(data, null, 2) + '\n')
await writeFile(join(output, 'index.html'), report(data, images))
console.log(`Render lab: ${join(output, 'index.html')}`)
for (const { moment, results } of cases) {
  console.log(moment.name)
  for (const result of results) console.log(`  ${result.name}: ${result.reason ?? `${result.median.toFixed(1)} ms median`}`)
}
