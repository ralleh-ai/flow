import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from '../assets/workbench/state.mjs'

test('a named starting moment is reproducible and independent', () => {
  const a = model.initial('stack', 'arrivals')
  const b = model.initial('stack', 'arrivals')
  assert.deepEqual(a, b)
  a.stack.held.pop()
  assert.equal(b.stack.held.length, 2)
})
test('unsupported scene or moment opens a usable resting state', () => {
  assert.equal(model.initial('invented', 'maybe').scene, 'audio')
  assert.equal(model.initial('upload', 'playing').moment, 'ready')
})
test('changing the listening view retains the selected track', () => {
  const s = model.initial('audio', 'library')
  model.selectTrack(s.audio, 'reed')
  model.audioView(s.audio, 'notes')
  assert.equal(s.audio.track, 'reed')
  assert.equal(s.audio.view, 'notes')
})
test('moving a catalog item keeps playback selection independent of order', () => {
  const {audio} = model.initial('audio','library')
  assert.ok(model.moveTrack(audio,'bell','reed','after'))
  assert.deepEqual(audio.order,['reed','bell'])
  assert.equal(audio.track,'bell')
  assert.equal(model.moveTrack(audio,'unknown','reed','after'),false)
  assert.equal(model.moveTrack(audio,'bell','reed','after'),false)
})
test('an arrival and its release preserve the current review object', () => {
  const {stack} = model.initial('stack', 'reading')
  const current = stack.items[0]
  model.arrive(stack)
  assert.equal(stack.held.length, 1)
  model.releaseArrivals(stack)
  assert.equal(stack.items[0].id, current.id)
  assert.equal(stack.items.length, 4)
})
test('review undo restores identity and the exact draft after interleaved arrivals', () => {
  const {stack} = model.initial('stack', 'arrivals')
  const first = stack.items[0]
  first.note = 'Pencil on verso'
  model.acceptItem(stack)
  model.releaseArrivals(stack)
  model.undoItem(stack)
  assert.deepEqual(stack.items[0], first)
  assert.equal(stack.items[0].note, 'Pencil on verso')
  assert.equal(new Set(stack.items.map(i => i.id)).size, 5)
})
test('empty queue can receive work and undo remains safe', () => {
  const {stack} = model.initial('stack', 'reading')
  while (stack.items.length) model.acceptItem(stack)
  model.acceptItem(stack)
  model.arrive(stack)
  model.releaseArrivals(stack)
  assert.equal(stack.items.length, 1)
  model.undoItem(stack)
  assert.equal(stack.items.length, 2)
})
test('upload transfer completion still needs processing confirmation', () => {
  const {upload} = model.initial('upload', 'ready')
  model.chooseFile(upload, 'proof.png')
  for (let i=0; i<4; i++) model.advanceUpload(upload)
  assert.equal(upload.phase, 'processing')
  assert.equal(upload.lastAdded, '')
  model.advanceUpload(upload)
  assert.deepEqual([upload.phase, upload.lastAdded], ['done', 'proof.png'])
})
test('a failed processing step retries that step with the same file', () => {
  const {upload} = model.initial('upload', 'processing')
  model.failUpload(upload)
  model.retryUpload(upload)
  assert.equal(upload.phase, 'processing')
  assert.equal(upload.percent, 100)
  model.advanceUpload(upload)
  assert.equal(upload.lastAdded, 'reed-study.png')
})
test('cancel clears a pending upload and a duplicate choice is ignored', () => {
  const {upload} = model.initial('upload', 'ready')
  model.chooseFile(upload, 'one.png')
  model.chooseFile(upload, 'two.png')
  assert.equal(upload.file, 'one.png')
  model.cancelUpload(upload)
  model.advanceUpload(upload)
  assert.equal(upload.phase, 'ready')
  assert.equal(upload.lastAdded, '')
})
test('completed evidence survives selection of the next file', () => {
  const {upload} = model.initial('upload', 'processing')
  model.advanceUpload(upload)
  model.chooseFile(upload, 'two.png')
  assert.equal(upload.lastAdded, 'reed-study.png')
  assert.equal(upload.phase, 'transfer')
})
test('the more specific print rule takes precedence and makes zero lookups', () => {
  const {flow} = model.initial('flow', 'exception')
  assert.equal(flow.run.path, 'exception')
  assert.equal(flow.run.calls, 0)
  assert.equal(flow.run.phase, 'confirmed')
})
test('starting the generic branch holds one lookup until released', () => {
  const {flow} = model.initial('flow', 'pending')
  assert.equal(flow.run.calls, 1)
  assert.equal(flow.run.phase, 'pending')
  model.resolveRun(flow, flow.run.id, 'success')
  assert.equal(flow.run.result, 'Use the coated press profile.')
})
test('a superseded result cannot speak for the new sample', () => {
  const {flow} = model.initial('flow', 'pending')
  const stale = flow.run.id
  model.rehearse(flow, 'jacket')
  const latest = structuredClone(flow.run)
  model.resolveRun(flow, stale, 'success')
  assert.deepEqual(flow.run, latest)
  assert.equal(flow.ignored, 1)
})
test('failure and unknown results remain distinguishable', () => {
  for (const result of ['failed', 'unknown']) {
    const {flow} = model.initial('flow', 'pending')
    model.resolveRun(flow, flow.run.id, result)
    assert.equal(flow.run.phase, result)
    assert.equal(flow.run.calls, 1)
  }
})
test('replay binds the revised rule and preserves the previous confirmed result', () => {
  const {flow} = model.initial('flow', 'exception')
  const original = flow.run.result
  assert.equal(model.saveRule(flow, 'spot', 'Send a spot proof.'), true)
  assert.equal(flow.run.revision, 1)
  model.rehearse(flow, 'jacket')
  assert.equal(flow.previous.result, original)
  assert.equal(flow.run.result, 'Send a spot proof.')
  assert.equal(flow.run.revision, 2)
})
test('invalid edits preserve the last saved rule and revision', () => {
  const {flow} = model.initial('flow', 'exception')
  assert.equal(model.saveRule(flow, 'spot', '  '), false)
  assert.equal(model.saveRule(flow, 'missing-ink', 'Draft'), false)
  assert.equal(flow.revision, 1)
})

test('ambiguous ink makes no lookup and a superseded reply cannot answer it', () => {
  const {flow} = model.initial('flow', 'clarify')
  assert.deepEqual([flow.run.path, flow.run.calls], ['clarify', 0])
  model.rehearse(flow, 'cover')
  const stale = flow.run.id
  model.rehearse(flow, 'unspecified')
  const clarification = structuredClone(flow.run)
  model.resolveRun(flow, stale, 'success')
  assert.deepEqual(flow.run, clarification)
  model.rehearse(flow, 'jacket')
  assert.deepEqual([flow.run.path, flow.run.calls, flow.run.revision], ['exception', 0, clarification.revision])
})
