// Optional renderer rehearsal. Use an existing Playwright installation and its Chromium browser.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile, appendFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { startServer } from '../../.claude/skills/flow/scripts/workbench.mjs'

const lookup = createRequire(path.join(process.cwd(), 'package.json'))
let pw
try { pw = lookup(process.env.SCENE_PLAYWRIGHT || 'playwright') }
catch { pw = lookup('@playwright/test') }
const skill = fileURLToPath(new URL('../../.claude/skills/flow/', import.meta.url))
const scratch = await mkdtemp(path.join(tmpdir(), 'scene-browser-'))
const sketch = path.join(scratch, 'sketch')
const evidence = process.env.SCENE_EVIDENCE_DIR
const results = {browser:'', platform:process.platform, node:process.version, checks:[], layouts:[], measurements:{}}
let browser
let server
const errors = []
const external = new Set()
const now = () => Math.round(performance.now() * 10) / 10
async function check(name, work) {
  const start = now()
  await work()
  results.checks.push({name, ms:Math.round((now() - start) * 10) / 10})
  console.log('PASS ' + name)
}
function observe(page) {
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', req => {
    const u = new URL(req.url())
    if (['http:', 'https:'].includes(u.protocol) && u.hostname !== '127.0.0.1') external.add(u.origin)
  })
}
try {
  await cp(path.join(skill,'assets/workbench'), sketch, {recursive:true})
  if (evidence) await mkdir(evidence, {recursive:true})
  const start = now()
  server = await startServer(sketch)
  results.measurements.serverReadyMs = Math.round((now()-start)*10)/10
  browser = await pw.chromium.launch({headless:true, executablePath:process.env.SCENE_BROWSER_PATH || undefined})
  results.browser = browser.version()
  const desktop = await browser.newContext({viewport:{width:1440,height:900},colorScheme:'light'})
  const page = await desktop.newPage()
  page.setDefaultTimeout(5000)
  observe(page)
  const go = async (scene,moment) => {
    await page.goto(server.url + '?scene=' + scene + '&moment=' + moment, {waitUntil:'domcontentloaded'})
    await page.waitForFunction(() => document.querySelector('#moment')?.options.length > 0)
  }
  const el = id => page.locator('#' + id)
  const focusId = () => page.evaluate(() => document.activeElement.id)

  const loadTimes = []
  for (let i=0; i<5; i++) {
    const start = now()
    await go('audio','library')
    loadTimes.push(Math.round((now()-start)*10)/10)
  }
  results.measurements.readyNavigationMs = loadTimes

  await check('shared audio element plays across views, then pauses by keyboard and seeks back to the start', async () => {
    await el('play').click()
    await page.waitForFunction(() => document.querySelector('audio').currentTime > .08)
    await page.evaluate(() => { window.firstTransport = document.querySelector('audio') })
    const rect = await page.locator('.transport').boundingBox()
    assert.equal(rect.width,300); assert.equal(rect.height,50)
    await el('notes-view').click()
    assert.equal(await el('cue').isVisible(),true)
    assert.equal(await page.evaluate(() => document.querySelectorAll('audio').length === 1 && window.firstTransport === document.querySelector('audio') && !window.firstTransport.paused),true)
    const nextRect = await page.locator('.transport').boundingBox()
    assert.deepEqual(nextRect,rect)
    await el('play').focus(); await page.keyboard.press('Space')
    assert.equal(await el('playback-status').innerText(),'Paused')
    assert.equal(await page.locator('#stop').count(),0,'one toggle, no separate stop')
    await el('track-seek').focus(); await page.keyboard.press('Home')
    assert.equal(await el('media').evaluate(e => e.currentTime),0)
    assert.match(await el('track-seek').getAttribute('aria-valuetext'),/^0:00 of 0:12$/)
    await el('library-view').click(); await el('pick-reed').click(); await el('notes-view').click()
    assert.equal(await el('cue-title').innerText(),'Reed study')
  })
  await check('browser Back returns to the previous addressable scene', async () => {
    await page.getByRole('link',{name:'Review stack'}).click()
    assert.equal(await el('scene-title').innerText(),'Field notes')
    await page.goBack()
    assert.equal(await el('scene-title').innerText(),'Listening room')
  })
  await check('mouse drag, Escape and keyboard reordering share the same catalog and player', async () => {
    await go('audio','library')
    const order=()=>page.locator('[data-row]').evaluateAll(rows=>rows.map(r=>r.dataset.row))
    async function drag(cancel) {
      const grip=await el('move-bell').boundingBox()
      const target=await page.locator('[data-row="reed"]').boundingBox()
      await page.mouse.move(grip.x+grip.width/2,grip.y+grip.height/2)
      await page.mouse.down()
      await page.mouse.move(target.x+target.width/2,target.y+target.height*.85,{steps:5})
      assert.equal(await page.locator('[data-row="reed"]').getAttribute('data-edge'),'after')
      if(cancel) await page.keyboard.press('Escape')
      await page.mouse.up()
    }
    await el('play').click()
    await drag(true)
    assert.deepEqual(await order(),['bell','reed'])
    await drag(false)
    assert.deepEqual(await order(),['reed','bell'])
    assert.equal(await el('track-name').innerText(),'Glass bell')
    assert.equal(await el('media').evaluate(e=>e.paused),false)
    await el('move-bell').focus(); await page.keyboard.press('Enter')
    assert.equal(await focusId(),'earlier')
    await page.keyboard.press('Enter')
    assert.deepEqual(await order(),['bell','reed'])
    assert.equal(await focusId(),'move-bell')
  })
  await check('incoming stack items preserve a typed draft; accept and undo restore its ID and focus', async () => {
    await go('stack','reading')
    const original = await el('record-id').innerText()
    await el('review-note').fill('Pencil and graphite')
    // Trigger an incoming event without moving user focus, as a live adapter would.
    await el('arrive').evaluate(button => button.click())
    assert.equal(await focusId(),'review-note')
    assert.equal(await el('review-note').inputValue(),'Pencil and graphite')
    await el('accept').click()
    assert.notEqual(await el('record-id').innerText(),original)
    await el('release-arrivals').click(); await el('undo').click()
    assert.equal(await el('record-id').innerText(),original)
    assert.equal(await el('review-note').inputValue(),'Pencil and graphite')
    assert.equal(await focusId(),'review-note')
  })
  await check('an empty stack can be resumed with a held arrival', async () => {
    await go('stack','empty')
    assert.ok(await el('empty-stack').isVisible())
    await el('arrive').click(); await el('release-arrivals').click()
    assert.ok(await el('review-note').isVisible())
    assert.equal(await focusId(),'review-note')
  })
  await check('skip navigation and browser Back preserve the record, undo history and draft', async () => {
    await go('stack','reading')
    await el('accept').click()
    const id=await el('record-id').innerText()
    await el('review-note').fill('Check paper edge')
    await page.locator('.skip').focus(); await page.keyboard.press('Enter')
    assert.equal(await focusId(),'main')
    assert.equal(await el('record-id').innerText(),id)
    await el('review-note').focus()
    await page.getByRole('link',{name:'Upload control'}).click()
    await page.goBack()
    assert.equal(await el('record-id').innerText(),id)
    assert.equal(await el('review-note').inputValue(),'Check paper edge')
    assert.ok(await el('undo').isEnabled())
    assert.equal(await focusId(),'review-note')
  })
  await check('undo restores the insertion point inside a note', async () => {
    await go('stack','reading')
    await el('review-note').fill('Pencil and ink')
    await el('review-note').evaluate(e=>e.setSelectionRange(7,7))
    await el('accept').click(); await el('undo').click()
    assert.equal(await el('review-note').evaluate(e=>e.selectionStart),7)
    await page.keyboard.insertText('blue ')
    assert.equal(await el('review-note').inputValue(),'Pencil blue and ink')
  })
  await check('one upload footprint covers transfer, processing, retry, success and the next file', async () => {
    await go('upload','ready')
    const rect = await el('upload-button').boundingBox()
    await el('file-input').setInputFiles({name:'field-art.png',mimeType:'image/png',buffer:Buffer.from([1,2,3])})
    await el('advance').click()
    assert.equal(await el('upload-button').innerText(),'Uploading 25%')
    for (let i=0;i<3;i++) await el('advance').click()
    assert.equal(await el('upload-button').innerText(),'Processing image')
    assert.equal(await el('upload-evidence').innerText(),'None')
    await el('fail-upload').click(); await el('upload-button').click()
    assert.equal(await el('upload-button').innerText(),'Processing image')
    await el('advance').click()
    assert.equal(await el('upload-evidence').innerText(),'field-art.png')
    assert.deepEqual(await el('upload-button').boundingBox(),rect)
    await el('sample-file').click(); await el('upload-cancel').click()
    assert.equal(await el('upload-button').innerText(),'Choose image')
    assert.equal(await el('upload-evidence').innerText(),'field-art.png')
  })
  await check('branch edit validates, focuses the error, returns to its opener and replays the saved revision', async () => {
    await go('flow','exception')
    const original = await el('trace-result').innerText()
    await el('edit-rule').click()
    await el('rule-reply').fill(' ')
    await page.getByRole('button',{name:'Save rule'}).click()
    assert.equal(await focusId(),'rule-reply')
    assert.equal(await el('rule-reply').getAttribute('aria-invalid'),'true')
    await el('rule-reply').fill('Send a proof to the art desk.')
    await page.getByRole('button',{name:'Save rule'}).click()
    assert.equal(await focusId(),'edit-rule')
    assert.equal(await el('trace-result').innerText(),original)
    await el('replay').click()
    assert.equal(await el('trace-result').innerText(),'Send a proof to the art desk.')
    assert.match(await el('trace-meta').innerText(),/revision 2 · 0 lookups/)
    assert.ok((await el('previous').innerText()).includes(original))
    await el('edit-rule').click(); await el('rule-reply').fill('discard')
    await page.keyboard.press('Escape')
    assert.equal(await focusId(),'edit-rule')
    assert.equal(await el('reply-label').innerText(),'Send a proof to the art desk.')
  })
  await check('a late lookup cannot replace the current trace, and timeout stays unknown', async () => {
    await go('flow','pending')
    await el('job').selectOption('unspecified'); await el('replay').click()
    assert.equal(await el('clarify-node').getAttribute('data-active'), 'true')
    assert.match(await el('trace-result').innerText(), /Which ink/)
    assert.match(await el('trace-meta').innerText(), /Run 2.*revision 1.*0 lookups/)
    const result = await el('trace-result').innerText()
    await el('late').click()
    assert.match(await el('feedback').innerText(),/Ignored late result/)
    assert.equal(await el('trace-result').innerText(),result)
    await el('job').selectOption('jacket'); await el('replay').click()
    assert.match(await el('trace-result').innerText(), /spot-color proof/)
    await el('job').selectOption('cover'); await el('replay').click(); await el('uncertain').click()
    assert.match(await el('trace-result').innerText(),/unknown/)
  })
  await check('changing a condition invalidates the path highlight until replay', async () => {
    await go('flow','exception')
    await el('edit-rule').click(); await el('rule-ink').selectOption('process')
    await page.getByRole('button',{name:'Save rule'}).click()
    assert.equal(await page.locator('.rules li[data-active="true"]').count(),0)
    assert.match(await el('trace-meta').innerText(),/awaits replay/)
    await el('replay').click()
    assert.equal(await el('lookup-node').getAttribute('data-active'),'true')
  })
  await check('source edits refresh the preview with draft, selection and focus restored', async () => {
    await go('stack','arrivals')
    await el('review-note').fill('Hold my place here')
    await el('review-note').evaluate(e => e.setSelectionRange(5,7))
    const start = now()
    await Promise.all([
      page.waitForEvent('domcontentloaded'),
      appendFile(path.join(sketch,'workbench.css'),'\n/* fixture refresh */\n')
    ])
    await page.waitForFunction(() => document.activeElement.id === 'review-note')
    results.measurements.editToRestoredMs = Math.round((now()-start)*10)/10
    assert.deepEqual(await el('review-note').evaluate(e => [e.value,e.selectionStart,e.selectionEnd]),['Hold my place here',5,7])
    assert.equal(await el('release-arrivals').innerText(),'Show 2 new')
  })
  await check('the reset label stays legible during the theme change', async () => {
    await go('audio','notes')
    const ratios = await page.evaluate(async () => {
      const reset = document.getElementById('reset')
      function light(color) {
        const values = color.match(/[\d.]+/g).slice(0,3).map(v=>Number(v)/255)
          .map(v=>v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
        return values[0]*.2126+values[1]*.7152+values[2]*.0722
      }
      const contrast = () => {
        const style=getComputedStyle(reset)
        const fg=light(style.color), bg=light(style.backgroundColor)
        return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
      }
      const samples=[contrast()]
      document.getElementById('theme').click()
      for(let i=0;i<4;i++) {
        samples.push(contrast())
        await new Promise(requestAnimationFrame)
      }
      return samples
    })
    assert.ok(ratios.every(r=>r>=4.5),'Reset text contrast samples: '+ratios.map(r=>r.toFixed(2)).join(', '))
    results.measurements.themeContrastMin=Math.min(...ratios)
  })
  await check('all scenes reflow at five viewport widths in two themes',async () => {
    const starts = {audio:'notes',stack:'arrivals',upload:'failed',flow:'pending'}
    for (const width of [320,375,768,1024,1440]) {
      await page.setViewportSize({width,height:900})
      for (const [scene,moment] of Object.entries(starts)) {
        await go(scene,moment)
        if (scene === 'flow') await el('edit-rule').click()
        for (const theme of ['light','dark']) {
          if (await page.locator('html').getAttribute('data-theme') !== theme) await el('theme').click()
          const layout = await page.evaluate(() => {
            const stage = document.querySelector('.stage').getBoundingClientRect()
            const controls = [...document.querySelectorAll('.stage button,.stage select,.stage input,.stage textarea')].filter(e=>e.getClientRects().length)
            const clipped = controls.filter(e=>{const r=e.getBoundingClientRect();return r.left < stage.left-1 || r.right>stage.right+1}).map(e=>e.id)
            return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,stage:Math.round(stage.width),clipped}
          })
          assert.ok(layout.scrollWidth<=width+1,JSON.stringify({scene,theme,layout}))
          assert.deepEqual(layout.clipped,[])
          results.layouts.push({scene,theme,...layout})
          if (evidence && ((width===1440 && scene==='flow' && theme==='light') || (width===375 && scene==='audio' && theme==='dark'))) {
            await page.screenshot({path:path.join(evidence,scene+'-'+width+'-'+theme+'.png'),fullPage:true})
          }
        }
      }
    }
  })
  await check('touch-emulated stack recovery and reduced motion', async () => {
    const mobile = await browser.newContext({viewport:{width:375,height:800},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    const p = await mobile.newPage()
    observe(p)
    await p.goto(server.url+'?scene=stack&moment=arrivals',{waitUntil:'domcontentloaded'})
    const first = await p.locator('#record-id').innerText()
    await p.getByRole('button',{name:'Accept item'}).tap()
    await p.getByRole('button',{name:'Undo last'}).tap()
    assert.equal(await p.locator('#record-id').innerText(),first)
    await p.getByRole('link',{name:'Shared player'}).tap()
    await p.locator('#notes-view').tap()
    assert.equal(await p.locator('#cue').evaluate(e=>getComputedStyle(e).animationName),'none')
    await mobile.close()
  })
  await check('touch drag, touch cancellation and tap-only reordering agree',async () => {
    const mobile=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
    const p=await mobile.newPage()
    observe(p)
    await p.goto(server.url+'?scene=audio&moment=library',{waitUntil:'domcontentloaded'})
    const cdp=await mobile.newCDPSession(p)
    const order=()=>p.locator('[data-row]').evaluateAll(rows=>rows.map(r=>r.dataset.row))
    async function touchDrag(end) {
      await p.locator('#move-bell').scrollIntoViewIfNeeded()
      const grip=await p.locator('#move-bell').boundingBox()
      const row=await p.locator('[data-row="reed"]').boundingBox()
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:grip.x+22,y:grip.y+22}]})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:row.x+32,y:row.y+row.height*.85}]})
      await cdp.send('Input.dispatchTouchEvent',{type:end,touchPoints:[]})
    }
    await touchDrag('touchCancel'); assert.deepEqual(await order(),['bell','reed'])
    await touchDrag('touchEnd'); assert.deepEqual(await order(),['reed','bell'])
    await p.locator('#move-bell').tap(); await p.locator('#earlier').tap()
    assert.deepEqual(await order(),['bell','reed'])
    await mobile.close()
  })
  await check('offline export works on file URL without network or external assets', async () => {
    const file = path.join(scratch,'offline.html')
    const job = spawnSync(process.execPath,[path.join(skill,'scripts/workbench.mjs'),'export',sketch,file],{encoding:'utf8'})
    assert.equal(job.status,0,job.stderr)
    const offline = await browser.newContext({offline:true})
    const p = await offline.newPage()
    observe(p)
    await p.goto(pathToFileURL(file).href)
    await p.getByRole('link',{name:'Upload control'}).click()
    await p.locator('#moment').selectOption('processing')
    await p.locator('#advance').click()
    assert.equal(await p.locator('#upload-evidence').innerText(),'reed-study.png')
    results.measurements.exportBytes = (await readFile(file)).length
    await offline.close()
  })
  await check('no browser errors or external HTTP requests occurred',async () => {
    assert.deepEqual(errors,[]); assert.deepEqual([...external],[])
  })
  console.log('Layouts: '+results.layouts.length+' · Chromium '+results.browser)
  if (evidence) await writeFile(path.join(evidence,'browser-results.json'),JSON.stringify(results,null,2)+'\n')
} finally {
  if (browser) await browser.close()
  if (server) await server.close()
  await rm(scratch,{recursive:true,force:true})
}
