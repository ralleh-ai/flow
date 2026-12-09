import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

// Rehearses the four stages of the README showcase, plus the finished desk on a phone.
// Each stage is preview.html?stage=N; the checks below are the promises each stage's prompt asked for.
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.SCENE_PLAYWRIGHT || 'playwright')
const example = new URL('../../docs/examples/voice-console/', import.meta.url)
const capture = process.argv.includes('--capture')
const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH })
const near = (a, b, label) => assert.ok(Math.abs(a - b) <= 1, `${label}: ${a} vs ${b}`)
try {
  // Desktop frames are captured at 2x and cropped to the desk plus a 16 px margin, so they stay sharp at README width.
  const page = await browser.newPage({ viewport: { width: 1240, height: 820 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  const open = stage => page.goto(new URL('preview.html?stage=' + stage, example).href)
  const shown = selector => page.locator(selector).first().isVisible()
  const bottom = async selector => { const b = await page.locator(selector).first().boundingBox(); return b.y + b.height }
  async function frame(name, crop = true) {
    if (!capture) return
    const box = crop && await page.locator('.workspace').boundingBox()
    const clip = box && { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 16), width: box.width + 32, height: box.height + 32 }
    await page.screenshot({ path: fileURLToPath(new URL(name + '.png', example)), fullPage: true, ...(clip ? { clip } : {}) })
  }

  // Stage 1: the first draft. One exchange, an open question, the green palette.
  await open(1)
  assert.equal(await shown('.ask'), true)
  assert.equal(await shown('.later'), false)
  assert.equal(await shown('.up-next'), false)
  await frame('stage-1-first-draft')

  // Stage 2: the craft pass. The question becomes a tracked status line; messages and composer share one right edge.
  await open(2)
  assert.equal(await shown('.ask'), false)
  assert.equal(await shown('.tracked'), true)
  const reply = await page.locator('.message.assistant').first().boundingBox()
  const composer = await page.locator('#composer').boundingBox()
  assert.ok(reply.x + reply.width <= composer.x + composer.width + 1, 'reply stays inside the composer edge')
  await frame('stage-2-clean-conversation')

  // Stage 3: blues and silvers, a globe with an orbit, the conversation pushed up and the day under the mic.
  await open(3)
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()), '#8cc8ff')
  assert.ok(await page.locator('#mesh .orbit').count() > 0, 'the globe has its orbit')
  assert.equal(await shown('.later'), true)
  assert.equal(await shown('.up-next'), true)
  await frame('stage-3-blue-silver')

  // Stage 4: smaller radii, gradients and shadows; rail cards on one gap, every column ending on one line.
  await open(4)
  assert.equal(await page.locator('#agendaProgress').textContent(), '2 of 3 done')
  const cards = await page.locator('.call-context section').evaluateAll(list => list.map(el => el.getBoundingClientRect()))
  const gaps = cards.slice(1).map((card, i) => Math.round(card.top - cards[i].bottom))
  assert.deepEqual([...new Set(gaps)], [12], 'rail cards sit on one 12 px gap')
  const line = await bottom('#composer')
  near(await bottom('.call-card'), line, 'Join ends on the composer line')
  near(await bottom('.call-context section:last-child'), line, 'the last rail card ends on the composer line')
  await page.getByRole('button', { name: 'Draft the ask for Maya' }).click()
  assert.equal(await page.locator('#message').inputValue(), 'Draft the question for Maya about the launch date.')
  await page.locator('#message').fill('')
  await page.locator('#message').blur()
  await page.mouse.move(0, 0)
  await frame('stage-4-finished')

  // The finished desk on a phone: no sideways scroll, one compact voice row, Join in reach above the conversation.
  await page.setViewportSize({ width: 390, height: 844 })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll')
  assert.equal(await shown('.day-plan'), false)
  assert.equal(await shown('.join'), true)
  const join = await page.locator('.join').boundingBox()
  assert.ok(join.y + join.height < (await page.locator('.conversation').boundingBox()).y, 'Join sits above the conversation')
  await frame('stage-4-mobile', false)
  console.log('Vector passed: four stages and the phone view, with their promises checked.')
} finally {
  await browser.close()
}
