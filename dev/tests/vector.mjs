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
  // A composite lays captured frames out on one canvas (the README hero and the phone pair), at the same 2x.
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

  // The finished desk on a phone: no sideways scroll, one compact voice row, Join in reach above the conversation,
  // and the transcript opened on the latest exchange with no line cut at the top.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
  await phone.goto(new URL('preview.html?stage=4', example).href)
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal scroll')
  assert.equal(await phone.locator('.day-plan').isVisible(), false)
  const phoneJoin = await phone.locator('.join').boundingBox()
  const phoneChat = await phone.locator('.conversation').boundingBox()
  const phoneSend = await phone.locator('#composer').boundingBox()
  assert.ok(phoneJoin.y + phoneJoin.height < phoneChat.y, 'Join sits above the conversation')
  assert.ok(phoneSend.y + phoneSend.height <= 844, 'the first screen ends with the message box in view')
  assert.ok(await phone.evaluate(() => {
    const log = document.getElementById('transcript').getBoundingClientRect()
    const lines = document.querySelectorAll('#transcript :is(.byline, p, li, .suggestions)')
    return [...lines].every(line => { const r = line.getBoundingClientRect(); return r.bottom <= log.top + 1 || r.top >= log.top - 1 })
  }), 'no line of the transcript is cut at the top')
  if (capture) shots.phoneOpen = await phone.screenshot()
  await phone.getByRole('button', { name: 'Draft the ask for Maya' }).click()
  assert.equal(await phone.locator('#message').inputValue(), 'Draft the question for Maya about the launch date.')
  await phone.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  assert.ok(await phone.locator('.share').isVisible(), 'the last rail card is reachable')
  if (capture) shots.phoneDraft = await phone.screenshot()
  await phone.close()

  const canvas = 'margin:0;background:#04070c;font:15px/1.4 Inter,\'Segoe UI\',system-ui,sans-serif;color:#d4dde7'
  const label = 'margin-top:14px;text-align:center;font-size:15px;color:#9fb0c2'
  const step = 'font:600 12px ui-monospace,monospace;letter-spacing:.12em;color:#8cc8ff;margin-right:8px'
  await compose('stage-4-mobile', 900, src => `<body style="${canvas}"><main style="display:flex;justify-content:center;gap:40px;padding:36px 40px 30px">
    ${[['phoneOpen', 'Open on the next call and the latest answer'], ['phoneDraft', 'Tap a suggestion, then check prep and contacts']].map(([key, text]) => `<figure style="margin:0;width:390px">
      <img src="${src(key)}" style="display:block;width:390px;border-radius:34px;border:6px solid #1a2636;box-shadow:0 18px 50px #000a">
      <figcaption style="${label}">${text}</figcaption></figure>`).join('')}</main></body>`)
  await compose('journey', 1600, src => `<body style="${canvas}"><main style="padding:40px 44px 34px">
    <div style="display:grid;grid-template-columns:1fr 56px 1.3fr;align-items:center;gap:0">
      <figure style="margin:0"><img src="${src('stage-1-first-draft')}" style="display:block;width:100%;border-radius:10px;box-shadow:0 14px 40px #000c">
        <figcaption style="${label}"><span style="${step}">STEP 1</span>First draft</figcaption></figure>
      <svg viewBox="0 0 56 24" style="width:56px;height:24px" aria-hidden="true"><path d="M8 12h36m-9-8 9 8-9 8" fill="none" stroke="#8cc8ff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <figure style="margin:0"><img src="${src('stage-4-finished')}" style="display:block;width:100%;border-radius:10px;box-shadow:0 18px 50px #000c">
        <figcaption style="${label}"><span style="${step}">STEP 4</span>Finished desk</figcaption></figure>
    </div>
    <ol style="list-style:none;display:flex;justify-content:center;gap:10px;margin:28px 0 0;padding:0">
      ${['Make me a work assistant', 'Apply the craft', 'Blues, silvers, a new globe', 'Smaller radii, cards on one gap'].map((text, i) => `<li style="padding:9px 14px;border:1px solid #223247;border-radius:6px;background:#0c131d"><span style="${step}">${i + 1}</span>${text}</li>`).join('<li aria-hidden="true" style="align-self:center;color:#36597e">&rarr;</li>')}
    </ol></main></body>`)
  console.log('Vector passed: four stages, the phone pair and the journey, with their promises checked.')
} finally {
  await browser.close()
}
