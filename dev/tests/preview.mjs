// Runs scripts/preview.mjs the way the skill does: one image, a what-if, a strip of states, and the Chrome fallback.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pngSize } from '../../.claude/skills/flow/scripts/preview.mjs'
const script = fileURLToPath(new URL('../../.claude/skills/flow/scripts/preview.mjs', import.meta.url))
const page = fileURLToPath(new URL('../../.claude/skills/flow/assets/examples/skinned-console/page.html', import.meta.url))
const out = await mkdtemp(path.join(tmpdir(), 'flow-preview-test-'))
const env = { ...process.env, FLOW_PLAYWRIGHT: process.env.SCENE_PLAYWRIGHT || 'playwright', FLOW_BROWSER: process.env.SCENE_BROWSER_PATH || '' }
function preview(args, target = page) {
  const run = spawnSync(process.execPath, [script, target, ...args], { encoding: 'utf8', env, timeout: 120000 })
  return { ok: run.status === 0, text: run.stdout + run.stderr }
}
async function image(name) { return pngSize(await readFile(path.join(out, name))) }
async function check(name, work) { await work(); console.log('PASS ' + name) }
try {
  await check('one state: the viewport at the requested size, scale and scheme', async () => {
    const r = preview(['--out', path.join(out, 'one.png'), '--width', '375', '--height', '700', '--scheme', 'dark'])
    assert.ok(r.ok, r.text); assert.match(r.text, /375×700, 1 state, playwright/)
    assert.deepEqual(await image('one.png'), { width: 375, height: 700 })
    const sharp = preview(['--out', path.join(out, 'sharp.png'), '--width', '375', '--height', '700', '--scale', '2'])
    assert.ok(sharp.ok, sharp.text); assert.deepEqual(await image('sharp.png'), { width: 750, height: 1400 })
  })
  await check('a what-if changes the picture, and a crop frames one element', async () => {
    const plain = preview(['--out', path.join(out, 'plain.png'), '--crop', '[data-skin=steel] .console'])
    const moved = preview(['--out', path.join(out, 'moved.png'), '--crop', '[data-skin=steel] .console', '--css', '.controls { order: -1 }'])
    assert.ok(plain.ok && moved.ok, plain.text + moved.text)
    const a = await readFile(path.join(out, 'plain.png')), b = await readFile(path.join(out, 'moved.png'))
    assert.deepEqual(pngSize(a), pngSize(b), 'same frame'); assert.ok(!a.equals(b), 'different picture')
    assert.ok(pngSize(a).width < 700, 'cropped to the console')
  })
  await check('several states become one labeled strip', async () => {
    const r = preview(['--out', path.join(out, 'strip.png'), '--crop', '[data-skin=steel] .screen',
      '--state', 'Ready', '--state', 'Running | click [data-skin=steel] .run | wait 300', '--state', 'Failed | query ?fail&speed=8 | click [data-skin=steel] .run | wait 500'])
    assert.ok(r.ok, r.text); assert.match(r.text, /3 states/)
    const strip = await image('strip.png'), single = await image('plain.png')
    assert.ok(strip.width > 2 * single.width * 0.5, 'three cells side by side')
  })
  await check('a ready selector captures the arriving state and matches the network-idle fallback', async () => {
    const fixture = path.join(out, 'ready.html')
    await writeFile(fixture, '<style>body { background: #333 }</style><main id="result" hidden>Saved</main>' +
      '<script>setTimeout(() => { document.querySelector("#result").hidden = false }, 180)</script>')
    const fast = path.join(out, 'ready.png'), baseline = path.join(out, 'idle.png')
    const state = ['--state', 'Saved | ready #result', '--crop', '#result']
    const a = preview([...state, '--out', fast], fixture)
    const b = preview([...state, '--network-idle', '--out', baseline], fixture)
    assert.ok(a.ok && b.ok, a.text + b.text)
    assert.deepEqual(await readFile(fast), await readFile(baseline))
  })
  if (env.FLOW_SHARP) await check('Sharp converts a local SVG into a PNG at its own dimensions', async () => {
    const sketch = path.join(out, 'sketch.svg')
    await writeFile(sketch, '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="green"/></svg>')
    const r = preview(['--engine', 'sharp', '--out', path.join(out, 'sketch.png')], sketch)
    assert.ok(r.ok, r.text)
    assert.match(r.text, /1 state, sharp/)
    assert.deepEqual(await image('sketch.png'), { width: 200, height: 100 })
  })
  await check('a bad step or selector fails with a message, and writes nothing', async () => {
    const r = preview(['--out', path.join(out, 'bad.png'), '--crop', '.does-not-exist'])
    assert.ok(!r.ok); assert.match(r.text, /Nothing visible matches --crop/)
    await assert.rejects(readFile(path.join(out, 'bad.png')))
  })
  if (env.FLOW_BROWSER || process.platform === 'win32' || process.platform === 'darwin') await check('without Playwright, Chrome renders query and css states, and refuses clicks', async () => {
    const r = preview(['--engine', 'chrome', '--out', path.join(out, 'chrome.png'), '--width', '900', '--height', '700', '--state', 'Default', '--state', 'Moved | css .controls { order: -1 }'])
    assert.ok(r.ok, 'chrome: ' + r.text); assert.match(r.text, /2 states, chrome/)
    assert.ok((await image('chrome.png')).width > 1800)
    const refused = preview(['--engine', 'chrome', '--out', path.join(out, 'no.png'), '--state', 'Run | click .run'])
    assert.ok(!refused.ok); assert.match(refused.text, /"click" needs Playwright/)
  })
  console.log('preview: one image, a what-if, a strip and the Chrome fallback all render')
} finally { await rm(out, { recursive: true, force: true }) }
