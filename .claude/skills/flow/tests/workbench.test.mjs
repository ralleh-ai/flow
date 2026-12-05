import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { startServer } from '../scripts/workbench.mjs'

const skill = fileURLToPath(new URL('../', import.meta.url))
const entry = path.join(skill, 'scripts/workbench.mjs')
const template = path.join(skill, 'assets/workbench')
function run(...args) { return spawnSync(process.execPath, [entry, ...args], {encoding:'utf8'}) }

test('create and offline export preserve existing work', async t => {
  const scratch = await mkdtemp(path.join(tmpdir(), 'scene-test-'))
  t.after(() => rm(scratch, {recursive:true, force:true}))
  const copy = path.join(scratch, 'my sketch')
  assert.equal(run('create', copy).status, 0)
  assert.notEqual(run('create', copy).status, 0)
  const html = path.join(scratch, 'proof.html')
  assert.equal(run('export', copy, html).status, 0)
  assert.notEqual(run('export', copy, html).status, 0)
  const content = await readFile(html, 'utf8')
  assert.ok(content.includes('Listening room'))
  assert.ok(!content.includes('src="app.mjs"'))
  assert.ok(!content.includes('href="workbench.css"'))
  assert.ok(!content.includes("from './state.mjs'"))
})
test('the local server serves the complete scene and returns 404 for other files', async t => {
  const server = await startServer(template)
  t.after(() => server.close())
  for (const name of ['', 'app.mjs', 'state.mjs', 'workbench.css']) {
    const response = await fetch(server.url + name)
    assert.equal(response.status, 200)
    assert.ok((await response.text()).length > 100)
  }
  assert.equal((await fetch(server.url + 'unlisted.txt')).status, 404)
  assert.ok(server.url.startsWith('http://127.0.0.1:'))
})
test('a missing source produces an explicit error', async t => {
  const scratch = await mkdtemp(path.join(tmpdir(), 'scene-incomplete-'))
  t.after(() => rm(scratch, {recursive:true, force:true}))
  await writeFile(path.join(scratch, 'index.html'), '<h1>Incomplete</h1>')
  await assert.rejects(startServer(scratch))
})
