// Browser checks for the flow skill's recorder (scripts/flow-trace.js) and script diff (scripts/flow-script.mjs).
// Needs an existing Playwright package (SCENE_PLAYWRIGHT, default 'playwright') and optionally SCENE_BROWSER_PATH.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const skill = new URL('../../.claude/skills/flow/', import.meta.url)
const { parse, diff, lint } = await import(new URL('scripts/flow-script.mjs', skill))
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const recorder = fileURLToPath(new URL('scripts/flow-trace.js', skill))
const example = new URL('assets/examples/save-contact/', skill)
const page_ = await readFile(new URL('page.html', example), 'utf8')
const script = parse(await readFile(new URL('save-contact.flow', example), 'utf8'))
assert.equal(lint(script).filter(p => p.level === 'error').length, 0, 'example script lints clean')

const widgets = `<!doctype html><html lang="en"><body>
<fancy-toggle></fancy-toggle>
<ul aria-label="Results"></ul><div role="status"></div>
<script>
customElements.define('fancy-toggle', class extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = '<button aria-label="Dark mode" data-state="off">Toggle</button>' }
  connectedCallback() { const b = this.shadowRoot.querySelector('button'); b.onclick = () => b.dataset.state = b.dataset.state === 'on' ? 'off' : 'on' }
})
async function search(q) {
  await fetch('search?q=' + encodeURIComponent(q))
  const li = document.createElement('li'); li.textContent = 'Ada Lovelace, ada@example.test'
  document.querySelector('ul').append(li); document.querySelector('[role=status]').textContent = '1 result for ' + q
}
</script></body></html>`

const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
async function open(html, init) {
  const page = await browser.newPage()
  if (init) await page.addInitScript(init)
  await page.addInitScript({ path: recorder })
  await page.route('http://fixture.test/', r => r.fulfill({ contentType: 'text/html', body: html }))
  return page
}
try {
  for (const status of [201, 422]) {
    const page = await open(page_)
    let release
    const held = new Promise(r => { release = r })
    let posts = 0
    await page.route('http://fixture.test/contacts', async r => { posts++; await held; await r.fulfill({ status, body: '{}' }) })
    await page.goto('http://fixture.test/')
    await page.getByLabel('Name').fill('Ada')
    await page.getByRole('button', { name: 'Save' }).click()
    await page.waitForFunction(() => flowTrace.entries.some(e => e.detail === 'aria-busy=true'))
    await page.getByRole('button', { name: 'Saving…' }).click({ force: true })
    release()
    await page.waitForFunction(s => flowTrace.entries.some(e => e.kind === 'announce' && e.detail.includes(s)), status === 201 ? 'saved' : 'Could not')
    await page.waitForTimeout(250)
    const entries = await page.evaluate(() => flowTrace.entries)
    assert.equal(posts, 1, 'second click while busy sends no request')
    assert.ok(entries.some(e => e.kind === 'text' && e.detail.includes('Saving…')), 'button label change recorded')
    assert.ok(!entries.some(e => JSON.stringify(e).includes('"Ada"') && e.kind === 'input'), 'typed text never recorded')
    const result = diff(script, entries, status === 201 ? '1,2' : '1,2a')
    console.log(`--- ${status}: path ${result.path}\n${result.table}`)
    const missing = result.rows.filter(r => !['Observed', 'Trigger'].includes(r.verdict))
    const allowed = /values kept|spinner shown|width unchanged/
    assert.deepEqual(missing.filter(r => !allowed.test(r.line)), [], 'every other line is observed for status ' + status)
    await page.close()
  }

  {
    // A broken implementation: no focus move and no announcement. The diff must flag both.
    const broken = page_.replace("li.focus(); announce('Contact saved')", '')
    assert.notEqual(broken, page_, 'broken variant differs')
    const page = await open(broken)
    await page.route('http://fixture.test/contacts', r => r.fulfill({ status: 201, body: '{}' }))
    await page.goto('http://fixture.test/')
    await page.getByLabel('Name').fill('Ada')
    await page.getByRole('button', { name: 'Save' }).click()
    await page.waitForFunction(() => flowTrace.entries.some(e => e.kind === 'tree'))
    await page.waitForTimeout(100)
    const result = diff(script, await page.evaluate(() => flowTrace.entries), '1,2')
    const flagged = result.rows.filter(r => r.verdict === 'Not found').map(r => r.line)
    console.log('--- broken variant flags: ' + flagged.join(' | '))
    assert.ok(flagged.includes('focus -> new row') && flagged.includes('announce "Contact saved"'), 'missing focus and announcement are flagged')
    await page.close()
  }

  const page = await open(widgets, () => { window.flowTraceOptions = { redact: true } })
  await page.route('http://fixture.test/search*', r => r.fulfill({ status: 200, body: '[]' }))
  await page.goto('http://fixture.test/')
  await page.getByRole('button', { name: 'Dark mode' }).click()
  await page.evaluate(() => search('ada lovelace'))
  await page.waitForFunction(() => flowTrace.entries.some(e => e.kind === 'announce') && flowTrace.entries.some(e => e.kind === 'network'))
  const entries = await page.evaluate(() => flowTrace.entries)
  console.log('--- shadow, data-state, redaction\n' + await page.evaluate(() => flowTrace.summary()))
  assert.ok(entries.some(e => e.kind === 'focus' && e.target.includes('Dark mode')), 'focus inside an open shadow root names the inner button')
  assert.ok(entries.some(e => e.kind === 'state' && e.detail === 'data-state=on'), 'data-state change inside a shadow root recorded')
  const text = JSON.stringify(entries)
  assert.ok(!/lovelace|ada@/i.test(text), 'redaction hides row text, announcements and query values')
  assert.ok(entries.some(e => e.kind === 'network' && e.target.includes('q=…')), 'query key kept, value hidden')
  {
    const tune = await browser.newPage()
    await tune.addInitScript({ path: fileURLToPath(new URL('scripts/tune-panel.js', skill)) })
    await tune.route('http://fixture.test/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><style>:root{--tune-coyote:150ms;--tune-shake:6px}</style><p>Prototype</p>' }))
    await tune.goto('http://fixture.test/')
    const slider = tune.getByRole('slider', { name: '--tune-coyote' })
    await slider.fill('250')
    const value = await tune.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--tune-coyote').trim())
    assert.equal(value, '250ms', 'slider writes the custom property')
    assert.equal(await tune.getByRole('slider').count(), 2, 'one slider per --tune- property')
    await tune.close()
  }
  console.log('flow-trace: all checks passed')
} finally { await browser.close() }
