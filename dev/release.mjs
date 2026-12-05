// Validate, test and package the flow skill.  node dev/release.mjs <version> [--with-browser] [--with-claude]
// Writes deliverables/flow.tar.gz and dev/release-result.json. No dependencies beyond Node 20+.
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const repo = fileURLToPath(new URL('../', import.meta.url))
const skill = path.join(repo, '.claude', 'skills', 'flow')
const [version, ...flags] = process.argv.slice(2)
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) { console.error('Usage: node dev/release.mjs <major.minor.patch> [--with-browser] [--with-claude]'); process.exit(1) }
const problems = []
const check = (ok, text) => { if (!ok) problems.push(text) }

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...await walk(full)); else out.push(full)
  }
  return out.sort()
}
const files = await walk(skill)
const rel = f => path.relative(skill, f).split(path.sep).join('/')

// Frontmatter and entry point
const entry = await readFile(path.join(skill, 'SKILL.md'), 'utf8')
const front = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(entry)
check(front, 'SKILL.md has no frontmatter')
// Each value is one line: single-quoted (with '' for '), double-quoted, or plain. A plain value may not contain ": " or
// " #" or start with a YAML indicator, because strict parsers reject or truncate it.
const raw = name => new RegExp('^' + name + ':[ \\t]*(.+)$', 'm').exec(front?.[1] ?? '')?.[1].trim()
const field = name => {
  const v = raw(name)
  if (v?.startsWith("'")) return v.endsWith("'") ? v.slice(1, -1).replace(/''/g, "'") : undefined
  if (v?.startsWith('"')) { try { return JSON.parse(v) } catch { return undefined } }
  return v
}
for (const line of (front?.[1] ?? '').split(/\r?\n/)) {
  const [, key, v] = /^([\w-]+):[ \t]*(.*)$/.exec(line) ?? []
  if (!key) { problems.push('Frontmatter line is not "key: value": ' + line.slice(0, 60)); continue }
  if (/^['"]/.test(v)) check(field(key) !== undefined, `Frontmatter ${key}: the quoted value is not closed or escaped correctly`)
  else check(!/: |\s#|^[-?:,[\]{}#&*!|>%@`]/.test(v), `Frontmatter ${key}: quote the value, it contains ": ", " #" or starts with a YAML indicator`)
}
check(field('name') === 'flow', 'frontmatter name must be "flow"')
check((field('description') ?? '').length > 0 && field('description').length <= 1024, 'description must be 1–1024 characters')
check(field('argument-hint'), 'argument-hint is missing')
check(entry.split('\n').length < 500, 'SKILL.md must stay under 500 lines')

// Content checks
for (const file of files) {
  if (!/\.(md|mjs|js|html|css|flow|svg)$/.test(file)) { problems.push('Unexpected file type: ' + rel(file)); continue }
  const text = await readFile(file, 'utf8')
  check(!/scene-design/i.test(text), 'Old name "scene-design" in ' + rel(file))
  check(!/[A-Z]:\\(Users|Ralleh|workspace)/i.test(text), 'Machine-specific path in ' + rel(file))
  check(!/\[TODO/.test(text), 'Unresolved [TODO in ' + rel(file))
  if (file.endsWith('.md')) {
    for (const m of text.matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)) {
      const target = m[1]
      if (/^(https?:|#|mailto:)/.test(target)) continue
      const dest = path.resolve(path.dirname(file), target.split('#')[0])
      check(files.includes(dest), `Broken link in ${rel(file)}: ${target}`)
    }
  }
  if (/\.(mjs|js)$/.test(file)) check(spawnSync(process.execPath, ['--check', file]).status === 0, 'Syntax error in ' + rel(file))
}
for (const ref of files.filter(f => rel(f).startsWith('references/'))) check(entry.includes(rel(ref)), 'Reference not linked from SKILL.md: ' + rel(ref))

// Tests
const run = (label, args, cwd = repo) => {
  const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', env: process.env })
  const ok = result.status === 0
  console.log((ok ? 'pass  ' : 'FAIL  ') + label)
  if (!ok) problems.push(label + ' failed:\n' + (result.stdout + result.stderr).slice(-2000))
  return ok
}
const unit = files.filter(f => f.endsWith('.test.mjs'))
run(`unit tests (${unit.length} files)`, ['--test', ...unit])
if (flags.includes('--with-browser')) { run('browser: workbench', ['dev/tests/browser.mjs']); run('browser: recorder, diff, tune panel', ['dev/tests/flow-trace.mjs']); run('browser: stability analyzer, stable list, empty states', ['dev/tests/stability.mjs']); run('browser: craft bar for the shipped examples', ['dev/tests/craft.mjs']); run('browser: vendor wizard paths', ['dev/tests/wizard.mjs']); run('browser: skinned console and its image slots', ['dev/tests/skin.mjs']); run('browser: image previews, both engines', ['dev/tests/preview.mjs']) }
if (flags.includes('--with-claude')) run('Claude Code loader', ['dev/tests/claude-loader.mjs'])

if (problems.length) { console.error('\nRelease blocked:\n- ' + problems.join('\n- ')); process.exit(1) }

// Deterministic USTAR archive, gzipped
function header(name, size) {
  const h = Buffer.alloc(512)
  const put = (value, offset, length) => h.write(value, offset, Math.min(Buffer.byteLength(value), length), 'utf8')
  const octal = (n, length) => n.toString(8).padStart(length - 1, '0') + '\0'
  let prefix = ''
  if (Buffer.byteLength(name) > 100) { const cut = name.lastIndexOf('/', 155); prefix = name.slice(0, cut); name = name.slice(cut + 1) }
  put(name, 0, 100); put(octal(0o644, 8), 100, 8); put(octal(0, 8), 108, 8); put(octal(0, 8), 116, 8)
  put(octal(size, 12), 124, 12); put(octal(0, 12), 136, 12); put('        ', 148, 8); put('0', 156, 1)
  put('ustar\0', 257, 6); put('00', 263, 2); put(prefix, 345, 155)
  let sum = 0; for (const byte of h) sum += byte
  put(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8)
  return h
}
const blocks = []
for (const file of files) {
  const data = await readFile(file)
  blocks.push(header('flow/' + rel(file), data.length), data, Buffer.alloc((512 - data.length % 512) % 512))
}
blocks.push(Buffer.alloc(1024))
const archive = gzipSync(Buffer.concat(blocks), { level: 9 })
const out = path.join(repo, 'deliverables', 'flow.tar.gz')
await mkdir(path.dirname(out), { recursive: true })
await writeFile(out, archive)

// Extract with the system tar into a fresh directory and compare bytes
const scratch = await mkdtemp(path.join(tmpdir(), 'flow-release-'))
try {
  // On Windows prefer the bundled bsdtar, which understands drive-letter paths; GNU tar from Git Bash does not.
  const bsdtar = process.platform === 'win32' ? path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : null
  const tarBin = bsdtar && await stat(bsdtar).then(() => true, () => false) ? bsdtar : 'tar'
  const tar = spawnSync(tarBin, ['-xzf', out, '-C', scratch], { encoding: 'utf8' })
  if (tar.status !== 0) throw Error('tar could not extract the archive: ' + tar.stderr)
  for (const file of files) {
    const copy = await readFile(path.join(scratch, 'flow', rel(file)))
    if (!copy.equals(await readFile(file))) throw Error('Extracted bytes differ: ' + rel(file))
  }
} finally { await rm(scratch, { recursive: true, force: true }) }

const result = {
  version, date: new Date().toISOString().slice(0, 10), files: files.length,
  bytes: (await stat(out)).size, sha256: createHash('sha256').update(archive).digest('hex'),
  references: files.filter(f => rel(f).startsWith('references/')).length,
  entryWords: entry.split(/\s+/).length, descriptionChars: field('description').length,
  checks: ['frontmatter', 'links', 'syntax', 'unit tests', ...(flags.includes('--with-browser') ? ['browser'] : []), ...(flags.includes('--with-claude') ? ['claude loader'] : []), 'archive round trip']
}
await writeFile(path.join(repo, 'dev', 'release-result.json'), JSON.stringify(result, null, 2) + '\n')
console.log('\n' + JSON.stringify(result, null, 2))
