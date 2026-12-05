// The shipped examples must meet the craft bar: no craft-audit findings at narrow and wide widths, light and dark,
// in their main states. A deliberately plain page must be flagged, so the audit is known to be looking.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { startServer } from '../../.claude/skills/flow/scripts/workbench.mjs'
import { moments } from '../../.claude/skills/flow/assets/workbench/state.mjs'
const skill = new URL('../../.claude/skills/flow/', import.meta.url)
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const audit = fileURLToPath(new URL('scripts/craft-audit.js', skill))
const pages = {
  tasks: await readFile(new URL('assets/examples/stable-list/page.html', skill), 'utf8'),
  contact: await readFile(new URL('assets/examples/save-contact/page.html', skill), 'utf8'),
  wizard: await readFile(new URL('assets/examples/vendor-wizard/page.html', skill), 'utf8'),
  plain: await readFile(new URL('./fixtures/unstable-list.html', import.meta.url), 'utf8')
}
const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
async function findings(html, query, { width, scheme }, act) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, colorScheme: scheme })
  await page.route('http://fixture.test/**', r => {
    const url = r.request().url()
    if (url.endsWith('/contacts')) return r.fulfill({ status: 201, body: '{}' })
    if (url.endsWith('/vendors')) return r.fulfill({ status: 422, contentType: 'application/json', body: '{"message":"That company is already a vendor.","step":"company"}' })
    return r.fulfill({ contentType: 'text/html', body: html })
  })
  await page.goto('http://fixture.test/' + query)
  await page.waitForTimeout(400)
  if (act) await act(page)
  await page.addScriptTag({ path: audit })
  const issues = await page.evaluate(() => flowCraft.audit())
  await page.close()
  return issues
}
async function wizardTo(page, step) {                // fill the vendor wizard up to a step
  await page.getByLabel('Company name').fill('Acme Paper'); await page.getByLabel('Country').selectOption('Canada')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByLabel('Full name').fill('Ada Lovelace'); await page.getByLabel('Email').fill('ada@acme.test')
  await page.getByRole('button', { name: 'Continue' }).click()
  if (step === 'review') await page.getByRole('button', { name: 'Continue' }).click()
  await page.waitForTimeout(300)
}
const states = {
  tasks: [['loaded', '?delay=20'], ['empty', '?delay=20&empty'], ['no match', '?delay=20', p => p.getByLabel('Search tasks').fill('zzz')],
          ['invalid', '?delay=20', p => p.getByRole('button', { name: 'Add', exact: true }).click()], ['failed', '?delay=20&fail']],
  contact: [['form', ''], ['invalid', '', p => p.getByRole('button', { name: 'Save contact' }).click()],
            ['saved', '', async p => { await p.getByLabel('Name').fill('Ada Lovelace'); await p.getByRole('button', { name: 'Save contact' }).click(); await p.waitForTimeout(400) }]],
  wizard: [['first step', ''], ['invalid', '', p => p.getByRole('button', { name: 'Continue' }).click()],
           ['terms with PO', '', async p => { await wizardTo(p, 'terms'); await p.getByLabel('Purchase orders required').check() }],
           ['rejected on review', '', async p => { await wizardTo(p, 'review'); await p.getByRole('button', { name: 'Submit vendor' }).click(); await p.locator('#alert').waitFor() }]]
}
try {
  for (const [name, list] of Object.entries(states))
    for (const [state, query, act] of list)
      for (const view of [{ width: 375, scheme: 'light' }, { width: 1280, scheme: 'dark' }]) {
        const issues = await findings(pages[name], query, view, act)
        assert.deepEqual(issues.map(i => `${i.severity} ${i.check}: ${i.target} (${i.evidence})`), [], `${name} / ${state} at ${view.width} px ${view.scheme}`)
      }
  // The workbench: every starting state, plus the states only reached by acting.
  const server = await startServer(fileURLToPath(new URL('assets/workbench/', skill)))
  try {
    const bench = []
    for (const [scene, list] of Object.entries(moments)) for (const moment of Object.keys(list)) bench.push([scene + '/' + moment, '?scene=' + scene + '&moment=' + moment])
    bench.push(['reorder tools', '?scene=audio&moment=library', p => p.locator('#move-reed').click()],
      ['rule error', '?scene=flow&moment=exception', async p => { await p.locator('#edit-rule').click(); await p.locator('#rule-reply').fill(''); await p.getByRole('button', { name: 'Save rule' }).click() }],
      ['transfer', '?scene=upload&moment=ready', async p => { await p.locator('#sample-file').click(); await p.locator('#advance').click() }],
      ['added', '?scene=upload&moment=processing', p => p.locator('#advance').click()],
      ['help open', '?scene=audio&moment=library', p => p.locator('#help-button').click()])
    for (const [state, query, act] of bench)
      for (const view of [{ width: 375, scheme: 'light' }, { width: 1280, scheme: 'dark' }]) {
        const page = await browser.newPage({ viewport: { width: view.width, height: 800 }, colorScheme: view.scheme })
        await page.goto(server.url + query)
        if (act) await act(page)
        await page.addScriptTag({ path: audit })
        const issues = await page.evaluate(() => flowCraft.audit())
        await page.close()
        assert.deepEqual(issues.map(i => `${i.severity} ${i.check}: ${i.target} (${i.evidence})`), [], `workbench / ${state} at ${view.width} px ${view.scheme}`)
      }
    // Tooltips: keyboard focus shows one at once, Esc hides it, and the play tip follows the control.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    await page.goto(server.url + '?scene=audio&moment=library')
    await page.locator('#reset').focus(); await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'play')
    assert.equal(await page.locator('#tip').innerText(), 'Play')
    assert.ok(await page.locator('#tip').isVisible())
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#tip').isVisible(), false)
    await page.locator('#theme').hover(); await page.waitForTimeout(650)
    assert.equal(await page.locator('#tip').innerText(), 'Dark theme')
    await page.close()
  } finally { await server.close() }
  const plain = await findings(pages.plain, '', { width: 1280, scheme: 'light' })
  console.log('--- plain page findings: ' + [...new Set(plain.map(i => i.check))].join(', '))
  assert.ok(plain.length > 0, 'the plain page is flagged')
  console.log('craft: every shipped example and the workbench meet the bar in every state checked')
} finally { await browser.close() }
