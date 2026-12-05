import * as scenes from './state.mjs'

const $ = id => document.getElementById(id)
const media = $('media')
const copy = {
  audio: ['Listening room', 'Play a study, then open its cue notes.',
    'Press Play. Drag a track handle or tap it to move the track. Open Cue notes, then pause from the same control.',
    'One audio session owns playback. The transport stays in place as the content changes.'],
  stack: ['Field notes', 'Review one archive item while new material arrives.',
    'Type a review note. Receive an arrival, accept the item, then undo your decision.',
    'Arrivals wait behind a count. Undo restores the same record and note.'],
  upload: ['Artwork intake', 'Follow a file from selection through confirmation.',
    'Choose a sample. Advance the transfer to processing, fail the step, then retry it.',
    'Transferred bytes and confirmed processing have different states. The last added filename stays visible.'],
  flow: ['Print desk', 'Edit a routing decision and rehearse the same sample.',
    'Replay the process-ink cover to hold a lookup. Replay the unspecified sample. Deliver the older result, then choose a specific ink.',
    'The specific rule wins. A late lookup belongs to its original run.']
}
const params = () => new URLSearchParams(location.hash.startsWith('#scene=') ? location.hash.slice(1) : location.search)
const fromAddress = () => scenes.initial(params().get('scene'), params().get('moment'))
let state = fromAddress()
let editor = null
let audioUrl = ''
let audioKey = ''
let generation = 0
let playback = 'Ready'
let scrubbing = false
let pendingSeek = 0
let dark = matchMedia('(prefers-color-scheme: dark)').matches
let entryId = history.state?.sceneEntry || crypto.randomUUID()
let lastWorkControl = ''
let selectedGrip = null
let gesture = null

// Browser entries own working copies for this tab. A new link still starts at its named fixture.
function snapshot(controlId) {
  const control = controlId && $(controlId)
  const range = typeof control?.selectionStart === 'number' ? [control.selectionStart, control.selectionEnd] : null
  return {version:1, state, editor, dark, selectedGrip, audioTime:media.currentTime,
    focus:controlId, range, scrollY:window.scrollY}
}
const entries = new Map()
function rememberEntry() {
  entries.set(entryId, snapshot(lastWorkControl))
}
function restoreWorking(saved) {
  state = saved.state
  editor = saved.editor
  selectedGrip = saved.selectedGrip || null
  if (saved.audioTime > 0 && state.scene === 'audio') {
    loadTrack()
    media.currentTime = saved.audioTime
    playback = 'Paused after return'
  }
}
function restoreFocus(saved, fallback) {
  const control = saved?.focus && $(saved.focus)
  if (control?.getClientRects().length && !control.disabled) {
    control.focus({preventScroll:true})
    if (saved.range && typeof control.setSelectionRange === 'function') control.setSelectionRange(...saved.range)
  } else if (fallback) focusAfter(fallback)
  if (saved) scrollTo(0, saved.scrollY)
}
document.querySelector('.stage').addEventListener('focusin', event => {
  if (event.target.id) lastWorkControl = event.target.id
})
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault()
  $('main').focus()
})

// One screen-reader region carries every message; sighted people read the same words beside the action.
function status(message) {
  $('feedback').textContent = message
  for (const note of document.querySelectorAll('[data-note]')) {
    const text = note.dataset.note === state.scene ? message : ''
    if (note.textContent !== text) note.textContent = text
  }
}
function put(id, value) {
  const element = $(id)
  if (element.textContent !== String(value)) element.textContent = value
}
function show(id, visible) { $(id).hidden = !visible }
function listen(id, event, callback) { $(id).addEventListener(event, callback) }
function button(id, action) { listen(id, 'click', action) }
function focusAfter(id) { $(id).focus({preventScroll:true}) }
function fillSelect(select, entries) {
  select.replaceChildren(...Object.entries(entries).map(([value, label]) => new Option(label, value)))
}
function theme() {
  const root = document.documentElement
  const next = dark ? 'dark' : 'light'
  if (root.dataset.theme !== next) {
    // Colors switch in one frame: easing between themes would pass through unreadable mid-tones.
    root.classList.add('theme-switch')
    root.dataset.theme = next
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switch')))
  }
  $('theme').setAttribute('aria-pressed', String(dark))
  setTip($('theme'), dark ? 'Light theme' : 'Dark theme')
}
function steps(list, sentences) {
  const parts = sentences.split(/(?<=\.)\s+/)
  if (list.children.length === parts.length && [...list.children].every((li, i) => li.textContent === parts[i])) return
  list.replaceChildren(...parts.map(text => Object.assign(document.createElement('li'), {textContent:text})))
}
function setAddress(scene, moment, push) {
  const query = new URLSearchParams({scene, moment}).toString()
  const part = location.protocol === 'file:' ? '#' : '?'
  history[push ? 'pushState' : 'replaceState']({sceneEntry:entryId}, '', part + query)
}
function navigate(scene, moment, push = true) {
  if (push) { rememberEntry(); entryId = crypto.randomUUID() }
  else entries.delete(entryId)
  disposeMedia()
  clearGesture()
  selectedGrip = null
  editor = null
  lastWorkControl = ''
  state = scenes.initial(scene, moment)
  setAddress(state.scene, state.moment, push)
  status('')
  draw()
}
function draw() {
  const {scene, moment} = state
  for (const key of Object.keys(copy)) {
    show('scene-' + key, key === scene)
    if (key !== 'audio') show('fixture-' + key, key === scene)
  }
  for (const link of document.querySelectorAll('[data-scene]')) {
    if (link.dataset.scene === scene) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  const [title, intro, tip, observe] = copy[scene]
  put('scene-title', title); put('scene-intro', intro); steps($('rehearse-tip'), tip); put('observe', observe)
  document.title = title + ' · Scene workbench'
  if ($('moment').dataset.scene !== scene) { fillSelect($('moment'), scenes.moments[scene]); $('moment').dataset.scene = scene }
  $('moment').value = moment
  hideTip()
  if (scene === 'audio') drawAudio()
  if (scene === 'stack') drawStack()
  if (scene === 'upload') drawUpload()
  if (scene === 'flow') drawFlow()
  theme()
}

for (const link of document.querySelectorAll('[data-scene]')) link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (link.dataset.scene !== state.scene) {
    navigate(link.dataset.scene, null)
    focusAfter('scene-title')
  }
})
listen('moment', 'change', () => navigate(state.scene, $('moment').value))
button('reset', () => {
  navigate(state.scene, state.moment, false)
  status('Starting state restored.')
})
button('theme', () => { dark = !dark; theme() })
window.addEventListener('popstate', event => {
  if (event.state?.sceneEntry === entryId) return
  const named = fromAddress()
  if (!event.state?.sceneEntry && named.scene === state.scene && named.moment === state.moment) return
  rememberEntry()
  entryId = event.state?.sceneEntry || crypto.randomUUID()
  const saved = entries.get(entryId)
  disposeMedia()
  clearGesture()
  selectedGrip = null
  editor = null
  lastWorkControl = ''
  state = named
  if (saved) restoreWorking(saved)
  status('')
  draw()
  restoreFocus(saved,'scene-title')
})

// Tiny audible fixtures generated in memory; nothing is fetched or recorded.
function makeWave(track) {
  const rate = 8000
  const length = rate * track.length
  const buffer = new ArrayBuffer(44 + length)
  const data = new DataView(buffer)
  const letters = (offset, str) => {
    for (let i = 0; i < str.length; i++) data.setUint8(offset + i, str.charCodeAt(i))
  }
  letters(0,'RIFF'); data.setUint32(4,36 + length,true); letters(8,'WAVE'); letters(12,'fmt ')
  data.setUint32(16,16,true); data.setUint16(20,1,true); data.setUint16(22,1,true)
  data.setUint32(24,rate,true); data.setUint32(28,rate,true); data.setUint16(32,1,true); data.setUint16(34,8,true)
  letters(36,'data'); data.setUint32(40,length,true)
  const samples = new Uint8Array(buffer,44)
  for (let i = 0; i < length; i++) {
    const t = i / rate
    const beat = t % 1
    const envelope = Math.min(1, beat * 60) * Math.exp(-(track.length === 12 ? 7 : 3) * beat)
    samples[i] = 128 + Math.round(18 * envelope * Math.sin(2 * Math.PI * track.frequency * t))
  }
  return URL.createObjectURL(new Blob([buffer], {type:'audio/wav'}))
}
function disposeMedia() {
  generation++
  media.pause()
  if (audioUrl) {
    media.removeAttribute('src')
    media.load()
    URL.revokeObjectURL(audioUrl)
  }
  audioUrl = ''
  audioKey = ''
  playback = 'Ready'
  pendingSeek = 0
}
function loadTrack() {
  if (audioKey === state.audio.track) return
  disposeMedia()
  audioKey = state.audio.track
  audioUrl = makeWave(scenes.tracks[audioKey])
  media.src = audioUrl
}
async function play() {
  loadTrack()
  const current = generation
  try {
    await media.play()
  } catch {
    if (current === generation) {
      playback = 'Playback unavailable. Try Play again.'
      drawAudio()
    }
  }
}
function formatTime(seconds) {
  const time = Math.floor(Number.isFinite(seconds) ? seconds : 0)
  return Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0')
}
function drawClock() {
  const track = scenes.tracks[state.audio.track]
  const elapsed = audioKey === state.audio.track ? media.currentTime : 0
  put('track-time', formatTime(elapsed) + ' / ' + formatTime(track.length))
  const seek = $('track-seek')
  seek.max = track.length
  const at = scrubbing ? Number(seek.value) : (elapsed || pendingSeek)
  if (!scrubbing) seek.value = at
  seek.setAttribute('aria-valuetext', formatTime(at) + ' of ' + formatTime(track.length))
  seek.style.setProperty('--fill', (at / track.length * 100).toFixed(2) + '%')
  if (scrubbing || pendingSeek) put('track-time', formatTime(at) + ' / ' + formatTime(track.length))
}
function drawAudio() {
  const track = scenes.tracks[state.audio.track]
  put('track-name', track.title); put('cue-title', track.title); put('cue-text', track.note)
  for (const view of ['library','notes']) $(view + '-view').setAttribute('aria-pressed', String(state.audio.view === view))
  for (const choice of document.querySelectorAll('[data-track]')) choice.setAttribute('aria-pressed', String(choice.dataset.track === state.audio.track))
  show('track-list', state.audio.view === 'library')
  drawOrder()
  show('cue', state.audio.view === 'notes')
  const playing = !media.paused && !media.ended
  $('play').setAttribute('aria-label', playing ? 'Pause track' : 'Play track')
  setTip($('play'), playing ? 'Pause' : 'Play')
  $('play-glyph').setAttribute('href', playing ? '#i-pause' : '#i-play')
  put('playback-text', playback)
  $('playback-status').dataset.playing = String(playing)
  drawClock()
}
button('play', () => {
  if (media.paused) { if (media.ended) media.currentTime = 0; void play() }
  else { media.pause(); playback = 'Paused'; drawAudio() }
})
// One toggle plus a seekable position: "stop" is only pause-and-rewind, which the position does better.
function seekTo(seconds) {
  if (audioKey === state.audio.track && media.readyState > 0) { media.currentTime = seconds; pendingSeek = 0 }
  else pendingSeek = seconds
  drawClock()
}
listen('track-seek', 'pointerdown', () => { scrubbing = true })
listen('track-seek', 'input', () => { if (!scrubbing) seekTo(Number($('track-seek').value)); else drawClock() })
listen('track-seek', 'change', () => { scrubbing = false; seekTo(Number($('track-seek').value)) })
for (const type of ['pointerup', 'pointercancel']) listen('track-seek', type, () => { if (scrubbing) { scrubbing = false; seekTo(Number($('track-seek').value)) } })   // a press that never moved fires no change; seeking twice to one value is harmless
media.addEventListener('loadedmetadata', () => { if (pendingSeek) { media.currentTime = pendingSeek; pendingSeek = 0 } })
for (const choice of document.querySelectorAll('[data-track]')) choice.addEventListener('click', () => {
  if (choice.dataset.track === state.audio.track) return
  const resume = !media.paused
  scenes.selectTrack(state.audio, choice.dataset.track)
  disposeMedia()
  drawAudio()
  if (resume) void play()
})
for (const view of ['library','notes']) button(view + '-view', () => {
  clearGesture(); selectedGrip = null; scenes.audioView(state.audio, view); drawAudio()
})
media.addEventListener('playing', () => { if (!media.paused) {   // a pause can land between the event being queued and handled
  playback = 'Playing'; drawAudio() } })
media.addEventListener('ended', () => { playback = 'Ended'; drawAudio() })
media.addEventListener('timeupdate', drawClock)

function drawOrder() {
  const list = $('track-list')
  state.audio.order.forEach((id,index) => {
    if (list.children[index]?.dataset.row === id) return
    list.insertBefore(document.querySelector('[data-row="' + id + '"]'),list.children[index] || null)
  })
  const visible = !!selectedGrip && state.audio.view === 'library'
  show('order-tools',visible)
  for (const grip of document.querySelectorAll('[data-grip]')) grip.setAttribute('aria-expanded',String(visible && selectedGrip === grip.dataset.grip))
  if (!visible) return
  const index = state.audio.order.indexOf(selectedGrip)
  put('order-title',scenes.tracks[selectedGrip].title)
  $('earlier').disabled = index === 0
  $('later').disabled = index === state.audio.order.length - 1
}
function commitMove(item,target,edge) {
  const moved = scenes.moveTrack(state.audio,item,target,edge)
  selectedGrip = null
  drawOrder(); focusAfter('move-'+item)
  if (moved) status(scenes.tracks[item].title + ' moved to position ' + (state.audio.order.indexOf(item)+1) + '.')
}
function clearGesture() {
  const current = gesture
  gesture = null
  document.querySelector('[data-edge]')?.removeAttribute('data-edge')
  if (!current) return
  if (current.handle.hasPointerCapture(current.pointer)) current.handle.releasePointerCapture(current.pointer)
}
function destination(x,y) {
  const row = document.elementFromPoint(x,y)?.closest('[data-row]')
  if (!row) return null
  const box = row.getBoundingClientRect()
  return {row,edge:y < box.top + box.height/2 ? 'before' : 'after'}
}
function openOrder(item) {
  selectedGrip = item
  drawOrder()
  focusAfter($('earlier').disabled ? 'later' : 'earlier')
}
for (const handle of document.querySelectorAll('[data-grip]')) {
  const item = handle.dataset.grip
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || gesture) return
    gesture = {item,handle,pointer:event.pointerId,x:event.clientX,y:event.clientY,dragged:false}
    handle.setPointerCapture(event.pointerId)
  })
  handle.addEventListener('pointermove', event => {
    if (!gesture || event.pointerId !== gesture.pointer) return
    if (!gesture.dragged && Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<6) return
    gesture.dragged = true
    document.querySelector('[data-edge]')?.removeAttribute('data-edge')
    const hit = destination(event.clientX,event.clientY)
    if (hit && hit.row.dataset.row !== item) hit.row.dataset.edge = hit.edge
  })
  handle.addEventListener('pointerup', event => {
    if (!gesture || event.pointerId !== gesture.pointer) return
    const dragged = gesture.dragged
    const hit = destination(event.clientX,event.clientY)
    clearGesture()
    if (dragged && hit) commitMove(item,hit.row.dataset.row,hit.edge)
    else if (!dragged && handle.contains(document.elementFromPoint(event.clientX,event.clientY))) openOrder(item)
  })
  for (const type of ['pointercancel','lostpointercapture']) handle.addEventListener(type, event => {
    if (gesture?.pointer === event.pointerId) clearGesture()
  })
  handle.addEventListener('click', event => {
    // Pointer release owns taps. Keyboard and assistive activation generate a zero-detail click.
    if (event.detail === 0) openOrder(item)
  })
}
for (const [id,delta,edge] of [['earlier',-1,'before'],['later',1,'after']]) button(id,() => {
  const order = state.audio.order
  commitMove(selectedGrip,order[order.indexOf(selectedGrip)+delta],edge)
})
function closeOrder() {
  const item = selectedGrip
  selectedGrip = null
  drawOrder()
  if (item) focusAfter('move-'+item)
}
button('order-done',closeOrder)
document.addEventListener('keydown',event => {
  if (event.key !== 'Escape') return
  if (gesture) { event.preventDefault(); clearGesture() }
  else if (tipFor) { event.preventDefault(); hideTip() }
  else if (selectedGrip) { event.preventDefault(); closeOrder() }
})
window.addEventListener('blur',clearGesture)

function drawStack() {
  const stack = state.stack
  const item = stack.items[0]
  put('queue-size', stack.items.length + (stack.items.length === 1 ? ' item to review' : ' items to review'))
  put('release-arrivals', stack.held.length ? 'Show ' + stack.held.length + ' new' : 'No new arrivals')
  $('release-arrivals').disabled = !stack.held.length
  show('review-paper', !!item); show('empty-stack', !item)
  $('accept').disabled = !item
  $('undo').disabled = !stack.history.length
  if (item) {
    put('record-id', item.id); put('record-title', item.title)
    if ($('review-note').value !== item.note) $('review-note').value = item.note
  }
}
listen('review-note', 'input', () => { if (state.stack.items[0]) state.stack.items[0].note = $('review-note').value })
button('arrive', () => {
  scenes.arrive(state.stack); drawStack(); status('New item held. Current selection preserved.')
})
button('release-arrivals', () => {
  scenes.releaseArrivals(state.stack); drawStack(); status('New items are available to review.')
  focusAfter('review-note')
})
button('accept', () => {
  const item = state.stack.items[0]
  if (!item) return
  item.range = [$('review-note').selectionStart, $('review-note').selectionEnd]
  scenes.acceptItem(state.stack); drawStack(); status('Accepted ' + item.id + '.')
  if (!state.stack.items.length) focusAfter('undo')
})
button('undo', () => {
  scenes.undoItem(state.stack); drawStack(); status('Restored ' + state.stack.items[0].id + '.')
  focusAfter('review-note')
  const range = state.stack.items[0].range
  if (range) $('review-note').setSelectionRange(...range)
})

function drawUpload() {
  const u = state.upload
  const busy = ['transfer','processing'].includes(u.phase)
  const labels = {
    ready:'Choose image', transfer:'Uploading ' + u.percent + '%', processing:'Processing image',
    failed:'Retry ' + (u.failedAt === 'processing' ? 'processing' : 'transfer'), done:'Add another image'
  }
  put('upload-button', labels[u.phase])
  $('upload-button').setAttribute('aria-disabled', String(busy))
  show('upload-progress', u.phase === 'transfer')
  $('upload-progress').value = u.percent
  show('upload-cancel', busy || u.phase === 'failed')
  put('upload-name', u.file || 'None'); put('upload-evidence', u.lastAdded || 'None')
  const hints = {
    ready:['neutral','#i-image','PNG, JPG or WebP. Nothing leaves this device.'],
    transfer:['busy','#i-clock','Sending ' + u.file + '. You can cancel at any time.'],
    processing:['busy','#i-clock','Transfer complete. Waiting for processing to confirm.'],
    failed:['danger','#i-alert',(u.failedAt === 'processing' ? 'Processing' : 'Transfer') + ' failed. Retry keeps ' + u.file + '.'],
    done:['success','#i-check','Added ' + u.lastAdded + '. Choose another image when ready.']
  }
  const [tone, icon, text] = hints[u.phase]
  $('upload-hint').dataset.tone = tone
  $('upload-hint').querySelector('use').setAttribute('href', icon)
  put('upload-hint-text', text)
  $('sample-file').disabled = !['ready','done'].includes(u.phase)
  $('advance').disabled = !busy; $('fail-upload').disabled = !busy
}
function choose(name) {
  scenes.chooseFile(state.upload, name); drawUpload(); status('File selected. Synthetic transfer started.')
}
button('sample-file', () => { choose('reed-study.png'); focusAfter('upload-button') })
button('upload-button', () => {
  const phase = state.upload.phase
  if (phase === 'ready' || phase === 'done') $('file-input').click()
  else if (phase === 'failed') {
    scenes.retryUpload(state.upload); drawUpload(); status('Retry started with the same file.')
  }
})
listen('file-input','change', () => {
  const f = $('file-input').files[0]
  if (f) choose(f.name)
  $('file-input').value = ''
})
button('advance', () => {
  scenes.advanceUpload(state.upload); drawUpload()
  const u = state.upload
  if (u.phase === 'done') { status('Added ' + u.lastAdded + '.'); focusAfter('upload-button') }
  else if (u.phase === 'processing') status('Transfer complete. Processing is still pending.')
})
button('fail-upload', () => {
  scenes.failUpload(state.upload); drawUpload(); status('Step failed. Retry with the selected image.'); focusAfter('upload-button')
})
button('upload-cancel', () => {
  scenes.cancelUpload(state.upload); drawUpload(); status('Mock job canceled.'); focusAfter('upload-button')
})

fillSelect($('job'), Object.fromEntries(Object.entries(scenes.jobs).map(([id, job]) => [id, job.name])))
function drawFlow() {
  const f = state.flow
  put('ink-label', f.rule.ink + ' ink'); put('reply-label', f.rule.reply)
  const currentRevision = f.run.revision === f.revision
  $('clarify-node').dataset.active = String(currentRevision && f.run.path === 'clarify')
  $('exception-node').dataset.active = String(currentRevision && f.run.path === 'exception')
  $('lookup-node').dataset.active = String(currentRevision && f.run.path === 'lookup')
  $('edit-rule').setAttribute('aria-expanded', String(!!editor)); show('rule-editor', !!editor)
  if (editor) {
    $('rule-ink').value = editor.ink
    if ($('rule-reply').value !== editor.reply) $('rule-reply').value = editor.reply
  }
  put('rule-error', editor?.error || '')
  $('rule-reply').setAttribute('aria-invalid', String(!!editor?.error))
  $('job').value = f.selectedJob
  const revisionNote = currentRevision ? '' : ' · revision ' + f.revision + ' awaits replay'
  put('trace-meta', 'Run ' + f.run.id + ' · revision ' + f.run.revision + ' · ' + f.run.calls + (f.run.calls === 1 ? ' lookup' : ' lookups') + revisionNote)
  put('trace-reason', scenes.jobs[f.run.job].name + '. ' + f.run.reason)
  put('trace-result', f.run.result)
  const phases = {confirmed:['success','#i-check','Resolved'], pending:['pending','#i-clock','Waiting'], failed:['failed','#i-alert','Failed'], unknown:['unknown','#i-help','Unknown'], clarify:['unknown','#i-help','Needs clarification']}
  const [tone, icon, label] = phases[f.run.phase] || phases.unknown
  $('trace-phase').dataset.phase = tone
  $('trace-icon').setAttribute('href', icon)
  put('trace-phase-text', label)
  put('previous', f.previous ? 'Previous run · ' + f.previous.result : '')
  for (const id of ['resolve','uncertain','fail-run']) $(id).disabled = f.run.phase !== 'pending'
  $('late').disabled = f.superseded === null
}
button('edit-rule', () => {
  if (!editor) editor = {...state.flow.rule, error:''}
  drawFlow(); focusAfter('rule-ink')
})
listen('rule-reply','input', () => { editor.reply = $('rule-reply').value; editor.error = ''; drawFlow() })
listen('rule-ink','change', () => { editor.ink = $('rule-ink').value })
function closeEditor() { editor = null; drawFlow(); focusAfter('edit-rule') }
button('cancel-rule', closeEditor)
listen('rule-editor','keydown', event => { if (event.key === 'Escape') { event.preventDefault(); closeEditor() } })
listen('rule-editor','submit', event => {
  event.preventDefault()
  if (!scenes.saveRule(state.flow, editor.ink, editor.reply)) {
    editor.error = 'Enter an instruction of 1–100 characters.'
    drawFlow(); focusAfter('rule-reply')
    return
  }
  closeEditor(); status('Rule saved. Replay the sample to see its effect.')
})
listen('job','change', () => { state.flow.selectedJob = $('job').value })
button('replay', () => {
  scenes.rehearse(state.flow, state.flow.selectedJob); drawFlow(); status('Rehearsed ' + scenes.jobs[state.flow.selectedJob].name + '.')
})
for (const [control, outcome] of [['resolve','success'],['fail-run','failed'],['uncertain','unknown']]) {
  button(control, () => { scenes.resolveRun(state.flow, state.flow.run.id, outcome); drawFlow(); focusAfter('replay') })
}
button('late', () => {
  const id = state.flow.superseded
  if (id === null) return
  scenes.resolveRun(state.flow, id, 'success')
  state.flow.superseded = null
  drawFlow(); status('Ignored late result from run ' + id + '.'); focusAfter('replay')
})

// Tooltips: one shared element. Hover waits 500 ms, focus shows at once, a neighbor shows at once,
// Esc, blur and leaving hide it, and it stays while the pointer is over it (WCAG 1.4.13).
const tip = $('tip')
let tipFor = null
let tipTimer = 0
let tipClosedAt = 0
function setTip(element, text) {
  if (element.dataset.tip === text) return
  element.dataset.tip = text
  if (tipFor === element) tip.textContent = text
}
function showTip(element) {
  clearTimeout(tipTimer)
  tipFor = element
  tip.textContent = element.dataset.tip
  if (!tip.matches(':popover-open')) tip.showPopover()
  const box = element.getBoundingClientRect()
  const own = tip.getBoundingClientRect()
  const above = box.top - own.height - 8
  const top = above >= 8 ? above : box.bottom + 8
  const left = Math.min(Math.max(8, box.left + box.width / 2 - own.width / 2), innerWidth - own.width - 8)
  tip.style.top = Math.round(top) + 'px'
  tip.style.left = Math.round(left) + 'px'
}
function hideTip() {
  clearTimeout(tipTimer)
  if (!tipFor) return
  tipFor = null
  tipClosedAt = performance.now()
  if (tip.matches(':popover-open')) tip.hidePopover()
}
function leaveSoon() {
  clearTimeout(tipTimer)
  tipTimer = setTimeout(() => { if (!tip.matches(':hover') && !tipFor?.matches(':hover')) hideTip() }, 120)
}
document.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch' || event.buttons || gesture) return
  const element = event.target.closest?.('[data-tip]')
  if (!element || element === tipFor) return
  clearTimeout(tipTimer)
  const warm = tipFor || performance.now() - tipClosedAt < 400
  if (warm) showTip(element)
  else tipTimer = setTimeout(() => showTip(element), 500)
})
document.addEventListener('pointerout', event => {
  const element = event.target.closest?.('[data-tip]')
  if (element && !element.contains(event.relatedTarget)) {
    if (tipFor === element) leaveSoon()
    else clearTimeout(tipTimer)
  }
})
tip.addEventListener('pointerleave', leaveSoon)
document.addEventListener('focusin', event => {
  const element = event.target.closest?.('[data-tip]')
  if (element && element.matches(':focus-visible')) showTip(element)
  else if (tipFor) hideTip()
})
document.addEventListener('focusout', event => { if (event.target === tipFor) hideTip() })
document.addEventListener('pointerdown', hideTip, true)
addEventListener('scroll', hideTip, {passive:true})

// Only a preview-triggered reload gets a tab-local snapshot. A fresh URL is a fresh fixture.
const restored = history.state?.sceneReload
const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload'
const canRestore = isReload && restored?.version === 1 && restored.state?.scene === state.scene && restored.state?.moment === state.moment
if (canRestore) {
  restoreWorking(restored)
  dark = restored.dark
}
draw()
if (canRestore) restoreFocus(restored)
history.replaceState({sceneEntry:entryId}, '')
if (document.documentElement.dataset.live === 'true') {
  const events = new EventSource('/__changes')
  events.onmessage = () => {
    history.replaceState({sceneEntry:entryId, sceneReload:snapshot(document.activeElement?.id)}, '')
    events.close()
    location.reload()
  }
  window.addEventListener('pagehide', () => events.close(), {once:true})
}
