// Authoring aid: audit and screenshot the save-contact example in its states. Not packaged.
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const out = process.argv[2]
const html = await readFile('.claude/skills/flow/assets/examples/save-contact/page.html', 'utf8')
const b = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
async function open({ width = 1100, scheme = 'light', status = 201, hold = false } = {}) {
  const p = await b.newPage({ viewport: { width, height: 760 }, colorScheme: scheme })
  await p.route('http://fixture.test/', r => r.fulfill({ contentType: 'text/html', body: html }))
  await p.route('http://fixture.test/contacts', async r => { if (hold) await new Promise(() => {}); r.fulfill({ status, body: '{}' }) })
  await p.goto('http://fixture.test/'); return p
}
const fill = async p => { await p.getByLabel('Name').fill('Ada Lovelace'); await p.getByLabel('Email').fill('ada@example.test') }
const shots = {
  form: async () => open(),
  invalid: async () => { const p = await open(); await p.getByLabel('Email').fill('ada@'); await p.getByRole('button', { name: 'Save contact' }).click(); await p.waitForTimeout(250); return p },
  saving: async () => { const p = await open({ hold: true }); await fill(p); await p.getByRole('button', { name: 'Save contact' }).click(); await p.waitForTimeout(250); return p },
  rejected: async () => { const p = await open({ status: 422 }); await fill(p); await p.getByRole('button', { name: 'Save contact' }).click(); await p.waitForTimeout(500); return p },
  saved: async () => { const p = await open(); await fill(p); await p.getByRole('button', { name: 'Save contact' }).click(); await p.waitForTimeout(500); return p },
  dark: async () => { const p = await open({ scheme: 'dark' }); await fill(p); await p.getByRole('button', { name: 'Save contact' }).click(); await p.waitForTimeout(500); return p },
  narrow: async () => open({ width: 375 }),
}
for (const [name, make] of Object.entries(shots)) {
  const p = await make()
  await p.addScriptTag({ path: '.claude/skills/flow/scripts/craft-audit.js' })
  const issues = await p.evaluate(() => flowCraft.audit())
  console.log(name + ': ' + (issues.length ? issues.map(i => `${i.severity} ${i.check}: ${i.target} (${i.evidence})`).join('\n  ') : 'craft audit clean'))
  await p.screenshot({ path: `${out}/contact-${name}.png`, clip: name === 'narrow' ? undefined : { x: 250, y: 0, width: 600, height: 520 } })
  await p.close()
}
await b.close()
