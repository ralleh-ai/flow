#!/usr/bin/env node
// Interaction script tool for the flow skill. Node 20+, no dependencies, reads files only.
//   node flow-script.mjs lint <file.flow> [--settled]
//   node flow-script.mjs readback <file.flow>
//   node flow-script.mjs revdiff <old.flow> <new.flow>
//   node flow-script.mjs mermaid <file.flow> [...]
//   node flow-script.mjs checklist <file.flow>
//   node flow-script.mjs skeleton <file.flow>                 Playwright test outline, one test per path
//   node flow-script.mjs events <file.flow>                   analytics event names per beat
//   node flow-script.mjs diff <file.flow> <trace.json> [--path 1,2a]
//   node flow-script.mjs stability <trace.json>             jumps, flicker, flashes, remounts, false empty states
// A script may use the symbols → ⇢ ◎ or their ASCII forms -> ~> @.
// diff matches script lines to flowTrace.entries heuristically: its verdicts are candidates for a person to confirm.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { mermaid, readback, revdiff, settledProblems } from './component-spec.mjs'

const KINDS = [['→', 'change'], ['->', 'change'], ['⇢', 'effect'], ['~>', 'effect'], ['◎', 'focus'], ['@', 'focus'], ['?', 'guard']]
const VAGUE = {
  inactive: 'name disabled or aria-disabled', 'greyed': 'name disabled or aria-disabled', locks: 'name readonly, disabled, inert or aria-busy',
  loading: 'name what is shown and when', clears: 'say which fields and when', transitions: 'name the duration and the destination',
  'shows an error': 'name where the error appears and where focus goes', updates: 'name the visible change'
}

export function parse(text) {
  const script = { name: '', start: '', end: '', beats: [], problems: [] }
  let beat = null
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.replace(/\s+$/, '')
    const at = index + 1
    if (!line.trim() || line.trim().startsWith('#')) return
    let m
    if ((m = /^FLOW\s+(.+)/.exec(line))) { script.name = m[1].trim(); return }
    if ((m = /^START\s+(.+)/.exec(line))) { script.start = m[1].trim(); return }
    if ((m = /^END\s+(.+)/.exec(line))) { script.end = m[1].trim(); beat = null; return }
    if ((m = /^(\d+[a-z]?|\*)\s+(.+)/.exec(line))) {
      const [trigger, inline] = m[2].split(/\s+(?:→|->)\s+(.+)/)
      beat = { id: m[1], trigger: clean(trigger), lines: [], line: at, added: /\(added\)/.test(m[2]), assumed: /\(assumed\)/.test(m[2]) }
      if (inline) beat.lines.push(item('change', inline, at))
      script.beats.push(beat)
      return
    }
    const body = line.trim()
    const kind = KINDS.find(([symbol]) => body.startsWith(symbol))
    if (!kind) { script.problems.push({ level: 'error', line: at, text: 'Unrecognized line: ' + body }); return }
    if (!beat) { script.problems.push({ level: 'error', line: at, text: 'Consequence before any beat: ' + body }); return }
    beat.lines.push(item(kind[1], body.slice(kind[0].length).trim(), at))
  })
  return script
}
function item(kind, text, line) {
  const then = /^then\b/i.test(text)
  return { kind, text: clean(text.replace(/^then\s+/i, '')), then, line, added: /\(added\)/.test(text), assumed: /\(assumed\)/.test(text) }
}
const clean = s => s.replace(/\((added|assumed)\)/g, '').replace(/\s+/g, ' ').trim()

export function lint(script) {
  const out = [...script.problems]
  const add = (level, text, line) => out.push({ level, text, line })
  if (!script.name) add('error', 'Missing FLOW line')
  if (!script.start) add('error', 'Missing START line')
  if (!script.end) add('error', 'Missing END line')
  const ids = new Set()
  for (const beat of script.beats) {
    if (beat.id !== '*' && ids.has(beat.id)) add('error', 'Duplicate beat ' + beat.id, beat.line)
    ids.add(beat.id)
    const parent = /^(\d+)[a-z]$/.exec(beat.id)
    if (parent && !script.beats.some(b => b.id === parent[1])) add('error', 'Branch ' + beat.id + ' has no beat ' + parent[1], beat.line)
    if (beat.id !== '*' && !beat.lines.some(l => l.kind !== 'guard')) add('error', 'Beat ' + beat.id + ' has no observable change', beat.line)
    for (const l of beat.lines) {
      if (l.kind === 'change' && !/:|\bignored\b|\breturns?\b/.test(l.text)) add('warning', 'Name the target as "<target>: <change>"', l.line)
      for (const [word, advice] of Object.entries(VAGUE)) if (new RegExp('\\b' + word + '\\b', 'i').test(l.text)) add('warning', `Vague "${word}": ${advice}`, l.line)
    }
  }
  if (!script.beats.some(b => /^\d+[a-z]$/.test(b.id))) add('warning', 'No failure, timeout or cancel branch (for example 2a)')
  if (!script.beats.some(b => b.id === '*')) add('warning', 'No any-time event (*), such as a repeated trigger or leaving mid-wait')
  if (!script.beats.some(b => b.lines.some(l => l.kind === 'focus'))) add('warning', 'No focus or announcement line (◎ or @)')
  return out.sort((a, b) => (a.line ?? 0) - (b.line ?? 0))
}

export function paths(script) {
  const main = script.beats.filter(b => /^\d+$/.test(b.id))
  const result = [{ name: main.map(b => b.id).join('→'), beats: main }]
  for (const branch of script.beats.filter(b => /^\d+[a-z]$/.test(b.id))) {
    const n = Number.parseInt(branch.id)
    const before = main.filter(b => Number(b.id) < n)
    result.push({ name: [...before.map(b => b.id), branch.id].join('→'), beats: [...before, branch] })
  }
  for (const any of script.beats.filter(b => b.id === '*')) result.push({ name: '* ' + any.trigger, beats: [any] })
  return result
}

function observeHint(l) {
  const t = l.text.toLowerCase()
  if (l.kind === 'effect') return 'Network log: method, path and count'
  if (l.kind === 'focus') return /announce/.test(t) ? 'document.activeElement, and the live region text' : 'document.activeElement'
  if (/aria-|disabled|readonly|hidden|inert|busy|expanded|pressed|selected/.test(t)) return 'Attribute on the element'
  if (/\d+\s*ms|fade|slide|spring|animat/.test(t)) return 'getAnimations() or the trace motion entry; timing within tolerance'
  if (/label|text|"/.test(t)) return 'Visible text or accessible name'
  return 'Visible state (screenshot or snapshot)'
}

export function checklist(script) {
  const rows = ['| Beat | Line | Expected | How to observe | Verdict |', '| --- | --- | --- | --- | --- |']
  for (const beat of script.beats) {
    for (const l of beat.lines.filter(x => x.kind !== 'guard')) {
      const flag = l.added || beat.added ? ' (added)' : l.assumed || beat.assumed ? ' (assumed)' : ''
      rows.push(`| ${beat.id} | ${l.line} | ${(l.then ? 'then ' : '') + l.text.replace(/\|/g, '\\|')}${flag} | ${observeHint(l)} | |`)
    }
  }
  return rows.join('\n')
}

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
function events(script) {
  const base = slug(script.name)
  return script.beats.map(b => {
    const verb = /system|response/i.test(b.trigger) ? (/\b(4\d\d|5\d\d|fail|error|timeout|no response)\b/i.test(b.trigger) ? 'failed' : 'confirmed') : slug(b.trigger.replace(/^user\s+/i, '')).split('_').slice(0, 3).join('_')
    return `${b.id.padEnd(3)} ${base}.${verb}`
  }).join('\n')
}

function locator(text) {
  const button = /\[([^\]]+)\]/.exec(text)
  if (button) return `page.getByRole('button', { name: ${JSON.stringify(button[1])} })`
  const named = /^(\w+)\s+"([^"]+)"/.exec(text)
  if (named) return `page.getByRole(${JSON.stringify(named[1] === 'input' ? 'textbox' : named[1])}, { name: ${JSON.stringify(named[2])} })`
  return null
}
export function skeleton(script) {
  const out = [`import { test, expect } from '@playwright/test'`, '', `// Generated from "${script.name}". Fill in each TODO; keep one test per path.`, `test.describe(${JSON.stringify(script.name)}, () => {`]
  for (const p of paths(script)) {
    out.push(`  test(${JSON.stringify(slug(script.name) + ': ' + p.name)}, async ({ page }) => {`)
    out.push(`    // START ${script.start}`)
    for (const beat of p.beats) {
      out.push(`    // ${beat.id} ${beat.trigger}`)
      const target = locator(beat.trigger)
      out.push(target && /click|activat|press|tap/i.test(beat.trigger) ? `    await ${target}.click()` : `    // TODO trigger: ${beat.trigger}`)
      for (const l of beat.lines.filter(x => x.kind !== 'guard')) {
        const loc = locator(l.text)
        out.push(`    // ${l.kind === 'focus' ? '◎' : l.kind === 'effect' ? '⇢' : '→'} ${l.then ? 'then ' : ''}${l.text}`)
        out.push(loc && l.kind === 'change' ? `    // TODO assert on ${loc}` : `    // TODO assert: ${observeHint(l)}`)
      }
    }
    out.push(`    // END ${script.end}`, '  })')
  }
  out.push('})')
  return out.join('\n')
}

const WORDS = ['aria-disabled', 'aria-busy', 'aria-expanded', 'aria-pressed', 'aria-selected', 'aria-invalid', 'data-state', 'disabled', 'readonly', 'hidden', 'inert', 'open']
const SYNONYMS = { spinner: ['spin', 'loading', 'progress'], toast: ['status', 'alert'], row: ['li', 'row', 'tr'], list: ['ul', 'ol', 'list'] }
// One expectation: what kind of trace entry, which element, and which state or text it must show.
function matchers(text) {
  const t = text.toLowerCase()
  const quoted = /\b(label|text|message|announce)\s+"([^"]+)"/i.exec(text)
  const targets = []
  for (const m of text.matchAll(/\[([^\]]+)\]|"([^"]+)"/g)) if (!quoted || (m[2] ?? '') !== quoted[2]) targets.push((m[1] || m[2]).toLowerCase())
  const head = /^([\w-]+)(?:\s|:)/.exec(t)
  if (head && !['focus', 'then', 'announce', 'user', 'system', 'label', 'text', 'message'].includes(head[1])) targets.push(...(SYNONYMS[head[1]] ?? [head[1]]))
  const after = /:\s*([a-z][\w-]*)/.exec(t)
  if (after && !WORDS.includes(after[1]) && !['label', 'text', 'message', 'then', 'shown', 'hidden', 'new'].includes(after[1])) targets.push(...(SYNONYMS[after[1]] ?? [after[1]]))
  const states = []
  for (const w of WORDS) {
    const m = new RegExp('\\b' + w + '(=[^\\s,]+| removed)?', 'i').exec(text)
    if (m && !(w === 'disabled' && /aria-disabled/i.test(m.input.slice(Math.max(0, m.index - 5), m.index + 8)))) states.push(m[0].toLowerCase())
  }
  if (/\bshown\b/.test(t)) states.push('hidden removed')
  let kind = null
  if (quoted) kind = quoted[1].toLowerCase() === 'announce' ? 'announce' : 'text'
  else if (/^focus\b/.test(t)) kind = 'focus'
  else if (states.length) kind = 'state'
  else if (/fade|slide|spring|animat|transition/.test(t)) kind = 'motion'
  else if (/\b(added|new row|appears)\b/.test(t)) kind = 'tree'
  const route = /\b(GET|POST|PUT|PATCH|DELETE)\s+(\S+)/.exec(text)
  if (route) { kind = 'network'; targets.splice(0, targets.length, route[2].toLowerCase()) }
  if (kind === 'focus') {
    const named = [...text.matchAll(/\[([^\]]+)\]|"([^"]+)"/g)].map(m => (m[1] || m[2]).toLowerCase())
    const last = /([a-z]+)\s*$/.exec(t)?.[1]
    targets.splice(0, targets.length, ...(named.length ? named : SYNONYMS[last] ?? (last ? [last] : [])))
  }
  return { kind, targets, states, quoted: quoted && quoted[2].toLowerCase() }
}
// A named target matches its label text or the element's id: labels change ("Save contact" becomes "Saving…"), ids don't.
const idOf = x => x.trim().replace(/\s+/g, '-')
const escape = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const matchesName = (hay, x) => hay.includes(x) || hay.includes('#' + idOf(x)) || (/\s/.test(x) && new RegExp('#' + escape(x.split(/\s+/)[0]) + '\\b').test(hay))
// The recorder shortens long text to about 40 characters, ending it with "…": match on the shown prefix.
function quotedMatch(detail, quoted) {
  if (detail.includes('"' + quoted)) return true
  const shown = /"([^"]*)…"?/.exec(detail)?.[1]
  return Boolean(shown && shown.length >= 12 && quoted.startsWith(shown))
}
function hit(entry, m) {
  if (m.kind && entry.kind !== m.kind) return false
  const hay = (entry.target + ' ' + entry.detail).toLowerCase()
  if (m.targets.length && !m.targets.some(x => matchesName(hay, x))) return false
  if (m.states.length && !m.states.some(x => entry.detail.toLowerCase().startsWith(x))) return false
  if (m.quoted && !quotedMatch(entry.detail.toLowerCase(), m.quoted)) return false
  return true
}
// "[Save]: aria-disabled=true, label "Saving…"" and "focus → x · announce "y"" become one expectation per part.
// Split on commas that are outside quotes and parentheses.
function parts_(text) {
  const out = []; let depth = 0, quote = false, start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"' || c === '“' || c === '”') quote = c === '"' ? !quote : c === '“'
    else if (!quote && c === '(') depth++
    else if (!quote && c === ')') depth = Math.max(0, depth - 1)
    else if (!quote && !depth && c === ',') { out.push(text.slice(start, i).trim()); start = i + 1 }
  }
  out.push(text.slice(start).trim())
  return out.filter(Boolean)
}
function split(l) {
  const parts = l.text.split(/\s+·\s+/)
  const target = /^([^:]+):\s*(.*)$/.exec(parts[0])
  const pieces = target ? parts_(target[2]).map(p => target[1] + ': ' + p) : [parts[0]]
  return [...pieces, ...parts.slice(1)].map(text => ({ ...l, text }))
}
function expectation(text) {
  const m = matchers(text)
  const label = /^([^:]+):\s*(label|text|message)\s+(".*")$/i.exec(text)
  if (label) return matchers(label[2] + ' ' + label[3] + ' ' + label[1])
  return m
}

export function diff(script, entries, pathName) {
  const all = paths(script)
  const chosen = pathName ? all.find(p => p.name.replace(/→/g, ',') === pathName || p.name === pathName) : all[0]
  if (!chosen) throw new Error(`No path "${pathName}". Paths: ${all.map(p => p.name).join(' | ')}`)   // never diff a different path silently
  const trace = entries.slice().sort((a, b) => a.t - b.t)
  const rows = []
  let cursor = 0
  let previous = 0
  for (const beat of chosen.beats) {
    const trigger = matchers(beat.trigger)
    const verb = /click|tap|activat/i.test(beat.trigger) ? /^click/ : /press|key/i.test(beat.trigger) ? /^key/ : /./
    const start = /^user/i.test(beat.trigger) ? trace.find(e => e.t >= cursor && e.kind === 'input' && verb.test(e.detail) && hit(e, { kind: 'input', targets: trigger.targets, states: [], quoted: null })) : null
    if (start) { cursor = start.t; previous = Math.max(previous, start.t) } else cursor = previous
    rows.push({ beat: beat.id, line: beat.trigger, verdict: start ? 'Observed' : /^user/i.test(beat.trigger) ? 'Not found' : 'Trigger', evidence: start ? fmt(start) : '' })
    for (const l of beat.lines.filter(x => x.kind !== 'guard').flatMap(split)) {
      const m = expectation(l.text)
      if (!m.kind) { rows.push({ beat: beat.id, line: l.text, verdict: 'Check by hand', evidence: '' }); continue }
      const from = l.then ? previous : cursor
      const found = trace.find(e => e.t >= from && hit(e, m))
      const early = !found && l.then ? trace.find(e => e.t >= cursor && hit(e, m)) : null
      if (found) previous = Math.max(previous, found.t)
      rows.push({ beat: beat.id, line: (l.then ? 'then ' : '') + l.text, verdict: found ? 'Observed' : early ? 'Differs: out of order' : 'Not found', evidence: fmt(found || early) })
    }
  }
  const table = ['| Beat | Line | Candidate verdict | Trace evidence |', '| --- | --- | --- | --- |',
    ...rows.map(r => `| ${r.beat} | ${r.line.replace(/\|/g, '\\|')} | ${r.verdict} | ${r.evidence.replace(/\|/g, '\\|')} |`)]
  return { path: chosen.name, rows, table: table.join('\n') }
}
const fmt = e => e ? `${e.t} ms ${e.kind} ${e.target} ${e.detail}` : ''

// Stability: find jumps, flicker, flashes and remounts in a recorded trace. No script needed.
const VISIBLE_FRAME = 16
const named = target => /"/.test(target) || /#/.test(target)
export function stability(entries, { flashMs = 300 } = {}) {
  const trace = entries.slice().sort((a, b) => a.t - b.t)
  const issues = []
  const add = (severity, kind, t, evidence, advice) => issues.push({ severity, kind, t, evidence, advice })
  const trees = trace.filter(e => e.kind === 'tree')
  // Changes the person caused between two moments are intended, not flicker.
  const inputBetween = (from, to) => trace.some(e => e.kind === 'input' && e.t >= from && e.t <= to)
  const container = e => /in (.+)$/.exec(e.detail)?.[1] ?? ''

  // Containers emptied and refilled: the list blinks blank between two states.
  const reported = new Set()
  const removals = trees.filter(e => e.detail.startsWith('−'))
  for (const first of removals) {
    const box = container(first)
    if (reported.has(box + first.t)) continue
    const batch = removals.filter(e => container(e) === box && e.t - first.t >= 0 && e.t - first.t <= 50)
    if (batch.length < 2) continue
    // A rebuild brings the same rows back. Showing different rows (a page or filter change) is not one,
    // and neither is a row returning because the person asked for it in between.
    const gone = new Set(batch.map(e => e.target))
    const refill = trees.find(e => e.detail.startsWith('+') && container(e) === box && gone.has(e.target) && e.t >= first.t && e.t - first.t <= 2000 && !inputBetween(first.t + 1, e.t))
    if (!refill) continue
    batch.forEach(e => reported.add(box + e.t))
    const gap = refill.t - first.t
    add(gap >= VISIBLE_FRAME ? 'high' : 'medium', 'container rebuilt', first.t,
      `${box}: ${batch.length} rows removed, refilled after ${gap} ms`,
      gap >= VISIBLE_FRAME ? 'Keep the current rows until the new data is ready, then update in place by stable key.' : 'Rows are replaced in the same frame: keep stable keys so focus, scroll and selection survive.')
  }
  // The same row removed and added again: a remount, visible when a frame passes in between.
  for (const gone of removals) {
    if (!named(gone.target) || reported.has(container(gone) + gone.t)) continue
    const back = trees.find(e => e.detail.startsWith('+') && e.target === gone.target && e.t >= gone.t && e.t - gone.t <= 1000)
    if (!back || (back.t > gone.t && inputBetween(gone.t + 1, back.t))) continue
    const gap = back.t - gone.t
    add(gap >= VISIBLE_FRAME ? 'high' : 'medium', gap >= VISIBLE_FRAME ? 'flicker' : 'remount', gone.t,
      `${gone.target} removed and re-added after ${gap} ms`,
      'Update the existing element in place; keep its key stable across refreshes.')
  }
  // Something shown and hidden again too fast to read, or hidden and shown again (a blink).
  const states = trace.filter(e => e.kind === 'state' && /^hidden( removed|=)/.test(e.detail))
  for (const a of states) {
    const b = states.find(e => e.target === a.target && e.t > a.t && e.detail !== a.detail)
    if (!b || b.t - a.t >= flashMs || inputBetween(a.t, b.t)) continue
    const shown = a.detail === 'hidden removed'
    add(shown ? 'medium' : 'high', shown ? 'flash' : 'blink', a.t, `${a.target} ${shown ? 'shown' : 'hidden'} for ${b.t - a.t} ms`,
      shown ? 'Delay showing transient indicators (about 300 ms) and keep them at least 500 ms once shown.' : 'Do not hide content that is about to return; keep it visible and update it.')
  }
  // Text that changes and changes back quickly.
  const texts = trace.filter(e => e.kind === 'text')
  for (const [i, a] of texts.entries()) {
    const b = texts.slice(i + 1).find(e => e.target === a.target)
    const back = b && b.detail !== a.detail && texts.find(e => e.target === a.target && e.t > b.t && e.detail === a.detail && e.t - a.t <= 500)
    if (back && !inputBetween(a.t, back.t)) add('medium', 'text flicker', a.t, `${a.target}: ${a.detail} → ${b.detail} → back within ${back.t - a.t} ms`, 'Hold the label until the final value is known.')
  }
  // An empty or "no results" message shown before the content arrives.
  const EMPTY = /\b(no (results|items|data|matches|messages|orders|tasks)|nothing (here|found)|empty)\b/i
  for (const e of trace) {
    const shownEmpty = ((e.kind === 'text' || e.kind === 'announce') && EMPTY.test(e.detail))
      || (e.kind === 'state' && e.detail === 'hidden removed' && EMPTY.test(e.target))
      || (e.kind === 'tree' && e.detail.startsWith('+') && EMPTY.test(e.target))
    if (!shownEmpty) continue
    const content = trees.find(x => x.detail.startsWith('+') && x.t > e.t && x.t - e.t <= 1500 && !/no |empty/i.test(x.target))
    if (content && !inputBetween(e.t, content.t)) add('high', 'false empty state', e.t, `"${e.detail}" shown, then content arrived ${content.t - e.t} ms later`, 'Show the loading state until the first response; show the empty state only when the result is known to be empty.')
  }
  // An empty message in the first HTML, replaced by content before the person did anything.
  const firstInput = trace.find(e => e.kind === 'input')?.t ?? Infinity
  for (const e of trees) {
    if (!e.detail.startsWith('−') || !EMPTY.test(e.target) || e.t > firstInput) continue
    if (trace.some(x => x.t < e.t && x.target === e.target && (x.detail.startsWith('+') || x.detail === 'hidden removed'))) continue
    const content = trees.find(x => x.detail.startsWith("+") && x.t >= e.t && x.t - e.t <= 1500 && !EMPTY.test(x.target))
    if (content) add('high', 'false empty state', e.t, `${e.target} was on screen from the first paint until ${e.t} ms; content arrived at ${content.t} ms`, 'Render a loading state in the initial HTML; show the empty state only when the result is known to be empty.')
  }
  // Layout shifts: jumps after input are kept on purpose.
  // The browser reports an animated size change (a row growing in or collapsing out) as one shift per frame, and an
  // eased frame can move the neighbors more than 8 px. Such a move is the glide the advice asks for, not a jump.
  const sizing = /^(grid-template-(rows|columns)|((max|min)-)?(height|width|block-size|inline-size)|margin|padding|flex|gap|row-gap|column-gap)\b/
  const resizes = trace.filter(e => e.kind === 'motion' && /^transitionstart /.test(e.detail)).flatMap(start => {
    const property = start.detail.split(' ')[1]
    if (!sizing.test(property)) return []
    const end = trace.find(e => e.kind === 'motion' && e.target === start.target && e.t >= start.t && new RegExp('^transition(end|cancel) ' + property + ' ').test(e.detail))
    return [{ from: start.t - VISIBLE_FRAME, to: (end?.t ?? start.t + 1000) + VISIBLE_FRAME, what: start.target + ' ' + property }]
  })
  for (const e of trace.filter(x => x.kind === 'shift')) {
    const big = (e.sources ?? []).some(x => Math.abs(x.dy) > 8 || Math.abs(x.dx) > 8)
    if (!big && (e.value ?? 0) < 0.01) continue
    const unexpected = e.afterInput === false || /unexpected/.test(e.detail)
    const animated = !unexpected && resizes.find(r => e.t >= r.from && e.t <= r.to)
    add(unexpected ? 'high' : big && !animated ? 'medium' : 'low', unexpected ? 'unexpected jump' : 'jump after input', e.t, e.detail + (animated ? ' (during the ' + animated.what + ' transition)' : ''),
      'Animate the change (collapse the removed row, FLIP the neighbors) or reserve the space before the content arrives.')
  }
  // Focus dropped to the page.
  for (const e of trace.filter(x => x.kind === 'focus' && x.target === 'body')) add('high', 'focus lost', e.t, 'focus moved to <body>', 'Move focus to the successor or the opener before removing the focused element.')
  // Announcement bursts.
  const ann = trace.filter(e => e.kind === 'announce')
  const actions = (from, to) => trace.filter(e => e.kind === 'input' && e.detail !== 'edit' && e.t >= from - 1000 && e.t <= to).length   // one announcement per action is fine
  for (let i = 0; i + 3 < ann.length; i++) if (ann[i + 3].t - ann[i].t < 2000 && actions(ann[i].t, ann[i + 3].t) < 3) { add('low', 'announcement burst', ann[i].t, '4 announcements within 2 s', 'Coalesce status messages.'); break }

  const order = { high: 0, medium: 1, low: 2 }
  return issues.sort((a, b) => order[a.severity] - order[b.severity] || a.t - b.t)
}
export function stabilityTable(issues) {
  if (!issues.length) return 'No jumps, flicker, flashes, remounts or lost focus found in this trace.'
  return ['| Severity | Issue | At | Evidence | Fix |', '| --- | --- | --- | --- | --- |',
    ...issues.map(i => `| ${i.severity} | ${i.kind} | ${i.t} ms | ${i.evidence.replace(/\|/g, '\\|')} | ${i.advice} |`)].join('\n')
}

async function main([command, file, second, ...rest]) {
  if (command === 'stability') {
    if (!file) throw Error('stability needs a trace JSON file: the value of flowTrace.entries.')
    const entries = JSON.parse(await readFile(file, 'utf8'))
    const issues = stability(Array.isArray(entries) ? entries : entries.entries)
    console.log(stabilityTable(issues))
    if (issues.some(i => i.severity === 'high')) process.exitCode = 2
    return
  }
  if (command === 'lint' && file === '--settled') [file, second] = [second, file]
  if (!command || !file) throw Error('Use lint|checklist|skeleton|events|readback <file.flow>, lint <file.flow> --settled, revdiff <old.flow> <new.flow>, mermaid <file.flow> [...], diff <file.flow> <trace.json> [--path 1,2a], or stability <trace.json>.')
  const text = await readFile(file, 'utf8')
  const script = parse(text)
  if (command === 'lint') {
    const problems = lint(script)
    if (second === '--settled') {
      problems.push(...settledProblems(text, script))
      problems.sort((a, b) => (a.line ?? 0) - (b.line ?? 0))
    }
    for (const p of problems) console.log(`${p.level.padEnd(7)} ${p.line ? 'line ' + p.line + ': ' : ''}${p.text}`)
    console.log(`${script.beats.length} beats, ${paths(script).length} paths, ${problems.filter(p => p.level === 'error').length} errors, ${problems.filter(p => p.level === 'warning').length} warnings`)
    if (problems.some(p => p.level === 'error')) process.exitCode = 1
  } else if (command === 'checklist') console.log(checklist(script))
  else if (command === 'skeleton') console.log(skeleton(script))
  else if (command === 'events') console.log(events(script))
  else if (command === 'readback') console.log(readback(script))
  else if (command === 'revdiff') {
    if (!second) throw Error('revdiff needs the old and new .flow files.')
    console.log(revdiff(script, parse(await readFile(second, 'utf8'))))
  } else if (command === 'mermaid') {
    const scripts = [script]
    for (const filename of second ? [second, ...rest] : []) scripts.push(parse(await readFile(filename, 'utf8')))
    for (const [index, flow] of scripts.entries()) {
      const errors = lint(flow).filter(problem => problem.level === 'error')
      if (errors.length) throw Error(`${[file, second, ...rest][index]}: ${errors.map(error => error.text).join('; ')}`)
    }
    console.log(mermaid(scripts))
  } else if (command === 'diff') {
    if (!second) throw Error('diff needs a trace JSON file: the value of flowTrace.entries.')
    const entries = JSON.parse(await readFile(second, 'utf8'))
    const flag = rest.indexOf('--path')
    const result = diff(script, Array.isArray(entries) ? entries : entries.entries, flag >= 0 ? rest[flag + 1] : undefined)
    console.log('Path ' + result.path + '\n\n' + result.table)
    if (result.rows.some(r => r.verdict !== 'Observed' && r.verdict !== 'Trigger')) process.exitCode = 2
  } else throw Error('Unknown command: ' + command)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1 })
}
