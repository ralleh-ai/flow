const NOTE = 'Ask Maya to approve the warmer cover stock before 2:00.'
const edits = { summary: 'Maya needs to approve the warmer cover stock by 2:00.', actions: NOTE }
const button = document.querySelector('#shortcuts-button')
const shortcuts = document.querySelector('#shortcuts')
const draft = document.querySelector('#draft')
const status = document.querySelector('#draft-status')
const transcript = document.querySelector('#transcript')
const record = document.querySelector('#record')
const mic = document.querySelector('#mic-state')
const saved = document.querySelector('#saved')
const form = document.querySelector('form')

document.querySelector('.eq').replaceChildren(...[4, 7, 11, 6, 15, 10, 21, 13, 8, 16, 22, 13, 6, 18, 11, 6, 9, 4].map((height, index) => {
  const bar = document.createElement('i')
  bar.style.setProperty('--bar', height + 'px')
  bar.style.setProperty('--delay', -index * 30 + 'ms')
  return bar
}))

function setShortcuts(open) {
  button.setAttribute('aria-expanded', String(open))
  shortcuts.hidden = !open
  if (open) shortcuts.querySelector('button').focus()
  else button.focus()
}

function setDraft(value) {
  draft.value = value
  status.textContent = 'Unsaved'
}

button.addEventListener('click', () => setShortcuts(shortcuts.hidden))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !shortcuts.hidden) setShortcuts(false)
})
shortcuts.addEventListener('click', event => {
  const action = event.target.closest('button')
  if (!action) return
  setShortcuts(false)
  if (action.hasAttribute('data-save')) form.requestSubmit()
  else {
    setDraft(edits[action.dataset.edit])
    draft.focus()
  }
})

record.addEventListener('click', () => {
  const recording = document.body.toggleAttribute('data-recording')
  record.textContent = recording ? 'Stop recording' : 'Record note'
  mic.textContent = recording ? 'Recording · fixture' : 'Mic muted'
  if (!recording) {
    transcript.textContent = NOTE
    if (!draft.value.trim()) setDraft(NOTE)
    else status.textContent = 'Draft kept'
    draft.focus()
  }
})

draft.addEventListener('input', () => { status.textContent = 'Unsaved' })
form.addEventListener('submit', event => {
  event.preventDefault()
  const note = draft.value.trim()
  if (!note) {
    status.textContent = 'Enter a note'
    draft.focus()
    return
  }
  saved.querySelector('p').textContent = note
  saved.hidden = false
  status.textContent = 'Note saved'
  saved.focus()
})

const moment = new URLSearchParams(location.search).get('moment')
if (moment === 'review' || moment === 'shortcuts') {
  transcript.textContent = NOTE
  setDraft(NOTE)
}
if (moment === 'shortcuts') setShortcuts(true)
