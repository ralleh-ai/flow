// Authoring aid: audit and screenshot an example page in its main states. Not packaged.
import { createRequire } from 'node:module'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const [file, out, ...want] = process.argv.slice(2)
await mkdir(out, { recursive: true })
const html = await readFile(file, 'utf8')
const b = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
const audit = fileURLToPath(new URL('../.claude/skills/flow/scripts/craft-audit.js', import.meta.url))
async function open(query, { width = 1100, scheme = 'light' } = {}) {
  const p = await b.newPage({ viewport: { width, height: 820 }, colorScheme: scheme, deviceScaleFactor: 1 })
  await p.route('http://fixture.test/**', r => r.fulfill({ contentType: 'text/html', body: html }))
  await p.goto('http://fixture.test/' + query)
  return p
}
const shots = {
  loaded: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); return p },
  dark: async () => { const p = await open('?delay=50', { scheme: 'dark' }); await p.waitForTimeout(500); return p },
  narrow: async () => { const p = await open('?delay=50', { width: 375 }); await p.waitForTimeout(500); return p },
  loading: async () => { const p = await open('?delay=5000'); await p.waitForTimeout(300); return p },
  tooltip: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); await p.getByRole('button', { name: 'Delete Book the usability session' }).hover(); await p.waitForTimeout(700); return p },
  invalid: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); await p.getByRole('button', { name: 'Add', exact: true }).click(); await p.waitForTimeout(300); return p },
  undo: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); await p.getByRole('button', { name: 'Delete Review the onboarding copy' }).click(); await p.waitForTimeout(1200); return p },
  search: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); await p.getByLabel('Search tasks').fill('the'); await p.waitForTimeout(300); return p },
  nomatch: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); await p.getByLabel('Search tasks').fill('zzz'); await p.waitForTimeout(300); return p },
  empty: async () => { const p = await open('?delay=50&empty'); await p.waitForTimeout(500); return p },
  help: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); await p.getByRole('button', { name: 'Help and keyboard shortcuts' }).click(); await p.waitForTimeout(300); return p },
  failed: async () => { const p = await open('?delay=50&fail'); await p.waitForTimeout(500); return p },
  page2: async () => { const p = await open('?delay=50'); await p.waitForTimeout(500); await p.getByRole('button', { name: 'Next page' }).click(); await p.waitForTimeout(400); return p },
}
for (const [name, make] of Object.entries(shots)) {
  if (want.length && !want.includes(name)) continue
  const p = await make()
  if (['loaded', 'dark', 'narrow', 'empty', 'nomatch', 'invalid'].includes(name)) {
    await p.addScriptTag({ path: audit })
    const issues = await p.evaluate(() => flowCraft.audit())
    console.log(name + ': ' + (issues.length ? issues.map(i => `${i.severity} ${i.check}: ${i.target} (${i.evidence})`).join('\n  ') : 'craft audit clean'))
  }
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  await p.screenshot({ path: `${out}/${name}.png`, clip: name === 'narrow' ? undefined : { x: 200, y: 0, width: 700, height: 760 } })
  if (errors.length) console.log(name + ' errors: ' + errors.join('; '))
  await p.close()
}
await b.close()
