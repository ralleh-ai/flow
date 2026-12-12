import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { mermaid, readback, revdiff } from '../scripts/component-spec.mjs'
import { parse, lint, paths, checklist, diff, skeleton, stability } from '../scripts/flow-script.mjs'

const example = await readFile(new URL('../assets/examples/save-contact/save-contact.flow', import.meta.url), 'utf8')
const specHeader = `# COMPONENT  Contact form
# PURPOSE    Save a new contact
# CONTEXT    Contacts workspace, writes to the current address book
# STATES     New contact, list shown
# RENDER     START, 1, 2a, END
# OPEN       Should Back reopen the form?
`

test('a flow file with the full component header lints clean', () => {
  assert.deepEqual(lint(parse(specHeader + example)), [])
})

test('the component header preserves the beat and path counts', () => {
  const script = parse(example)
  const withHeader = parse(specHeader + example)
  assert.equal(withHeader.beats.length, script.beats.length)
  assert.equal(paths(withHeader).length, paths(script).length)
})

const drawer = `# COMPONENT  Chat drawer
# PURPOSE    Send a question
# CONTEXT    Current team's workspace
# STATES     Ready, Replied
# RENDER     START, 1, 8, END
# OPEN       Should a failed send keep the draft?
FLOW Ask a question
START Ready
1  user types a message and presses Enter (assumed)
   ? if the message is not empty
   -> The message box: readonly
   ~> POST /messages (one request)
2  system: response 201
   -> The message box: editable (assumed)
   @ focus -> [Message box] · announce "Sent"
2a system: response 422 (added)
   -> The draft: kept
*  user presses Enter again -> second request: ignored (added)
*  user leaves the drawer -> reply: retained
END Replied
`

test('settled lint rejects unresolved drawer behavior until the decisions are cleared', async t => {
  const scratch = await mkdtemp(path.join(tmpdir(), 'flow-settled-'))
  t.after(() => rm(scratch, { recursive: true, force: true }))
  const file = path.join(scratch, 'chat-drawer--ask.flow')
  const cli = fileURLToPath(new URL('../scripts/flow-script.mjs', import.meta.url))
  const run = (...args) => spawnSync(process.execPath, [cli, 'lint', ...args], { encoding: 'utf8' })
  await writeFile(file, drawer)
  assert.equal(run(file).status, 0)
  const unsettled = run(file, '--settled')
  assert.equal(unsettled.status, 1)
  for (const diagnostic of ['Open decision', 'unknown moment "8"', 'Beat 1 has unresolved (assumed)',
    'Beat 2 has unresolved (assumed)', 'Beat 2a has unresolved (added)', 'Any-time event "user presses Enter again" has unresolved (added)']) {
    assert.ok(unsettled.stdout.includes(diagnostic), unsettled.stdout)
  }
  await writeFile(file, drawer.replace(/ \((added|assumed)\)/g, '').replace('# OPEN       Should a failed send keep the draft?', '# OPEN').replace(', 8,', ', 2a,'))
  const settled = run('--settled', file)
  assert.equal(settled.status, 0, settled.stdout)
  assert.match(settled.stdout, /5 beats, 4 paths, 0 errors, 0 warnings/)
  assert.deepEqual(await readdir(scratch), ['chat-drawer--ask.flow'])
})

test('readback includes the guard, the substituted beat and each any-time event in plain words', () => {
  const lines = readback(parse(drawer)).split('\n')
  assert.equal(lines.length, 5)
  assert.match(lines[0], /^1\. You type a message and press Enter/)
  assert.match(lines[0], /only if the message is not empty\.$/)
  assert.match(lines[2], /Beat 2a replaces beat 2/)
  assert.match(lines[3], /^Any time\. You press Enter again/)
  assert.match(lines[4], /^Any time\. You leave the drawer/)
  assert.doesNotMatch(lines.join('\n'), /->|→|~>|⇢|◎|·|\[/)
})

test('revision diff keys changes by beat and treats simultaneous line order as equivalent', () => {
  const reordered = drawer.replace('   -> The message box: readonly\n   ~> POST /messages (one request)',
    '   ~> POST /messages (one request)\n   -> The message box: readonly')
  assert.equal(revdiff(parse(drawer), parse(reordered)), 'No beat changes.')
  const edited = reordered.replace('The draft: kept', 'The draft: cleared')
    .replace('*  user leaves the drawer -> reply: retained\n', '')
    .replace('END Replied', '3  user opens the drawer -> The draft: shown\nEND Replied')
  const report = revdiff(parse(drawer), parse(edited))
  assert.match(report, /^2a changed\n  - change: The draft: kept\n  \+ change: The draft: cleared/m)
  assert.match(report, /^3 added: user opens the drawer/m)
  assert.match(report, /^\* user leaves the drawer removed/m)
  assert.doesNotMatch(report, /^1 changed/m)
  const sequential = drawer.replace('   ~> POST /messages (one request)', '   ~> then POST /messages (one request)')
  const moved = sequential.replace('   -> The message box: readonly\n   ~> then POST /messages (one request)',
    '   ~> then POST /messages (one request)\n   -> The message box: readonly')
  assert.match(revdiff(parse(sequential), parse(moved)), /^1 changed\n  Then steps reordered:/)
})

test('Mermaid diagrams label resting states, route branches and isolate flow IDs', async () => {
  const examples = new URL('../assets/examples/', import.meta.url)
  const flows = await Promise.all((await readdir(examples)).map(async name =>
    parse(await readFile(new URL(`${name}/${name}.flow`, examples), 'utf8'))))
  assert.ok(flows.length > 0)
  const diagram = mermaid([parse(drawer), ...flows])
  assert.match(diagram, /^stateDiagram-v2\n/)
  assert.match(diagram, /Flow1_Beat1 --> Flow1_Beat2a : system: response 422/)
  assert.match(diagram, /note right of Flow1_Start : Any time/)
  for (let index = 1; index <= flows.length + 1; index++) {
    assert.ok(diagram.includes(`[*] --> Flow${index}_Start`))
    assert.ok(diagram.includes(`Flow${index}_End --> [*]`))
  }
})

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
test('stability scores frames of an animated size change as low, and a jump outside one as medium', () => {
  const moved = (t, dy) => ({ t, kind: 'shift', target: 'li "B"', detail: 'after input 0.006', value: 0.006, afterInput: true, sources: [{ target: 'li "B"', dx: 0, dy }] })
  const grow = [
    { t: 0, kind: 'input', target: 'button#add', detail: 'click' },
    { t: 8, kind: 'motion', target: 'li "New"', detail: 'transitionstart grid-template-rows 0 ms' },
    { t: 8, kind: 'motion', target: 'li "New"', detail: 'transitionstart opacity 0 ms' },
    moved(25, 14), moved(41, 11),
    { t: 60, kind: 'motion', target: 'li "New"', detail: 'transitionend opacity 120 ms' },
    { t: 240, kind: 'motion', target: 'li "New"', detail: 'transitionend grid-template-rows 220 ms' }]
  assert.deepEqual(kinds(grow), ['low jump after input', 'low jump after input'])
  assert.deepEqual(kinds([...grow, moved(400, 14)]), ['medium jump after input', 'low jump after input', 'low jump after input'])
  // An opacity fade moves nothing, so it does not excuse a jump.
  assert.deepEqual(kinds([{ t: 8, kind: 'motion', target: 'li "New"', detail: 'transitionstart opacity 0 ms' }, moved(25, 14)]), ['medium jump after input'])
})
