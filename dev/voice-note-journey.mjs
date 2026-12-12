import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = new URL('../docs/examples/voice-notes/', import.meta.url)
const require = createRequire(import.meta.url)
const width = 440, height = 570
const filenames = ['01-wireframe.svg', '02-explore.svg', '03-prototype.svg', '04-review.svg']
const lockedCapture = '04-locked.png'
const stages = ['Wireframe', 'Explore controls', 'Build the prototype', 'Lock and capture']
const captions = ['One job, one primary action', 'Add a meter, transcript and shortcuts', 'Open Shortcuts over the same layout', 'Show the approved review state']
const shortcutLabels = ['Summarize', 'Pull actions', 'Save as note']
const mode = process.argv[2] ?? 'all'
if (!['all', '--svg', '--headless'].includes(mode) || process.argv.length > 3) {
  throw Error('Usage: node dev/voice-note-journey.mjs [--svg | --headless]')
}

const file = name => new URL(name, root)
const xml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char])
const svg = (w, h, body, title) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h +
  '" viewBox="0 0 ' + w + ' ' + h + '" role="img"><title>' + xml(title) + '</title>' + body + '</svg>'
const rect = (x, y, w, h, fill, stroke = 'none', radius = 0) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + radius + '" fill="' + fill + '" stroke="' + stroke + '"/>'
const label = (x, y, value, fill, size = 15, weight = 400) =>
  '<text x="' + x + '" y="' + y + '" fill="' + fill + '" font-family="Segoe UI, sans-serif" font-size="' + size +
  '" font-weight="' + weight + '">' + xml(value) + '</text>'
const circle = (x, y, r, fill, stroke = 'none') =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '"/>'

function globe(accent) {
  return '<g fill="none" stroke="' + accent + '" stroke-width="1.1">' +
    circle(62, 62, 44, '#19354c', accent) +
    [12, 25, 36].map(rx => '<ellipse cx="62" cy="62" rx="' + rx + '" ry="44" opacity=".7"/>').join('') +
    [34, 48, 62, 76, 90].map((y, i) => '<ellipse cx="62" cy="' + y + '" rx="' + [32, 41, 44, 41, 32][i] + '" ry="5" opacity=".62"/>').join('') +
    '<ellipse cx="62" cy="62" rx="60" ry="21" transform="rotate(-24 62 62)" opacity=".58" stroke-dasharray="3 5"/>' +
    circle(105, 37, 3, accent) + '</g>'
}

const themes = [
  { background: '#f1ebfc', panel: '#fcf9ff', inner: '#eee4ff', ink: '#271a3a', mute: '#554467', accent: '#5c3198', border: '#c9b5df' },
  { background: '#07121d', panel: '#101e2b', inner: '#172a3b', ink: '#e7eef7', mute: '#a6bdd0', accent: '#a9d9fe', border: '#3d5871' },
]

function wireframe() {
  const ink = '#171717', quiet = '#545454', edge = '#bbb'
  const body = rect(0, 0, width, height, '#ececec') + rect(14, 14, 412, 542, '#fff', edge) +
    label(35, 58, 'Voice Notes', ink, 25, 700) + label(35, 82, 'Print proof', quiet, 14) +
    rect(35, 105, 369, 1, edge) +
    label(35, 146, 'Conversation', ink, 17, 650) +
    rect(35, 161, 369, 126, '#f5f5f5', edge) +
    label(49, 190, 'Prompt', quiet, 12, 650) +
    label(49, 220, 'What should we remember', ink, 19, 600) +
    label(49, 247, 'from the proof review?', ink, 19, 600) +
    label(35, 342, 'Your note appears here after recording.', quiet, 14) +
    rect(35, 453, 369, 1, edge) +
    rect(35, 474, 369, 52, ink) + label(53, 507, 'Record note', '#fff', 16, 650)
  return svg(width, height, body, 'Wireframe: capture one voice note')
}

function sketch(stage) {
  if (stage === 0) return wireframe()
  const { background, panel, inner, ink, mute, accent, border } = themes[stage === 1 ? 0 : 1]
  const base = rect(0, 0, width, height, background) + rect(14, 14, 412, 542, panel, border, 15)
  const title = rect(34, 31, 34, 34, inner, border, 7) + label(43, 55, '∿', accent, 23, 650) +
    label(79, 50, 'Voice Notes', ink, 22, 650) + label(80, 65, 'PRINT PROOF', mute, 10, 650)
  const toggle = stage === 2
    ? rect(307, 34, 96, 31, '#224462', accent, 6) + label(319, 54, 'Shortcuts ⌃', accent, 12, 600)
    : stage === 3 ? rect(317, 34, 86, 31, inner, border, 6) + label(330, 54, 'Shortcuts ⌄', accent, 12, 600) : ''
  const orb = stage === 1
    ? circle(220, 151, 33, '#6842a4') + label(208, 159, '∿', '#fff', 29, 700)
    : '<g transform="translate(158 96)">' + globe(accent) + '</g>'
  const bars = [4, 7, 11, 6, 15, 10, 21, 13, 8, 16, 22, 13, 6, 18, 11, 6, 9, 4]
  const eq = bars.map((h, i) => rect(167 + i * 6, 223 - h / 2, 3, h, accent, 'none', 1)).join('')
  const monitor = rect(34, 84, 370, 184, background, border, 9) + label(47, 103, 'VOICE MONITOR', mute, 10, 650) +
    label(332, 103, 'MIC INPUT', mute, 10, 650) + orb + eq +
    rect(155, 237, 82, 22, inner, border, 5) + label(165, 252, 'Record note', accent, 11, 600) + label(244, 252, 'Mic muted', mute, 11)
  const rail = stage === 1
    ? rect(278, 304, 126, 154, inner, border, 8) + label(289, 326, 'Shortcuts', ink, 14, 650) +
      shortcutLabels.map((name, index) =>
        rect(290, 338 + index * 36, 102, 28, panel, border, 4) + label(300, 356 + index * 36, name, accent, 11, 600)).join('')
    : ''
  const lines = stage === 1 ? ['What should we remember', 'from the proof review?'] : ['What should we remember from the proof review?']
  const turn = stage === 3 ? ['Ask Maya to approve the warmer cover stock before 2:00.'] :
    stage === 2 ? ['Ask Maya to approve the warmer cover stock', 'before 2:00.'] :
    ['Ask Maya to approve the', 'warmer cover stock.']
  const conversation = label(34, 293, 'CONVERSATION', mute, 10, 650) +
    lines.map((line, i) => label(34, 319 + i * 18, line, ink, 14)).join('') +
    (stage === 1
      ? rect(34, 352, 227, 82, inner, border, 7) + label(46, 374, 'YOU · TRANSCRIPT', accent, 10, 650)
      : rect(34, 334, 2, 42, accent)) +
    turn.map((line, i) => label(45, (stage === 1 ? 398 : 349) + i * 18, line, ink, 13)).join('') +
    (stage === 2 ? rect(34, 392, 370, 50, inner, border, 6) + label(48, 423, 'Recording complete. Review your transcript.', accent, 13, 600) : '')
  const review = stage === 3
    ? rect(34, 403, 370, 130, inner, border, 8) + label(47, 427, 'Review note', ink, 16, 650) +
      label(346, 427, 'Unsaved', mute, 12) + rect(47, 438, 344, 42, panel, border, 5) +
      label(54, 455, 'Ask Maya to approve the warmer cover stock', ink, 13) + label(54, 472, 'before 2:00.', ink, 13) +
      rect(47, 488, 344, 34, '#d1e6f7', 'none', 6) + label(58, 510, 'Save note', '#13273a', 13, 700)
    : rect(34, 492, 370, 40, stage === 2 ? '#203e56' : inner, border, 6) +
      label(49, 518, stage === 2 ? 'Review transcript  →' : 'Use a shortcut on this transcript', accent, 14, 650)
  const popover = stage === 2
    ? rect(253, 74, 155, 141, '#081421', 'none', 8) +
      rect(248, 70, 155, 139, '#14283a', accent, 8) +
      shortcutLabels.map((name, index) =>
        rect(257, 80 + index * 42, 137, 35, index === 0 ? '#284761' : inner, border, 5) +
        label(269, 102 + index * 42, name, ink, 12, 650)).join('')
    : ''
  return svg(width, height, base + title + toggle + monitor + conversation + rail + review + popover, stages[stage] + ' voice note proposal' +
    (stage === 2 ? ', Shortcuts open' : ''))
}

if (mode !== '--headless') {
  await Promise.all(filenames.map((name, index) => writeFile(file(name), sketch(index))))
  await writeFile(file('globe.svg'), svg(124, 124, globe('#9ad5fb'), 'Voice globe'))
  console.log('Rendered four SVG sketches without a browser.')
}

if (mode !== '--svg') {
  const { chromium } = require(process.env.SCENE_PLAYWRIGHT || 'playwright')
  const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH })
  try {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' })
    await page.goto(file('preview.html?moment=review').href)
    await page.locator('#draft').waitFor()
    await page.locator('.globe img').evaluate(img => img.decode())
    await page.evaluate(() => document.fonts.ready)
    const bounds = await page.locator('.desk').boundingBox()
    assert.ok(bounds.y + bounds.height <= height - 10, 'the complete desk fits within the hero frame')
    const globeMotion = () => page.locator('.globe').evaluate(el => el.getAnimations({ subtree: true }).map(animation => animation.animationName))
    assert.deepEqual(await globeMotion(), [])
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.deepEqual((await globeMotion()).sort(), ['orbit', 'tilt'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const original = await page.locator('#draft').inputValue()
    assert.match(original, /approve the warmer cover stock/)
    const shortcut = page.getByRole('button', { name: /shortcuts/i })
    const panel = page.locator('#shortcuts')
    const transcriptBox = () => page.locator('.conversation').boundingBox()
    const closedTranscript = await transcriptBox()
    await shortcut.click()
    assert.equal(await shortcut.getAttribute('aria-expanded'), 'true')
    assert.deepEqual(await panel.getByRole('button').allTextContents(), shortcutLabels)
    assert.equal(await panel.getByRole('button', { name: 'Summarize' }).evaluate(el => el === document.activeElement), true)
    assert.deepEqual(await transcriptBox(), closedTranscript, 'opening Shortcuts must not reflow the transcript')
    const panelBounds = await panel.boundingBox()
    const monitorBounds = await page.locator('.monitor').boundingBox()
    assert.ok(panelBounds.y < monitorBounds.y + monitorBounds.height && panelBounds.y + panelBounds.height > monitorBounds.y)
    assert.ok(panelBounds.x < monitorBounds.x + monitorBounds.width && panelBounds.x + panelBounds.width > monitorBounds.x)
    await page.keyboard.press('Escape')
    assert.equal(await shortcut.getAttribute('aria-expanded'), 'false')
    assert.equal(await shortcut.evaluate(button => button === document.activeElement), true)
    assert.equal(await page.locator('#draft').inputValue(), original)
    await page.mouse.move(0, 0)
    await page.evaluate(() => document.activeElement.blur())
    const image = await page.screenshot({ animations: 'disabled', caret: 'hide' })

    await page.getByRole('button', { name: 'Record note' }).click()
    await page.getByRole('button', { name: 'Stop recording' }).click()
    assert.equal(await page.locator('#draft').inputValue(), original)
    await page.getByRole('button', { name: 'Save note' }).click()
    assert.equal(await page.locator('#saved p').textContent(), original)
    assert.equal(await page.locator('#saved').evaluate(el => el === document.activeElement), true)
    await page.locator('#draft').fill('')
    await page.getByRole('button', { name: 'Save note' }).click()
    assert.equal(await page.locator('#draft-status').textContent(), 'Enter a note')
    await page.setViewportSize({ width: 320, height: 640 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.goto(file('preview.html').href)
    assert.equal(await page.locator('#draft').inputValue(), '')
    await page.getByRole('button', { name: 'Record note' }).click()
    await page.getByRole('button', { name: 'Stop recording' }).click()
    assert.equal(await page.locator('#draft').inputValue(), original)
    await page.goto(file('preview.html?moment=shortcuts').href)
    assert.equal(await panel.isVisible(), true)
    assert.equal(await page.locator('#draft').inputValue(), original)
    await writeFile(file(lockedCapture), image)
  } finally {
    await browser.close()
  }
  console.log('Verified the locked moment, recording fixture, Escape, draft preservation, save, motion, and narrow layout.')
}

if (mode === 'all') {
  const sharp = require(process.env.FLOW_SHARP || 'sharp')
  const panelGap = 20, margin = 28, heading = 75
  const canvasWidth = margin * 2 + width * 4 + panelGap * 3
  const canvasHeight = heading + height + 28
  const text = stages.map((title, i) => {
    const x = margin + i * (width + panelGap)
    return label(x, 34, '0' + (i + 1), '#a1bfd7', 17, 700) +
      label(x + 34, 34, title, '#f0f5f8', 26, 650) + label(x + 34, 56, captions[i], '#9cb1bf', 16)
  }).join('')
  const base = Buffer.from(svg(canvasWidth, canvasHeight, rect(0, 0, canvasWidth, canvasHeight, '#09121a') + text, 'Voice Note App in four stages'))
  const images = await Promise.all([...filenames.slice(0, 3), lockedCapture].map(async (name, i) => ({
    input: await sharp(await readFile(file(name))).resize(width, height).png().toBuffer(),
    top: heading,
    left: margin + i * (width + panelGap),
  })))
  await sharp(base).composite(images).png({ compressionLevel: 6 }).toFile(fileURLToPath(file('journey.png')))
}
