// Rehearses every path of assets/examples/vendor-wizard/vendor-wizard.flow in Chromium.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const html = await readFile(new URL('../../.claude/skills/flow/assets/examples/vendor-wizard/page.html', import.meta.url), 'utf8')
const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
const errors = []
let answer = 'created'                                 // how the fake server answers the next POST
const posts = []
async function open(query = '') {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()
  page.on('pageerror', e => errors.push(e.message))
  await page.route('http://fixture.test/**', async route => {
    const req = route.request()
    if (!req.url().endsWith('/vendors')) return route.fulfill({ contentType: 'text/html', body: html })
    posts.push(req.headers()['idempotency-key'])
    if (answer === 'abort') return route.abort()
    if (answer === 'slow') await new Promise(r => setTimeout(r, 300))
    if (answer === 'rejected') return route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ message: 'That company is already a vendor.', step: 'company' }) })
    return route.fulfill({ status: 201, contentType: 'application/json', body: '{"reference":"VND-1042"}' })
  })
  await page.goto('http://fixture.test/' + query)
  return page
}
const focused = page => page.evaluate(() => document.activeElement.id)
const step = page => page.evaluate(() => new URLSearchParams(location.search).get('step'))
async function fillAll(page) {
  await page.getByLabel('Company name').fill('Acme Paper')
  await page.getByLabel('Country').selectOption('Canada')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByLabel('Full name').fill('Ada Lovelace')
  await page.getByLabel('Email').fill('ada@acme.test')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
}
async function check(name, work) { await work(); console.log('PASS ' + name) }
try {
  await check('an empty step stays put, marks the field and focuses it', async () => {
    const page = await open()
    await page.getByRole('button', { name: 'Continue' }).click()
    assert.equal(await step(page), 'company')
    assert.equal(await page.getByLabel('Company name').getAttribute('aria-invalid'), 'true')
    assert.equal(await focused(page), 'company')
    await page.getByLabel('Company name').fill('A')
    assert.equal(await page.getByLabel('Company name').getAttribute('aria-invalid'), 'false', 'the error clears as the field is fixed')
    await page.context().close()
  })
  await check('Continue moves on with a history entry, focus on the heading, and the card height unchanged', async () => {
    const page = await open()
    const before = (await page.locator('.card').boundingBox()).height
    await page.getByLabel('Company name').fill('Acme Paper'); await page.getByLabel('Country').selectOption('Canada')
    await page.getByRole('button', { name: 'Continue' }).click()
    assert.equal(await step(page), 'contact'); assert.equal(await focused(page), 'h-contact')
    assert.equal((await page.locator('.card').boundingBox()).height, before)
    await page.goBack()
    assert.equal(await step(page), 'company'); assert.equal(await page.getByLabel('Company name').inputValue(), 'Acme Paper')
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('button', { name: 'Back' }).click()
    assert.equal(await step(page), 'company', 'the page Back agrees with the browser Back')
    await page.context().close()
  })
  await check('a reload restores the draft and step; a deep link cannot skip ahead; Back never leaves the page', async () => {
    const page = await open()
    await page.getByLabel('Company name').fill('Acme Paper'); await page.getByLabel('Country').selectOption('Canada')
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.reload()
    assert.ok(await page.getByText('Restored your draft.').isVisible())
    assert.equal(await step(page), 'contact')
    await page.getByRole('button', { name: 'Back' }).click()
    assert.equal(await step(page), 'company'); assert.equal(await page.getByLabel('Company name').inputValue(), 'Acme Paper')
    await page.goto('http://fixture.test/?step=review')
    assert.equal(await step(page), 'contact', 'the furthest step reached, not review')
    await page.getByRole('button', { name: 'Start over' }).click()
    assert.equal(await step(page), 'company'); assert.equal(await page.getByLabel('Company name').inputValue(), '')
    await page.context().close()
  })
  await check('the PO field opens in reserved space and is validated only when required', async () => {
    const page = await open()
    await page.getByLabel('Company name').fill('Acme'); await page.getByLabel('Country').selectOption('Japan')
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByLabel('Full name').fill('Ada'); await page.getByLabel('Email').fill('ada@acme.test')
    await page.getByRole('button', { name: 'Continue' }).click()
    const y = (await page.getByRole('button', { name: 'Continue' }).boundingBox()).y
    await page.getByLabel('Purchase orders required').check()
    assert.equal((await page.getByRole('button', { name: 'Continue' }).boundingBox()).y, y, 'nothing moves')
    await page.getByRole('button', { name: 'Continue' }).click()
    assert.equal(await focused(page), 'po')
    await page.getByLabel('Purchase orders required').uncheck()
    await page.getByRole('button', { name: 'Continue' }).click()
    assert.equal(await step(page), 'review')
    assert.ok(await page.getByText('Not required').isVisible())
    await page.context().close()
  })
  await check('Edit from Review returns to Review', async () => {
    const page = await open()
    await fillAll(page)
    await page.getByRole('button', { name: 'Edit Contact' }).click()
    assert.equal(await focused(page), 'h-contact')
    await page.getByLabel('Email').fill('ada@paper.test')
    await page.getByRole('button', { name: 'Back to review' }).click()
    assert.equal(await step(page), 'review'); assert.ok(await page.getByText('ada@paper.test').isVisible())
    await page.context().close()
  })
  await check('submit is busy once, succeeds, clears the draft, and Back cannot resubmit', async () => {
    const page = await open()
    await fillAll(page)
    assert.equal(await page.locator('#alert').isVisible(), false, 'no empty alert before submitting')
    answer = 'slow'; posts.length = 0
    await page.getByRole('button', { name: 'Submit vendor' }).click()
    await page.locator('#next').dispatchEvent('click')
    assert.equal(await page.locator('#next-label').innerText(), 'Submitting…')
    await page.getByRole('heading', { name: 'Vendor added' }).waitFor()
    assert.equal(posts.length, 1, 'one request')
    assert.ok(await page.getByText('VND-1042').isVisible()); assert.equal(await focused(page), 'h-done')
    for (const id of ['#footer', '#restored', '#steps']) assert.equal(await page.locator(id).isVisible(), false, id + ' is gone once the vendor is added')
    assert.equal(await page.evaluate(() => localStorage.getItem('flow-example-vendor-draft-v1')), null)
    await page.goBack()
    assert.ok(await page.getByRole('heading', { name: 'Vendor added' }).isVisible())
    await page.context().close()
  })
  await check('a rejection says why and leads to the step to fix', async () => {
    const page = await open()
    await fillAll(page)
    answer = 'rejected'
    await page.getByRole('button', { name: 'Submit vendor' }).click()
    await page.getByText('That company is already a vendor.').waitFor()
    assert.equal(await focused(page), 'alert')
    await page.getByRole('button', { name: 'Fix it' }).click()
    assert.equal(await step(page), 'company')
    assert.ok(await page.getByRole('button', { name: 'Back to review' }).isVisible())
    await page.context().close()
  })
  await check('an unknown outcome offers a safe retry with the same idempotency key', async () => {
    const page = await open()
    await fillAll(page)
    answer = 'abort'; posts.length = 0
    await page.getByRole('button', { name: 'Submit vendor' }).click()
    await page.getByText("We couldn't confirm the submission.", { exact: false }).waitFor()
    assert.equal(await page.locator('#next-label').innerText(), 'Try again')
    assert.ok(await page.getByText('Acme Paper', { exact: true }).isVisible(), 'the submitted draft survives the unknown outcome')
    assert.ok(await page.getByText('ada@acme.test', { exact: true }).isVisible(), 'the contact survives the unknown outcome')
    answer = 'created'
    await page.getByRole('button', { name: 'Try again' }).click()
    await page.getByRole('heading', { name: 'Vendor added' }).waitFor()
    assert.equal(posts.length, 2); assert.equal(posts[0], posts[1]); assert.match(posts[0], /^[0-9a-f]{32}$/)
    await page.context().close()
  })
  assert.deepEqual(errors, [], 'no page errors')
  console.log('wizard: every path of vendor-wizard.flow behaves as scripted')
} finally { await browser.close() }
