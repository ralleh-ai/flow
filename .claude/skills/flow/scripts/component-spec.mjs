const branchParent = id => /^(\d+)[a-z]$/.exec(id)?.[1]

export function settledProblems(text, script) {
  const problems = []
  const beatsByLine = new Map(script.beats.map(beat => [beat.line, beat]))
  const moments = new Set(['START', 'END', ...script.beats.map(beat => beat.id)])
  let beat
  text.split(/\r?\n/).forEach((line, index) => {
    const number = index + 1
    if (/^(FLOW|START|END)\s/.test(line)) beat = undefined
    beat = beatsByLine.get(number) ?? beat
    const error = text => problems.push({ level: 'error', line: number, text })
    const markers = [...line.matchAll(/\((?:added|assumed)\)/g)].map(match => match[0])
    if (markers.length) {
      const where = beat?.id === '*' ? `Any-time event "${beat.trigger}"` : beat ? `Beat ${beat.id}` : 'Spec'
      error(`${where} has unresolved ${markers.join(', ')}`)
    }
    const open = /^\s*#\s*OPEN(?:\s+(\S.*))?\s*$/.exec(line)
    if (open?.[1]) error(`Open decision: ${open[1].trim()}`)
    const render = /^\s*#\s*RENDER\s+(.+)/.exec(line)
    for (const moment of render?.[1].split(',').map(part => part.trim()).filter(Boolean) ?? []) {
      if (!moments.has(moment)) error(`RENDER refers to unknown moment "${moment}"`)
    }
  })
  return problems
}

const plain = text => text.replace(/\[([^\]]+)\]/g, '$1')
  .replace(/\s*(?:->|→|~>|⇢)\s*/g, ' to ')
  .replace(/\s*·\s*/g, ' and ')
  .trim()
const capitalized = text => text.charAt(0).toUpperCase() + text.slice(1)
const secondPerson = { is: 'are', has: 'have', does: 'do', goes: 'go' }
const followingAction = /(\b(?:and|then)\s+)(presses|clicks|taps|types|selects|opens|closes|leaves|submits|switches|drags|drops)\b/gi

function userVerb(verb) {
  if (Object.hasOwn(secondPerson, verb)) return secondPerson[verb]
  if (/(ch|sh|ss|zz|x)es$/.test(verb)) return verb.slice(0, -2)
  return verb.replace(/([^aeiou])ies$/, '$1y').replace(/(?<!s)s$/, '')
}

function userTrigger(trigger) {
  return trigger.replace(/^user\s+(\w+)(.*)/i, (_, verb, rest) =>
    'you ' + userVerb(verb.toLowerCase()) + rest.replace(followingAction, (_, join, action) => join + userVerb(action.toLowerCase())))
}

function describeLine({ kind, text, then }) {
  const words = plain(text)
  let phrase = words
  if (kind === 'change') {
    const target = /^([^:]+):\s*(.+)$/.exec(words)
    if (target) {
      const change = target[2]
        .replace(/\baria-disabled=true\b/g, 'unavailable')
        .replace(/\baria-busy=true\b/g, 'busy')
        .replace(/\breadonly\b/g, 'read-only')
      phrase = `${target[1].replace(/^The\s/, 'the ')} is ${change}`
    }
  } else if (kind === 'effect') {
    const request = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(\S+)(.*)$/.exec(words)
    phrase = request ? `the app sends a ${request[1]} request to ${request[2]}${request[3]}` : `the app initiates ${words}`
  } else if (kind === 'focus') {
    phrase = words.replace(/^focus to /i, 'focus moves to ').replace(/\bannounce\s+/gi, 'the app announces ')
  }
  return (then ? 'then ' : '') + phrase
}

export function readback(script) {
  return script.beats.map(beat => {
    const parent = branchParent(beat.id)
    const trigger = userTrigger(plain(beat.trigger)).replace(/^system:\s*/i, 'the system records ')
    const opening = parent ? `Beat ${beat.id} replaces beat ${parent} when ${trigger}` : capitalized(trigger)
    const changes = beat.lines.filter(line => line.kind !== 'guard').map(describeLine)
    const guards = beat.lines.filter(line => line.kind === 'guard').map(line => plain(line.text).replace(/^if\s+/i, ''))
    const label = beat.id === '*' ? 'Any time' : beat.id
    return `${label}. ${opening}${changes.length ? `, and ${changes.join(', and ')}` : ''}${guards.length ? `, only if ${guards.join(' and ')}` : ''}`.replace(/[.!?]+$/, '') + '.'
  }).join('\n')
}

const markers = item => `${item.added ? ' (added)' : ''}${item.assumed ? ' (assumed)' : ''}`
const lineText = line => `${line.kind}: ${line.then ? 'then ' : ''}${line.text}${markers(line)}`

function beatEntries(script) {
  const entries = new Map()
  for (const beat of script.beats) {
    const label = beat.id === '*' ? `* ${beat.trigger}` : beat.id
    let key = label
    for (let copy = 2; entries.has(key); copy++) key = `${label} (${copy})`
    entries.set(key, beat)
  }
  return entries
}

function difference(lines, other) {
  const remaining = other.slice()
  return lines.filter(line => {
    const match = remaining.indexOf(line)
    if (match < 0) return true
    remaining.splice(match, 1)
    return false
  })
}

function orderedGroups(lines) {
  const groups = [[]]
  for (const line of lines) {
    if (line.then) groups.push([])
    groups.at(-1).push(lineText(line))
  }
  return groups.map(group => group.sort())
}

export function revdiff(previous, next) {
  const before = beatEntries(previous)
  const after = beatEntries(next)
  const output = []
  const keys = [...new Set([...before.keys(), ...after.keys()])].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  for (const key of keys) {
    const oldBeat = before.get(key)
    const newBeat = after.get(key)
    if (!oldBeat || !newBeat) {
      const beat = newBeat ?? oldBeat
      output.push(`${key} ${newBeat ? 'added' : 'removed'}: ${beat.trigger}${markers(beat)}`)
      continue
    }
    const oldLines = [`trigger: ${oldBeat.trigger}${markers(oldBeat)}`, ...oldBeat.lines.map(lineText)]
    const newLines = [`trigger: ${newBeat.trigger}${markers(newBeat)}`, ...newBeat.lines.map(lineText)]
    const removed = difference(oldLines, newLines).sort()
    const added = difference(newLines, oldLines).sort()
    const oldOrder = orderedGroups(oldBeat.lines)
    const newOrder = orderedGroups(newBeat.lines)
    const reordered = !removed.length && !added.length && JSON.stringify(oldOrder) !== JSON.stringify(newOrder)
    if (removed.length || added.length || reordered) {
      output.push(`${key} changed`, ...removed.map(line => `  - ${line}`), ...added.map(line => `  + ${line}`))
      if (reordered) output.push(`  Then steps reordered: ${newOrder.map(group => group.join(', ')).join(' / ')}`)
    }
  }
  return output.join('\n') || 'No beat changes.'
}

// Keep spec text on one Mermaid description line, separate from diagram syntax.
const diagramText = text => plain(text).replace(/%%/g, '% %').replace(/[;{}<>]/g, ',')

export function mermaid(scripts) {
  const output = ['stateDiagram-v2']
  for (const [index, script] of scripts.entries()) {
    const prefix = `Flow${index + 1}`
    const id = suffix => `${prefix}_${suffix}`
    const state = (suffix, label) => output.push(`    ${id(suffix)} : ${diagramText(label)}`)
    const edge = (from, to, label) => output.push(`    ${from} --> ${to}${label ? ` : ${diagramText(label)}` : ''}`)
    state('Start', script.start)
    edge('[*]', id('Start'), scripts.length > 1 ? script.name : '')
    const main = script.beats.filter(beat => /^\d+$/.test(beat.id))
    const positions = new Map(main.map((beat, i) => [beat.id, i]))
    for (const beat of script.beats.filter(beat => beat.id !== '*')) {
      const parent = branchParent(beat.id)
      const preceding = main[positions.get(parent ?? beat.id) - 1]
      const changes = beat.lines.filter(line => line.kind === 'change').map(line => line.text)
      state(`Beat${beat.id}`, `Beat ${beat.id}${changes.length ? ` — ${changes.join(', ')}` : ''}`)
      const guards = beat.lines.filter(line => line.kind === 'guard').map(line => line.text)
      edge(id(preceding ? `Beat${preceding.id}` : 'Start'), id(`Beat${beat.id}`),
        `${beat.trigger}${guards.length ? `, only if ${guards.join(' and ')}` : ''}`)
    }
    const last = main.at(-1)
    state('End', script.end)
    edge(id(last ? `Beat${last.id}` : 'Start'), id('End'))
    edge(id('End'), '[*]')
    for (const beat of script.beats.filter(beat => beat.id === '*')) {
      const summary = beat.lines.filter(line => line.kind !== 'guard').map(describeLine).join(', ')
      output.push(`    note right of ${id('Start')} : ${diagramText(`Any time — ${beat.trigger}${summary ? `, ${summary}` : ''}`)}`)
    }
  }
  return output.join('\n')
}
