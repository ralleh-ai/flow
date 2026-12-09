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
  const shots = {}
  async function frame(name) {
    if (!capture) return
    const box = await page.locator('.workspace').boundingBox()
    const clip = { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 16), width: box.width + 32, height: box.height + 32 }
    shots[name] = await page.screenshot({ path: fileURLToPath(new URL(name + '.png', example)), fullPage: true, clip })
  }
  // A composite lays captured frames out on one canvas (the README hero), at the same 2x.
  async function compose(name, width, html) {
    if (!capture) return
    const src = key => 'data:image/png;base64,' + shots[key].toString('base64')
    const sheet = await browser.newPage({ viewport: { width, height: 400 }, deviceScaleFactor: 2 })
    await sheet.setContent(html(src))
    await sheet.evaluate(() => Promise.all([...document.images].map(img => img.decode())))
    await sheet.locator('main').screenshot({ path: fileURLToPath(new URL(name + '.png', example)) })
    await sheet.close()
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

  // Each stage on a phone: no sideways scroll, and from stage 2 one scroll for the page, so no turn hides under the
  // message box. The finished desk also keeps Join above the conversation. Each first screen is kept for the hero.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  for (const stage of [1, 2, 3, 4]) {
    await phone.goto(new URL('preview.html?stage=' + stage, example).href)
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `stage ${stage}: no horizontal scroll`)
    if (stage >= 2) {
      assert.ok(await phone.evaluate(() => { const log = document.getElementById('transcript'); return log.scrollHeight <= log.clientHeight + 1 }), `stage ${stage}: the transcript shows whole`)
      const turns = await phone.locator('#transcript > .message:visible').last().boundingBox()
      assert.ok(turns.y + turns.height <= (await phone.locator('#composer').boundingBox()).y, `stage ${stage}: the last turn ends above the message box`)
    }
    // The first screen, cropped to the desk's own edge so no page margin or shadow comes with it.
    const desk = await phone.locator('.workspace').boundingBox()
    if (capture) shots['phone' + stage] = await phone.screenshot({ clip: { x: desk.x, y: desk.y, width: desk.width, height: 844 - desk.y } })
  }
  assert.equal(await phone.locator('.day-plan').isVisible(), false)
  const phoneJoin = await phone.locator('.join').boundingBox()
  assert.ok(phoneJoin.y + phoneJoin.height < (await phone.locator('.conversation').boundingBox()).y, 'Join sits above the conversation')
  await phone.close()

  const canvas = 'margin:0;background:#04070c;font:15px/1.4 Inter,\'Segoe UI\',system-ui,sans-serif;color:#d4dde7'
  const step = 'font:600 12px ui-monospace,monospace;letter-spacing:.12em;color:#8cc8ff;margin-right:8px'
  // The finished desk's first screen, as a phone screenshot that fades out where the page carries on.
  await compose('stage-4-mobile', 446, src => `<body style="${canvas}"><main style="padding:28px">
    <img src="${src('phone4')}" style="display:block;width:390px;border-radius:10px;-webkit-mask-image:linear-gradient(#000 88%,transparent)"></main></body>`)
  // The README header: the four stages on a phone in a row, each cut off at one height so the row ends on a straight edge.
  const titles = ['First draft', 'Apply the craft', 'Blues and silvers', 'Finished desk']
  await compose('journey', 1564, src => `<body style="${canvas}"><main style="display:flex;gap:36px;padding:34px 48px 0">
    ${titles.map((title, i) => `<figure style="margin:0;width:340px">
      <figcaption style="margin:0 0 14px;color:#9fb0c2"><span style="${step}">STEP ${i + 1}</span>${title}</figcaption>
      <div style="height:540px;overflow:hidden;border-radius:10px 10px 0 0;box-shadow:0 0 40px #0009">
        <img src="${src('phone' + (i + 1))}" style="display:block;width:340px"></div></figure>`).join('')}</main></body>`)
  console.log('Vector passed: four stages, the phone view and the journey, with their promises checked.')
} finally {
  await browser.close()
}
