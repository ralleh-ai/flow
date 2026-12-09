import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.SCENE_PLAYWRIGHT || 'playwright')
const example = new URL('../../docs/examples/voice-console/', import.meta.url)
const capture = process.argv.includes('--capture')
const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 1240, height: 720 }, reducedMotion: 'reduce' })
  const open = query => page.goto(new URL('preview.html' + query, example).href)
  async function frame(name) {
    if (capture) await page.screenshot({ path: fileURLToPath(new URL(name + '.png', example)), fullPage: true })
  }
  await open('?version=1')
  assert.equal(await page.locator('.shortcut-item:visible').count(), 3)
  await frame('dark-desktop')
  await open('')
  const draft = 'Before Jordan releases the plates:'
  const input = page.locator('#message')
  const toggle = page.locator('#shortcutToggle')
  const rail = page.locator('.call-context')
  const actions = page.locator('.shortcut-item')
  await page.locator('#prepTasks input').nth(1).check()
  assert.equal(await page.locator('.agenda [data-done]').count(), 2)
  await input.fill(draft)
  await frame('call-workspace')
  const closed = await rail.boundingBox()

  async function focusApproval() {
    await toggle.press('Enter')
    await page.locator('#next').press('Enter')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus strong').textContent(), 'Ask for sign-off')
  }

  await page.mouse.move(0, 0)
  await focusApproval()
  const popup = await page.locator('#shortcuts').boundingBox()
  assert.deepEqual(await rail.boundingBox(), closed)
  assert.ok(popup.x < closed.x + closed.width && popup.x + popup.width > closed.x)
  assert.ok(popup.y < closed.y + closed.height && popup.y + popup.height > closed.y)
  const question = await actions.last().locator('small').textContent()
  await frame('shortcuts-open')
  await page.keyboard.press('Escape')
  assert.equal(await input.inputValue(), draft)
  assert.equal(await page.locator(':focus').getAttribute('id'), 'shortcutToggle')
  assert.equal(await page.locator('#pageStatus').textContent(), '1 / 2')

  await focusApproval()
  await page.keyboard.press('Enter')
  assert.equal(await input.inputValue(), draft + ' ' + question)
  assert.equal(await page.locator(':focus').getAttribute('id'), 'message')
  assert.equal(await page.locator('.message').count(), 2)
  await page.setViewportSize({ width: 410, height: 800 })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light' })
  await input.blur()
  assert.equal(await page.locator('#prepProgress').textContent(), '2 / 3 done')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await frame('light-mobile')
  await input.press('Enter')
  await page.waitForFunction(() => document.querySelectorAll('.message').length === 4)
  console.log('Vector passed: four frames, linked checklist, keyboard paging, Escape, append and explicit send.')
} finally {
  await browser.close()
}
