// Rehearses assets/examples/skinned-console: the skin contract, every path of skinned-console.flow, image fallbacks and the craft bar.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const root = fileURLToPath(new URL('../../.claude/skills/flow/assets/examples/skinned-console/', import.meta.url))
const audit = fileURLToPath(new URL('../../.claude/skills/flow/scripts/craft-audit.js', import.meta.url))
const html = await readFile(path.join(root, 'page.html'), 'utf8')
const skinCss = await readFile(path.join(root, 'skin-steel.css'), 'utf8')
const images = (await readdir(path.join(root, 'skins/steel'))).filter(f => f.endsWith('.svg'))
const types = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml' }
const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
const errors = []
async function open(query = '', { width = 1280, scheme = 'light', block = null } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme })
  page.on('pageerror', e => errors.push(e.message))
  const missing = []
  await page.route('http://fixture.test/**', async route => {
    const name = decodeURIComponent(new URL(route.request().url()).pathname.slice(1)) || 'page.html'
    if (block && name.endsWith(block)) return route.abort()
    try { await route.fulfill({ contentType: types[path.extname(name)] ?? 'application/octet-stream', body: await readFile(path.join(root, name)) }) }
    catch { missing.push(name); await route.fulfill({ status: 404, body: '' }) }
  })
  await page.goto('http://fixture.test/page.html' + query)
  await page.evaluate(() => document.fonts.ready)
  return { page, missing }
}
const steel = '[data-skin=steel] '
async function check(name, work) { await work(); console.log('PASS ' + name) }
try {
  await check('the skin is only variables, and every slot it fills is one the component reads', async () => {
    assert.ok(!/[{]\s*[a-z-]+\s*:/.test(skinCss.replace(/\[data-skin="steel"\]\s*\{|--[a-z-]+\s*:/g, '')), 'the skin sets only custom properties')
    const declared = [...skinCss.matchAll(/(--[a-z-]+)\s*:/g)].map(m => m[1])
    for (const name of declared) assert.ok(html.includes(`var(${name}`), name + ' is read by the component')
  })
  await check('every image in the skin folder is used by the skin and listed in the guide', async () => {
    for (const file of images) { assert.ok(skinCss.includes('skins/steel/' + file), file + ' in skin-steel.css'); assert.ok(html.includes(`'${file}'`), file + ' in the guide') }
  })
  await check('every image loads, the skinned console draws them, and the default console draws none', async () => {
    const { page, missing } = await open('?speed=20')
    await page.waitForLoadState('networkidle')
    assert.deepEqual(missing, [])
    const look = await page.evaluate(() => [...document.querySelectorAll('.console')].map(c => ({ bg: getComputedStyle(c).backgroundImage, frame: getComputedStyle(c).borderImageSource, button: getComputedStyle(c.querySelector('.run')).borderImageSource })))
    assert.equal(look[0].bg, 'none, none'); assert.equal(look[0].frame, 'none'); assert.equal(look[0].button, 'none')
    assert.match(look[1].bg, /sheen\.svg.*panel-texture\.svg/); assert.match(look[1].frame, /panel-frame\.svg/); assert.match(look[1].button, /button\.svg/)
    const loaded = await page.evaluate(names => Promise.all(names.map(n => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = 'skins/steel/' + n }))), images)
    assert.ok(loaded.every(Boolean), 'every image decodes')
    await page.close()
  })
  await check('run: busy without moving anything, an image replaces the spinner in the skin, the log keeps its height', async () => {
    const { page } = await open('?speed=4')
    for (const scope of ['', steel]) {
      const run = page.locator(scope + '.run').first(), screen = page.locator(scope + '.screen').first(), log = page.locator(scope + '.log').first()
      const before = { run: (await run.boundingBox()).width, screen: (await screen.boundingBox()).height, log: (await log.boundingBox()).height }
      await run.click(); await run.dispatchEvent('click')                       // a second press while running is ignored (Playwright's click would wait for aria-disabled to clear)
      assert.equal(await run.getAttribute('aria-disabled'), 'true'); assert.equal(await page.locator(scope + '.run .label').first().innerText(), 'Running…')
      const busy = await page.locator(scope + '.console').first().evaluate(c => [getComputedStyle(c.querySelector('.spin')).display, getComputedStyle(c.querySelector('.sprite')).display])
      assert.deepEqual(busy, scope ? ['none', 'block'] : ['block', 'none'])
      assert.equal((await run.boundingBox()).width, before.run, 'Run keeps its width'); assert.equal((await screen.boundingBox()).height, before.screen, 'the screen keeps its height')
      await page.locator(scope + '.readout strong').first().filter({ hasText: 'Done' }).waitFor()
      assert.equal(await log.locator('li').count(), 1, 'one run, one row')
      assert.equal((await log.boundingBox()).height, before.log, 'the log keeps its height')
    }
    await page.close()
  })
  await check('stop moves focus to Run; failure explains itself and offers a retry', async () => {
    const { page } = await open()
    await page.locator(steel + '.run').click()
    await page.locator(steel + '.stop').click()
    assert.match(await page.locator(steel + '.readout strong').innerText(), /^Stopped at \d+%$/)
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('run')), true)
    await page.close()
    const failing = await open('?fail&speed=6')
    await failing.page.locator(steel + '.run').click()
    await failing.page.locator(steel + '.readout strong').filter({ hasText: 'Failed at 60%' }).waitFor()
    assert.equal(await failing.page.locator(steel + '.run .label').innerText(), 'Retry backup')
    assert.equal(await failing.page.locator('#status').textContent(), 'Backup failed: the backup disk did not answer')
    await failing.page.close()
  })
  await check('a button image that fails to load falls back to a solid, readable button', async () => {
    const { page } = await open('', { block: 'button.svg' })
    await page.waitForLoadState('networkidle')
    const run = await page.locator(steel + '.run').evaluate(b => ({ bg: getComputedStyle(b).backgroundColor, ink: getComputedStyle(b).color }))
    assert.equal(run.bg, 'rgb(138, 69, 32)'); assert.equal(run.ink, 'rgb(255, 241, 226)')
    await page.close()
  })
  await check('the craft bar holds in every state, at 375 and 1280 px, light and dark', async () => {
    for (const [width, scheme] of [[375, 'light'], [1280, 'dark'], [375, 'dark'], [1280, 'light']])
      for (const [state, query, act] of [['idle', ''], ['running', '', p => p.locator(steel + '.run').click()], ['failed', '?fail&speed=8', async p => { await p.locator(steel + '.run').click(); await p.waitForTimeout(300) }]]) {
        const { page } = await open(query, { width, scheme })
        if (act) await act(page)
        await page.addScriptTag({ path: audit })
        const issues = await page.evaluate(() => flowCraft.audit())
        assert.deepEqual(issues.map(i => `${i.severity} ${i.check}: ${i.target} (${i.evidence})`), [], `${state} at ${width} px ${scheme}`)
        await page.close()
      }
  })
  assert.deepEqual(errors, [], 'no page errors')
  console.log('skin: the contract holds and every path of skinned-console.flow behaves as scripted')
} finally { await browser.close() }
