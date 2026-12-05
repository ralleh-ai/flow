// State owners shared by the browser scenes and the deterministic rehearsals.
export const moments = {
  audio: { library: 'Track library', notes: 'Cue notes' },
  stack: { reading: 'Reading an item', arrivals: 'Two arrivals held', empty: 'Queue empty' },
  upload: { ready: 'Choose a file', processing: 'Processing held', failed: 'Processing failed' },
  flow: { exception: 'Specific rule matched', pending: 'Profile lookup held', timeout: 'Lookup uncertain', clarify: 'Ink needs clarification' }
}

export const tracks = {
  bell: { title: 'Glass bell', length: 12, frequency: 523.25, note: 'Listen for the short decay after each strike.' },
  reed: { title: 'Reed study', length: 16, frequency: 293.66, note: 'Compare the sustained note with its quieter overtone.' }
}

export const jobs = {
  jacket: { name: 'Jacket · spot ink', ink: 'spot' },
  cover: { name: 'Cover · process ink', ink: 'process' },
  insert: { name: 'Insert · mono ink', ink: 'mono' },
  unspecified: { name: 'Cover · ink unspecified', ink: null }
}

const titles = ['Oak leaf rubbing', 'Riverbank study', 'Window elevation', 'Linen sample', 'Field notebook', 'Ink swatch']
function record(number) {
  return { id: 'F-' + (104 + number), title: titles[number % titles.length], note: '' }
}

export function initial(scene, moment) {
  if (!Object.hasOwn(moments, scene)) scene = 'audio'
  if (!Object.hasOwn(moments[scene], moment)) moment = Object.keys(moments[scene])[0]
  const state = {
    scene, moment,
    audio: { track: 'bell', view: 'library', order:Object.keys(tracks) },
    stack: { items: [record(0), record(1), record(2)], held: [], history: [], next: 3 },
    upload: { phase: 'ready', file: '', percent: 0, lastAdded: '', failedAt: null },
    flow: {
      rule: { ink: 'spot', reply: 'Make a spot-color proof.' }, revision: 1,
      selectedJob: 'jacket', nextId: 0, run: null, previous: null,
      superseded: null, ignored: 0
    }
  }
  if (scene === 'audio' && moment === 'notes') audioView(state.audio, 'notes')
  if (scene === 'stack' && moment === 'arrivals') { arrive(state.stack); arrive(state.stack) }
  if (scene === 'stack' && moment === 'empty') state.stack.items = []
  if (scene === 'upload' && moment !== 'ready') {
    chooseFile(state.upload, 'reed-study.png')
    while (state.upload.phase === 'transfer') advanceUpload(state.upload)
    if (moment === 'failed') failUpload(state.upload)
  }
  if (scene === 'flow') {
    const job = { exception: 'jacket', clarify: 'unspecified' }
    rehearse(state.flow, job[moment] ?? 'cover')
    if (moment === 'timeout') resolveRun(state.flow, state.flow.run.id, 'unknown')
  }
  return state
}

export function selectTrack(audio, id) {
  if (Object.hasOwn(tracks, id)) audio.track = id
}

export function audioView(audio, view) {
  if (view === 'library' || view === 'notes') audio.view = view
}

export function moveTrack(audio, item, target, edge) {
  if (item === target || !audio.order.includes(item) || !audio.order.includes(target)) return false
  if (!['before','after'].includes(edge)) return false
  const order = audio.order.filter(id => id !== item)
  order.splice(order.indexOf(target) + (edge === 'after' ? 1 : 0), 0, item)
  if (order.every((id,i) => id === audio.order[i])) return false
  audio.order = order
  return true
}

export function arrive(stack) {
  stack.held.push(record(stack.next++))
}

export function releaseArrivals(stack) {
  const insertion = stack.items.length ? 1 : 0
  stack.items.splice(insertion, 0, ...stack.held.splice(0))
}

export function acceptItem(stack) {
  const item = stack.items.shift()
  if (item) stack.history.push(item)
}

export function undoItem(stack) {
  const item = stack.history.pop()
  if (item) stack.items.unshift(item)
}

export function chooseFile(upload, name) {
  if (!name || !['ready', 'done'].includes(upload.phase)) return
  Object.assign(upload, { phase: 'transfer', file: name, percent: 0, failedAt: null })
}

export function advanceUpload(upload) {
  if (upload.phase === 'processing') {
    upload.phase = 'done'
    upload.lastAdded = upload.file
  } else if (upload.phase === 'transfer') {
    upload.percent = Math.min(100, upload.percent + 25)
    if (upload.percent === 100) upload.phase = 'processing'
  }
}

export function cancelUpload(upload) {
  if (['transfer', 'processing', 'failed'].includes(upload.phase)) {
    Object.assign(upload, { phase: 'ready', percent: 0, file: '', failedAt: null })
  }
}

export function failUpload(upload) {
  if (['transfer', 'processing'].includes(upload.phase)) {
    upload.failedAt = upload.phase
    upload.phase = 'failed'
  }
}

export function retryUpload(upload) {
  if (upload.phase === 'failed') {
    upload.phase = upload.failedAt
    upload.failedAt = null
  }
}

export function saveRule(flow, ink, reply) {
  if (!['mono', 'spot', 'process'].includes(ink) || !reply.trim() || reply.trim().length > 100) return false
  if (flow.rule.ink !== ink || flow.rule.reply !== reply.trim()) {
    flow.rule = { ink, reply: reply.trim() }
    flow.revision++
  }
  return true
}

export function rehearse(flow, jobId) {
  if (!Object.hasOwn(jobs, jobId)) return
  if (flow.run?.phase === 'pending') flow.superseded = flow.run.id
  flow.previous = flow.run
  flow.selectedJob = jobId
  const ink = jobs[jobId].ink
  const run = { id: ++flow.nextId, revision: flow.revision, job: jobId }
  if (ink === null) {
    flow.run = { ...run, path: 'clarify', calls: 0, phase: 'clarify',
      reason: 'The sample did not specify an ink.',
      result: 'Which ink? Choose Cover · process ink or Jacket · spot ink, then replay.' }
  } else if (ink === flow.rule.ink) {
    flow.run = { ...run, path: 'exception', calls: 0, phase: 'confirmed',
      reason: 'Ink matched the specific rule.', result: flow.rule.reply }
  } else {
    flow.run = { ...run, path: 'lookup', calls: 1, phase: 'pending',
      reason: 'Ink did not match the specific rule.', result: 'Waiting for mock profile lookup.' }
  }
}

export function resolveRun(flow, id, outcome) {
  if (id !== flow.run?.id) {
    flow.ignored++
    return
  }
  if (flow.run.phase !== 'pending') return
  if (outcome === 'success') {
    flow.run.phase = 'confirmed'
    flow.run.result = 'Use the coated press profile.'
  } else if (outcome === 'failed') {
    flow.run.phase = 'failed'
    flow.run.result = 'Lookup failed. Replay to retry.'
  } else if (outcome === 'unknown') {
    flow.run.phase = 'unknown'
    flow.run.result = 'Profile unavailable. Outcome unknown.'
  }
}
