import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { parseArgs, parseState, pngSize, stripHtml } from '../scripts/preview.mjs'

test('a state is a label and steps separated by " | "', () => {
  const state = parseState('Saved | query ?step=2 | fill #name = Ada Lovelace | click button.save | wait 400 | css .bar { order: 2 }')
  assert.equal(state.label, 'Saved')
  assert.deepEqual(state.steps.map(s => s.kind), ['query', 'fill', 'click', 'wait', 'css'])
  assert.deepEqual(state.steps[1], { kind: 'fill', selector: '#name', text: 'Ada Lovelace' })
  assert.deepEqual(parseState('Saved | ready #confirmation').steps, [{ kind: 'ready', value: '#confirmation' }])
  assert.throws(() => parseState('x | tap #go'), /Unknown step "tap #go"/)
  assert.throws(() => parseState('x | wait soon'), /wait takes milliseconds/)
  assert.throws(() => parseState('x | fill #name'), /fill takes/)
})

test('options default to one state and reject what they cannot use', () => {
  const options = parseArgs(['page.html', '--css', 'header { order: 2 }', '--width', '375', '--scheme', 'dark'])
  assert.equal(options.states.length, 1); assert.equal(options.width, 375); assert.equal(options.scheme, 'dark'); assert.match(options.css, /order: 2/)
  assert.throws(() => parseArgs([]), /Give a page/)
  assert.throws(() => parseArgs(['a.html', 'b.html']), /Only one page/)
  assert.throws(() => parseArgs(['a.html', '--scheme', 'sepia']), /light or dark/)
  assert.throws(() => parseArgs(['a.html', '--width', '0']), /positive number/)
  assert.throws(() => parseArgs(['a.html', '--frobnicate']), /Unknown option/)
  assert.throws(() => parseArgs(['a.html', '--out']), /Missing value/)
  assert.equal(options.networkIdle, false)
  assert.equal(parseArgs(['a.html', '--network-idle']).networkIdle, true)
})

test('the Sharp engine accepts a local SVG and rejects page capture options', () => {
  assert.equal(parseArgs(['sketch.SVG', '--engine', 'sharp', '--out', 'out.png']).engine, 'sharp')
  assert.throws(() => parseArgs(['page.html', '--engine', 'sharp']), /local .svg/)
  assert.throws(() => parseArgs(['https://example.com/sketch.svg', '--engine', 'sharp']), /local .svg/)
  assert.throws(() => parseArgs(['sketch.svg', '--engine', 'sharp', '--width', '1280']), /page capture option/)
})

test('the strip numbers and labels each state, escapes labels, and uses up to three columns before squaring up', () => {
  const cell = label => ({ label, src: '/s.png', width: 100, height: 50 })
  const three = stripHtml([cell('A'), cell('B'), cell('<C>')])
  assert.match(three, /repeat\(3, max-content\)/); assert.match(three, /&lt;C&gt;/); assert.ok(!three.includes('<C>'))
  assert.match(stripHtml([1, 2, 3, 4].map(n => cell('S' + n))), /repeat\(2, max-content\)/)
  assert.match(stripHtml([1, 2, 3, 4, 5].map(n => cell('S' + n))), /repeat\(3, max-content\)/)
})

test('PNG sizes are read from the header', async () => {
  const dir = new URL('../assets/examples/skinned-console/skins/steel/', import.meta.url)
  assert.ok((await readdir(dir)).length > 0)
  const png = Buffer.alloc(24); png.write('\x89PNG\r\n\x1a\n', 0, 'latin1'); png.writeUInt32BE(640, 16); png.writeUInt32BE(480, 20)
  assert.deepEqual(pngSize(png), { width: 640, height: 480 })
  const svg = await readFile(new URL('panel-frame.svg', dir))
  assert.throws(() => pngSize(svg), /Not a PNG/)
})
