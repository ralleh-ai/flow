#!/usr/bin/env node
// Render one preview image of a page: one state, a what-if, or several states side by side in one labeled strip.
// node preview.mjs <page.html | http(s) URL> [options]      (Node 20+; see references/previews.md)
// node preview.mjs <sketch.svg> --engine sharp [--out <file.png>]
//
//   --out <file.png>          where to write (default: the system temp folder)
//   --state "Label | step | step"   repeat for a strip; each state starts from a fresh page. Steps:
//        query ?a=b · click <selector> · hover <selector> · fill <selector> = <text> · press <key>
//        wait <ms> · css <rules> · eval <javascript>
//        ready <selector>     wait for the named state to be visible (Playwright)
//   --css "<rules>"           a what-if applied to every state ("header { order: 2 }")
//   --crop <selector>         frame one element with a small margin instead of the whole viewport
//   --width 1280 --height 800 --scheme light|dark --scale 1 --live (keep animations running)
//   --network-idle            wait for network quiet before state steps (Playwright)
//   --engine auto|playwright|chrome|sharp
//
// Local files are served from their own folder on 127.0.0.1 for the duration of the run, so relative images,
// styles and modules load as they would on a server. Nothing is written next to the page.
import http from 'node:http'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' }

export function parseArgs(argv) {
  const options = { target: null, out: null, states: [], css: '', crop: null, width: 1280, height: 800, scheme: 'light', scale: 1, live: false, engine: 'auto', networkIdle: false }
  const flags = []
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i], value = () => { if (i + 1 >= argv.length) throw Error('Missing value for ' + arg); return argv[++i] }
    if (arg.startsWith('--')) flags.push(arg)
    if (arg === '--out') options.out = value()
    else if (arg === '--state') options.states.push(parseState(value()))
    else if (arg === '--css') options.css += value() + '\n'
    else if (arg === '--crop') options.crop = value()
    else if (arg === '--width' || arg === '--height' || arg === '--scale') {
      const n = Number(value()); if (!(n > 0 && n <= (arg === '--scale' ? 4 : 8000))) throw Error(arg + ' must be a positive number'); options[arg.slice(2)] = n
    } else if (arg === '--scheme') { options.scheme = value(); if (!['light', 'dark'].includes(options.scheme)) throw Error('--scheme is light or dark') }
    else if (arg === '--engine') { options.engine = value(); if (!['auto', 'playwright', 'chrome', 'sharp'].includes(options.engine)) throw Error('--engine is auto, playwright, chrome or sharp') }
    else if (arg === '--live') options.live = true
    else if (arg === '--network-idle') options.networkIdle = true
    else if (arg.startsWith('--')) throw Error('Unknown option ' + arg)
    else if (!options.target) options.target = arg
    else throw Error('Only one page per preview: ' + arg)
  }
  if (!options.target) throw Error('Give a page: node preview.mjs <page.html | URL> [options]')
  if (options.engine === 'sharp') {
    if (/^https?:/i.test(options.target) || path.extname(options.target).toLowerCase() !== '.svg') throw Error('--engine sharp requires a local .svg sketch')
    const unsupported = flags.find(flag => flag !== '--engine' && flag !== '--out')
    if (unsupported) throw Error(unsupported + ' is a page capture option. Set the SVG dimensions and appearance in the sketch.')
  }
  if (!options.states.length) options.states.push({ label: '', steps: [] })
  return options
}

export function parseState(text) {
  const [label, ...parts] = text.split(/\s+\|\s+/)
  const steps = parts.map(part => {
    const m = /^(query|click|hover|fill|press|wait|css|eval|ready)\s+([\s\S]+)$/.exec(part.trim())
    if (!m) throw Error(`Unknown step "${part}". Use query, click, hover, fill, press, wait, css, eval or ready.`)
    const [, kind, rest] = m
    if (kind === 'wait' && !(Number(rest) >= 0)) throw Error('wait takes milliseconds: ' + part)
    if (kind === 'fill') { const at = rest.indexOf(' = '); if (at < 0) throw Error('fill takes "<selector> = <text>": ' + part); return { kind, selector: rest.slice(0, at), text: rest.slice(at + 3) } }
    return { kind, value: rest }
  })
  return { label: label.trim(), steps }
}

// The strip is plain HTML, so every engine renders it the same way.
export function stripHtml(cells, title = '') {
  const escape = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const columns = cells.length <= 3 ? cells.length : Math.ceil(Math.sqrt(cells.length))
  return `<!doctype html><meta charset="utf-8"><style>
  html { background: #e8eaee } body { margin: 0; padding: 24px; background: #e8eaee; font: 600 14px/1.3 system-ui, "Segoe UI", sans-serif; color: #1c2027; width: max-content }
  h1 { margin: 0 0 16px; font-size: 16px } .grid { display: grid; grid-template-columns: repeat(${columns}, max-content); gap: 24px; align-items: start }
  figure { margin: 0; display: grid; gap: 8px } figcaption { display: flex; gap: 8px; align-items: baseline }
  figcaption b { display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; background: #1c2027; color: #fff; font-size: 12px }
  img { display: block; border-radius: 8px; box-shadow: 0 1px 2px rgb(0 0 0 / .08), 0 8px 24px -8px rgb(0 0 0 / .18); background: #fff }
</style>${title ? `<h1>${escape(title)}</h1>` : ''}<div class="grid">${cells.map((c, i) =>
    `<figure><figcaption><b>${i + 1}</b>${escape(c.label)}</figcaption><img src="${c.src}" width="${c.width}" height="${c.height}" alt=""></figure>`).join('')}</div>`
}

export function pngSize(buffer) {
  if (buffer.length < 24 || buffer.toString('ascii', 1, 4) !== 'PNG') throw Error('Not a PNG')
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

// Serves the page's folder and the generated files in `extra`, and writes `inject.html` into the page's <head>.
async function serve(root, entry, extra, inject) {
  const base = await realpath(root)
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1')
      if (extra.has(url.pathname)) { res.writeHead(200, { 'Content-Type': TYPES[path.extname(url.pathname)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(extra.get(url.pathname)); return }
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return }
      const file = await realpath(path.join(base, decodeURIComponent(url.pathname)))
      if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(403).end(); return }   // never outside the page's folder
      if (!(await stat(file)).isFile()) { res.writeHead(404).end(); return }
      let body = await readFile(file)
      if (file === entry && inject.html) body = Buffer.from(String(body).replace(/<\/head>|<body\b/i, m => inject.html + m))
      res.writeHead(200, { 'Content-Type': (TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream') + (/\.(html|css|m?js|svg)$/i.test(file) ? '; charset=utf-8' : ''), 'Cache-Control': 'no-store' })
      res.end(req.method === 'HEAD' ? '' : body)
    } catch { res.writeHead(404).end() }
  })
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve) })
  return { origin: 'http://127.0.0.1:' + server.address().port, close: () => new Promise(r => { server.close(r); server.closeAllConnections() }) }
}

function findChrome() {
  if (process.env.FLOW_BROWSER) return process.env.FLOW_BROWSER
  const candidates = process.platform === 'win32'
    ? ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].flatMap(v => process.env[v] ? [path.join(process.env[v], 'Google/Chrome/Application/chrome.exe'), path.join(process.env[v], 'Microsoft/Edge/Application/msedge.exe')] : [])
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium']
      : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map(n => spawnSync('which', [n], { encoding: 'utf8' }).stdout?.trim()).filter(Boolean)
  return candidates.find(p => existsSync(p)) ?? null
}

function borrowPackage(...ids) {
  const require = createRequire(path.join(process.cwd(), 'noop.js'))
  for (const id of ids.filter(Boolean)) { try { return require(id) } catch {} }
  return null
}

const READY_TIMEOUT_MS = 10000

async function withPlaywright(pw, options, urls) {
  const executablePath = findChrome() ?? undefined
  const browser = await pw.chromium.launch({ executablePath }).catch(() => pw.chromium.launch())
  try {
    const shots = []
    for (const state of options.states) {
      const context = await browser.newContext({ viewport: { width: options.width, height: options.height }, colorScheme: options.scheme, deviceScaleFactor: options.scale })
      const page = await context.newPage()
      const query = state.steps.find(s => s.kind === 'query')?.value ?? ''
      await page.goto(urls.page + query, { waitUntil: options.networkIdle ? 'networkidle' : 'domcontentloaded' })
      for (const step of state.steps) {
        if (step.kind === 'click') await page.locator(step.value).first().click()
        else if (step.kind === 'hover') await page.locator(step.value).first().hover()
        else if (step.kind === 'fill') await page.locator(step.selector).first().fill(step.text)
        else if (step.kind === 'press') await page.keyboard.press(step.value)
        else if (step.kind === 'wait') await page.waitForTimeout(Number(step.value))
        else if (step.kind === 'css') await page.addStyleTag({ content: step.value })
        else if (step.kind === 'eval') await page.evaluate(step.value)
        else if (step.kind === 'ready') {
          await page.locator(step.value).first().waitFor({ state: 'visible', timeout: READY_TIMEOUT_MS }).catch(error => {
            throw Error(`State "${state.label}" did not show ready selector ${step.value}: ${error.message}`)
          })
        }
      }
      // Eager images and fonts are part of the frame. Lazy images and background requests may never start or settle.
      await page.waitForFunction(() => document.fonts.status === 'loaded' &&
        Array.from(document.images).every(image => image.loading === 'lazy' || image.complete), null, { timeout: READY_TIMEOUT_MS })
      const shot = { animations: options.live ? 'allow' : 'disabled', caret: 'hide' }
      let buffer
      if (options.crop) {
        // Page coordinates, not viewport ones: a click may have scrolled the page.
        const box = await page.locator(options.crop).first().evaluate(el => {
          const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height } : null
        }).catch(() => null)
        if (!box) throw Error('Nothing visible matches --crop ' + options.crop)
        const pad = 16, x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad)
        buffer = await page.screenshot({ ...shot, fullPage: true, clip: { x, y, width: box.width + pad * 2, height: box.height + pad * 2 } })
      } else buffer = await page.screenshot(shot)
      shots.push(buffer)
      await context.close()
    }
    if (shots.length === 1) return shots[0]
    const page = await browser.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: options.scale })
    await page.goto(urls.strip(shots))
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())))
    const out = await page.locator('body').screenshot()          // exactly the strip, whatever the viewport
    await page.close()
    return out
  } finally { await browser.close() }
}

// Without Playwright, a headless Chrome or Edge can still take the picture: query and css steps only.
async function withChrome(chrome, options, urls, scratch) {
  const unsupported = options.states.flatMap(s => s.steps).find(s => !['query', 'css'].includes(s.kind))?.kind
    || (options.crop && '--crop') || (options.networkIdle && '--network-idle')
  if (unsupported) throw Error(`"${unsupported}" needs Playwright. Set FLOW_PLAYWRIGHT to a Playwright package path, or run from a project that has one.`)
  let n = 0
  const capture = async (url, width, height) => {
    const file = path.join(scratch, 'shot-' + n++ + '.png')
    // Asynchronous on purpose: Chrome loads the page from this process's own server, which must keep answering.
    const stderr = await new Promise(resolve => {
      const child = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--user-data-dir=' + path.join(scratch, 'profile'),
        `--window-size=${width},${height}`, `--force-device-scale-factor=${options.scale}`, '--virtual-time-budget=1500', '--blink-settings=preferredColorScheme=' + (options.scheme === 'dark' ? 0 : 1), '--screenshot=' + file, url], { stdio: ['ignore', 'ignore', 'pipe'] })
      let text = ''
      const timer = setTimeout(() => child.kill(), 60000)
      child.stderr.on('data', chunk => { text = (text + chunk).slice(-400) })
      child.on('error', error => { clearTimeout(timer); resolve(error.message) })
      child.on('close', () => { clearTimeout(timer); resolve(text) })
    })
    if (!existsSync(file)) throw Error('Chrome did not write a screenshot: ' + stderr)
    return readFile(file)
  }
  const shots = []
  for (const state of options.states) {
    const query = state.steps.find(s => s.kind === 'query')?.value ?? ''
    urls.css(state.steps.filter(s => s.kind === 'css').map(s => s.value).join('\n'))
    shots.push(await capture(urls.page + query, options.width, options.height))
  }
  if (shots.length === 1) return shots[0]
  const sizes = shots.map(pngSize), columns = shots.length <= 3 ? shots.length : Math.ceil(Math.sqrt(shots.length))
  const width = 48 + columns * Math.max(...sizes.map(s => s.width / options.scale)) + (columns - 1) * 24
  const rows = Math.ceil(shots.length / columns), height = 48 + rows * (Math.max(...sizes.map(s => s.height / options.scale)) + 30) + (rows - 1) * 24
  return capture(urls.strip(shots), Math.ceil(width), Math.ceil(height))
}

async function writePreview(options, png, engine) {
  const { width, height } = pngSize(png)
  const out = path.resolve(options.out ?? path.join(tmpdir(), `flow-preview-${Date.now()}.png`))
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, png)
  console.log(`Preview: ${out} (${width}×${height}, ${options.states.length} state${options.states.length > 1 ? 's' : ''}, ${engine})`)
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  if (options.engine === 'sharp') {
    const sharp = borrowPackage(process.env.FLOW_SHARP, 'sharp')
    if (!sharp) throw Error('Sharp was not found. Set FLOW_SHARP to an existing Sharp package path, or run from a project that has it.')
    const png = await sharp(await readFile(path.resolve(options.target))).png({ compressionLevel: 6 }).toBuffer()
    await writePreview(options, png, 'sharp')
    return
  }
  const scratch = await mkdtemp(path.join(tmpdir(), 'flow-preview-'))
  const extra = new Map(), inject = { html: '' }
  const remote = /^https?:/i.test(options.target)
  // A local page gets the what-if CSS written into its HTML, so both engines show it. A remote page gets it as a step.
  if (remote && options.css) options.states = options.states.map(s => ({ ...s, steps: [...s.steps, { kind: 'css', value: options.css }] }))
  let server = null, pageUrl = options.target
  try {
    const baseCss = (options.scheme === 'dark' ? ':root { color-scheme: dark }\n' : '') + (remote ? '' : options.css)
    const setCss = stateCss => { inject.html = (baseCss || stateCss) ? `<style data-flow-preview>${baseCss}\n${stateCss}</style>` : '' }
    setCss('')
    if (!remote) {
      const file = await realpath(path.resolve(options.target))
      server = await serve(path.dirname(file), file, extra, inject)
      pageUrl = server.origin + '/' + encodeURIComponent(path.basename(file))
    } else server = await serve(scratch, null, extra, inject)      // only hosts the strip
    const urls = {
      page: pageUrl,
      css: setCss,
      strip(shots) {
        const cells = shots.map((buffer, i) => {
          const name = `/__flow-preview/state-${i}.png`, size = pngSize(buffer)
          extra.set(name, buffer)
          return { label: options.states[i].label || 'State ' + (i + 1), src: server.origin + name, width: Math.round(size.width / options.scale), height: Math.round(size.height / options.scale) }
        })
        extra.set('/__flow-preview/strip.html', stripHtml(cells))
        return server.origin + '/__flow-preview/strip.html'
      }
    }
    const pw = options.engine !== 'chrome' ? borrowPackage(process.env.FLOW_PLAYWRIGHT, 'playwright', 'playwright-core', '@playwright/test') : null
    if (options.engine === 'playwright' && !pw) throw Error('Playwright was not found. Set FLOW_PLAYWRIGHT, or use --engine chrome.')
    let png
    if (pw) png = await withPlaywright(pw, options, urls)
    else {
      const chrome = findChrome()
      if (!chrome) throw Error('No Playwright and no Chrome or Edge found. Set FLOW_BROWSER to a Chromium-based browser.')
      png = await withChrome(chrome, options, urls, scratch)
    }
    await writePreview(options, png, pw ? 'playwright' : 'chrome')
  } finally {
    await server?.close()
    await rm(scratch, { recursive: true, force: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => { console.error(error.message); process.exit(1) })
