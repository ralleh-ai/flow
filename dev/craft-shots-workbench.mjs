// Authoring aid: audit and screenshot every workbench scene and starting state at 375 and 1280 px, light and dark.
// Usage: node dev/craft-shots-workbench.mjs <out dir>
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { startServer } from '../.claude/skills/flow/scripts/workbench.mjs'
import { moments } from '../.claude/skills/flow/assets/workbench/state.mjs'
const { chromium } = createRequire(import.meta.url)(process.env.SCENE_PLAYWRIGHT || 'playwright')
const out = path.resolve(process.argv[2] || 'craft-shots')
const audit = fileURLToPath(new URL('../.claude/skills/flow/scripts/craft-audit.js', import.meta.url))
await mkdir(out, { recursive: true })
const server = await startServer(fileURLToPath(new URL('../.claude/skills/flow/assets/workbench/', import.meta.url)))
const browser = await chromium.launch({ executablePath: process.env.SCENE_BROWSER_PATH || undefined })
let total = 0
try {
  for (const width of [375, 1280]) for (const scheme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme })
    for (const [scene, list] of Object.entries(moments)) for (const moment of Object.keys(list)) {
      await page.goto(server.url + '?scene=' + scene + '&moment=' + moment)
      await page.waitForTimeout(250)
      await page.addScriptTag({ path: audit })
      const issues = await page.evaluate(() => flowCraft.audit())
      total += issues.length
      const name = `${scene}-${moment}-${width}-${scheme}`
      console.log(name + ': ' + (issues.length ? '\n  ' + issues.map(i => `${i.severity} ${i.check}: ${i.target} (${i.evidence})`).join('\n  ') : 'clean'))
      await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true })
    }
    await page.close()
  }
} finally { await browser.close(); await server.close() }
console.log('findings: ' + total)
