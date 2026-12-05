// Runs one scenario (load, add, delete, server change + refresh, filter to zero, empty the list) against the
// skill's stable-list example and a deliberately unstable fixture, then checks the stability analyzer:
// the example must show no high or medium issues; the fixture must be caught.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const skill = new URL('../../.claude/skills/flow/', import.meta.url)
const { stability, stabilityTable } = await import(new URL('scripts/flow-script.mjs', skill))
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const recorder = fileURLToPath(new URL('scripts/flow-trace.js', skill))
const stable = await readFile(new URL('assets/examples/stable-list/page.html', skill), 'utf8')
const unstable = await readFile(new URL('./fixtures/unstable-list.html', import.meta.url), 'utf8')
const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })

// Wait for the end state, not for a fixed time: the DOM has been quiet for 250 ms and no transition is running
// Fixed waits passed alone but ran short when the machine was busy.
const settle = page => page.waitForFunction(() => {
  if (!window.__quiet) {
    window.__quiet = { at: performance.now() }
    new MutationObserver(() => { window.__quiet.at = performance.now() }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
    return false
  }
  // Transitions are at most a second long; longer ones (an undo countdown, a spinner) are timers to act within, not to wait out.
  const transition = a => a.playState === 'running' && a.effect?.getComputedTiming().activeDuration <= 1000
  return performance.now() - window.__quiet.at > 250 && !document.getAnimations().some(transition)
}, null, { polling: 50 })

async function scenario(html, query = '?delay=150') {
  const page = await browser.newPage({ viewport: { width: 420, height: 800 } })
  await page.addInitScript({ path: recorder })
  await page.route('http://fixture.test/**', r => r.fulfill({ contentType: 'text/html', body: html }))
  await page.goto('http://fixture.test/' + query)
  await page.getByRole('button', { name: 'Delete Draft the release notes' }).waitFor()
  await settle(page)
  await page.getByLabel('New task').fill('Write the empty-state copy')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByRole('button', { name: 'Delete Write the empty-state copy' }).waitFor()
  await settle(page)
  await page.getByRole('button', { name: 'Delete Review the onboarding copy' }).click()
  await settle(page)
  await page.evaluate(() => window.flowExample.serverRename('t3', 'Book the usability study'))
  await page.getByRole('button', { name: 'Refresh' }).click()
  await page.getByRole('button', { name: 'Delete Book the usability study' }).waitFor()
  await settle(page)
  if (await page.getByRole('button', { name: 'Next page' }).count()) {     // the full example: paging, filters, completing, undo
    await page.getByRole('button', { name: 'Undo delete of Review the onboarding copy' }).click()
    await settle(page)
    await page.getByRole('button', { name: 'Next page' }).click(); await settle(page)
    await page.getByRole('button', { name: 'Previous page' }).click(); await settle(page)
    await page.getByRole('radio', { name: /^Open/ }).check(); await settle(page)
    await page.getByRole('checkbox', { name: 'Done: Draft the release notes' }).check({ force: true })
    await page.getByRole('checkbox', { name: 'Done: Draft the release notes' }).waitFor({ state: 'detached' })   // lingers, then collapses out
    await settle(page)
    await page.getByRole('radio', { name: /^All/ }).check(); await settle(page)
  }
  const entries = await page.evaluate(() => flowTrace.entries)
  await page.close()
  return entries
}
try {
  const good = stability(await scenario(stable))
  console.log('--- stable-list example\n' + stabilityTable(good))
  assert.deepEqual(good.filter(i => i.severity !== 'low'), [], 'the example has no high or medium stability issues')

  const bad = stability(await scenario(unstable, ''))
  console.log('--- unstable fixture\n' + stabilityTable(bad))
  const kinds = new Set(bad.map(i => i.kind))
  for (const kind of ['false empty state', 'container rebuilt', 'focus lost']) assert.ok(kinds.has(kind), 'unstable fixture: expected ' + kind)

  // Empty states: start empty, never flash "No tasks" before the answer, then add the first task and filter to zero.
  const page = await browser.newPage()
  await page.addInitScript({ path: recorder })
  await page.route('http://fixture.test/**', r => r.fulfill({ contentType: 'text/html', body: stable }))
  await page.goto('http://fixture.test/?empty&delay=300')
  await page.waitForTimeout(100)        // deliberately inside the 300 ms load: nothing may claim "empty" yet
  assert.equal(await page.getByText('No tasks yet').isVisible(), false, 'no empty state while loading')
  await page.getByText('No tasks yet').waitFor()
  await page.getByLabel('New task').fill('First task')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByRole('button', { name: 'Delete First task' }).waitFor()
  await page.getByLabel('Search tasks').fill('zzz')
  await page.getByText('No tasks match “zzz”').waitFor()
  await page.getByRole('button', { name: 'Show all tasks' }).click()
  await settle(page)
  const emptyIssues = stability(await page.evaluate(() => flowTrace.entries)).filter(i => i.severity !== 'low')
  console.log('--- empty-state path\n' + stabilityTable(emptyIssues))
  assert.deepEqual(emptyIssues, [], 'empty-state path has no high or medium issues')
  await page.close()
  console.log('stability: all checks passed')
} finally { await browser.close() }
