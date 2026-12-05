import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { parse, lint, paths, checklist, diff, skeleton, stability } from '../scripts/flow-script.mjs'

const example = await readFile(new URL('../assets/examples/save-contact/save-contact.flow', import.meta.url), 'utf8')

test('the worked example parses into beats and paths and lints clean', () => {
  const script = parse(example)
  assert.equal(script.name, 'Save a new contact')
  assert.deepEqual(script.beats.map(b => b.id), ['1', '1a', '2', '2a', '*'])
  assert.deepEqual(paths(script).map(p => p.name), ['1→2', '1a', '1→2a', '* user clicks [Save contact] again during beat 1'])
  assert.deepEqual(lint(script), [])
})

test('unicode and ASCII symbols parse the same way', () => {
  const unicode = parse('FLOW x\nSTART a\n1  user clicks [Go]\n   → [Go]: aria-busy=true\n   ⇢ GET /x\n   ◎ focus → [Go]\nEND b')
  const ascii = parse('FLOW x\nSTART a\n1  user clicks [Go]\n   -> [Go]: aria-busy=true\n   ~> GET /x\n   @ focus -> [Go]\nEND b')
  assert.deepEqual(unicode.beats[0].lines.map(l => l.kind), ascii.beats[0].lines.map(l => l.kind))
})

test('lint reports structure errors and vague narrative words', () => {
  const problems = lint(parse('FLOW Save\n1  user clicks [Save]\n   -> button becomes inactive\n2a system: error\n   -> form: unlocked'))
  const text = problems.map(p => p.text).join('\n')
  assert.match(text, /Missing START/)
  assert.match(text, /Missing END/)
  assert.match(text, /Vague "inactive"/)
  assert.match(text, /Branch 2a has no beat 2/)
  assert.match(text, /No focus or announcement line/)
})

test('checklist and skeleton cover every observable line and path', () => {
  const script = parse(example)
  const lines = script.beats.flatMap(b => b.lines.filter(l => l.kind !== 'guard'))
  assert.equal(checklist(script).split('\n').length - 2, lines.length)
  assert.equal((skeleton(script).match(/^  test\(/gm) || []).length, paths(script).length)
})

test('diff orders "then" lines and flags missing evidence', () => {
  const script = parse('FLOW f\nSTART s\n1  user clicks [Go]\n   -> [Go]: aria-busy=true\n   -> then [Go]: aria-busy removed\n   @ focus -> [Done]\nEND e')
  const entries = [
    { t: 10, kind: 'input', target: 'button#go "Go"', detail: 'click (mouse)' },
    { t: 5, kind: 'state', target: 'button#go "Go"', detail: 'aria-busy removed' },
    { t: 12, kind: 'state', target: 'button#go "Go"', detail: 'aria-busy=true' }
  ]
  const verdicts = diff(script, entries).rows.map(r => r.verdict)
  assert.deepEqual(verdicts, ['Observed', 'Observed', 'Not found', 'Not found'])
})

const kinds = entries => stability(entries).map(i => i.severity + ' ' + i.kind)
test('stability finds rebuilt lists, remounts, flashes and false empty states', () => {
  const rebuilt = [
    { t: 100, kind: 'tree', target: 'li "A"', detail: '− in ul#rows' }, { t: 101, kind: 'tree', target: 'li "B"', detail: '− in ul#rows' },
    { t: 180, kind: 'tree', target: 'li "A"', detail: '+ in ul#rows' }, { t: 180, kind: 'tree', target: 'li "B"', detail: '+ in ul#rows' }]
  assert.deepEqual(kinds(rebuilt), ['high container rebuilt'])
  assert.deepEqual(kinds([{ t: 10, kind: 'tree', target: 'li "A"', detail: '− in ul#rows' }, { t: 40, kind: 'tree', target: 'li "A"', detail: '+ in ul#rows' }]), ['high flicker'])
  assert.deepEqual(kinds([{ t: 10, kind: 'state', target: 'span#spin', detail: 'hidden removed' }, { t: 90, kind: 'state', target: 'span#spin', detail: 'hidden=' }]), ['medium flash'])
  assert.deepEqual(kinds([{ t: 0, kind: 'state', target: 'div#empty "No tasks yet"', detail: 'hidden removed' },
    { t: 200, kind: 'tree', target: 'li "Draft"', detail: '+ in ul#rows' }]), ['high false empty state'])
  assert.deepEqual(kinds([{ t: 0, kind: 'tree', target: 'li "No results"', detail: '− in ul#rows' }, { t: 120, kind: 'tree', target: 'li "Draft"', detail: '+ in ul#rows' }]), ['high false empty state'])
  assert.deepEqual(kinds([{ t: 5, kind: 'focus', target: 'body', detail: '' }]), ['high focus lost'])
  assert.deepEqual(kinds([{ t: 5, kind: 'shift', target: 'li "B"', detail: 'unexpected 0.050', value: 0.05, afterInput: false, sources: [{ target: 'li "B"', dx: 0, dy: -48 }] }]), ['high unexpected jump'])
})
test('stability treats changes the person caused as intended', () => {
  const typed = [
    { t: 0, kind: 'state', target: 'div#empty "No tasks yet"', detail: 'hidden removed' },
    { t: 50, kind: 'input', target: 'button#add', detail: 'click' },
    { t: 51, kind: 'tree', target: 'li "First"', detail: '+ in ul#rows' }, { t: 51, kind: 'state', target: 'div#empty "No tasks yet"', detail: 'hidden=' },
    { t: 60, kind: 'input', target: 'input#filter', detail: 'edit' },
    { t: 61, kind: 'state', target: 'div#no-match', detail: 'hidden removed' },
    { t: 70, kind: 'input', target: 'button#clear', detail: 'click' },
    { t: 71, kind: 'state', target: 'div#no-match', detail: 'hidden=' }]
  assert.deepEqual(kinds(typed), [])
})
