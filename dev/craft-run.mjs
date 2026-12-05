import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const b = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
const [file, width = 800, shot] = process.argv.slice(2)
const p = await b.newPage({ viewport: { width: +width, height: 900 } })
const html = await readFile(file, 'utf8')
await p.route('http://fixture.test/**', r => r.request().url().endsWith('/') || r.request().url().includes('/?') ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ status: 201, body: '{}' }))
await p.goto('http://fixture.test/?delay=50'); await p.waitForTimeout(600)
await p.addScriptTag({ path: fileURLToPath(new URL('../.claude/skills/flow/scripts/craft-audit.js', import.meta.url)) })
console.log(await p.evaluate(() => flowCraft.table()))
if (shot) await p.screenshot({ path: shot, fullPage: true })
await b.close()
