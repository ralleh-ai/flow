/* Flow trace: a read-only recorder of what a web page visibly does during an interaction.
 * Inject it from outside the product, so no project file changes:
 *   Playwright:      await page.addInitScript({ path: '<skill>/scripts/flow-trace.js' })
 *   Browser MCP:     evaluate the file's contents in the page
 *   DevTools:        paste into the console, or save it as a snippet
 * Then act, and read the result with  flowTrace.summary()  or  flowTrace.entries.
 *
 * Records inputs (never typed characters), focus (including inside open shadow roots), state
 * attributes, label text changes on controls, dialogs and rows, live-region text, transitions,
 * fetch/XHR requests with status, slow interactions and unexpected layout shifts.
 * It never changes the DOM, styles, events or requests. flowTrace.stop() detaches it.
 *
 * Options, set before injection:  window.flowTraceOptions = {
 *   attributes: ['data-active'],  // extra attributes to watch (data-state is watched by default)
 *   redact: true,                 // replace non-control text (rows, announcements) with its length
 *   queryValues: false            // URL query values are hidden unless set to true
 * }
 * Not covered: closed shadow roots, iframes (inject into each frame), canvas drawing, request methods.
 */
(() => {
  if (window.flowTrace) return
  const options = Object.assign({ attributes: [], redact: false, queryValues: false }, window.flowTraceOptions)
  const t0 = performance.now()
  const entries = []
  const cleanups = []
  const STATE = ['disabled', 'aria-disabled', 'aria-busy', 'aria-expanded', 'aria-pressed', 'aria-selected',
    'aria-checked', 'aria-invalid', 'aria-current', 'aria-valuenow', 'aria-valuetext', 'hidden', 'inert',
    'readonly', 'open', 'data-state', ...options.attributes]
  const ROWS = /^(li|tr|option|dialog)$/i
  const ROLES = /^(dialog|alertdialog|alert|status|row|listitem|option|tab|tabpanel|menu|menuitem|tooltip|log)$/
  const CONTROL = 'button,[role=button],a[href],summary,label,[role=tab],[role=menuitem],[role=switch],[role=progressbar],output'
  const LIVE = '[aria-live],[role=status],[role=alert],[role=log]'

  const clip = (text, n = 40) => { const s = String(text ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s }
  const hash = text => { let h = 0x811c9dc5; for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h.toString(36).slice(0, 5) }
  // Redacted text keeps a short hash so identical rows can still be matched (remount and flicker detection).
  const hide = (text, keep) => keep || !options.redact ? clip(text) : '[#' + hash(clip(text, 1e6)) + ', ' + clip(text, 1e6).length + ' chars]'
  const isControl = el => el.nodeType === 1 && el.matches(CONTROL)
  function label(el) {
    if (!el || el.nodeType !== 1) return el === document ? 'document' : String(el)
    const role = el.getAttribute('role') || el.tagName.toLowerCase()
    const root = el.getRootNode()
    const named = el.getAttribute('aria-label')
      || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => id && root.getElementById?.(id)?.textContent).filter(Boolean).join(' ')
      || (el.labels && el.labels[0]?.textContent)
      || el.getAttribute('placeholder') || el.getAttribute('title') || el.getAttribute('alt')
      || (/^(button|a|summary|option|li|tr|h\d|legend|label)$/i.test(el.tagName) || el.getAttribute('role') ? (el.innerText ?? el.textContent) : '')
    const id = el.id ? '#' + el.id : ''
    return named ? role + id + ' "' + hide(named, isControl(el) || /^(input|select|textarea|h\d|legend|tab|menuitem)$/i.test(role)) + '"' : role + id
  }
  function url(raw) {
    const u = new URL(raw, location.href)
    if (!options.queryValues) for (const key of [...u.searchParams.keys()]) u.searchParams.set(key, '…')
    let search = u.search
    try { search = decodeURIComponent(search) } catch {}   // a malformed escape stays as sent
    return u.pathname + search
  }
  let stopped = false
  const push = (t, kind, target, detail) => { if (!stopped) entries.push({ t: Math.round(t), kind, target, detail }) }
  const now = () => performance.now() - t0
  const origin = e => e.composedPath?.()[0] ?? e.target
  // A click on an icon or label span inside a button belongs to the button.
  const actor = el => (el && el.nodeType === 1 && el.closest(CONTROL + ',input,select,textarea,form')) || el
  const listen = (target, type, fn) => { target.addEventListener(type, fn, true); cleanups.push(() => target.removeEventListener(type, fn, true)) }

  for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'click', 'submit', 'reset']) {
    listen(window, type, e => push(now(), 'input', label(actor(origin(e))), type + (e.pointerType ? ' (' + e.pointerType + ')' : '')))
  }
  listen(window, 'keydown', e => {
    const key = e.key.length === 1 ? (e.ctrlKey || e.metaKey ? (e.ctrlKey ? 'Ctrl+' : 'Meta+') + e.key.toUpperCase() : 'character') : e.key
    if (key !== 'character' || !entries.length || entries.at(-1).detail !== 'key character') push(now(), 'input', label(origin(e)), 'key ' + key)
  })
  for (const type of ['input', 'change']) listen(window, type, e => {   // that a field was edited, never its value
    const target = label(origin(e)), last = entries.at(-1)
    if (!(last && last.kind === 'input' && last.target === target && last.detail === 'edit')) push(now(), 'input', target, 'edit')
  })
  listen(window, 'focusin', e => push(now(), 'focus', label(origin(e)), 'focus'))
  listen(window, 'focusout', e => { if (!e.relatedTarget) setTimeout(() => { if (document.activeElement === document.body) push(now(), 'focus', 'body', 'focus lost to <body>') }, 0) })
  for (const type of ['transitionstart', 'transitionend', 'transitioncancel', 'animationstart', 'animationend', 'animationcancel']) {
    listen(window, type, e => { const el = origin(e); if (el.nodeType === 1) push(now(), 'motion', label(el), type + ' ' + (e.propertyName || e.animationName) + ' ' + Math.round(e.elapsedTime * 1000) + ' ms') })
  }
  listen(window, 'popstate', () => push(now(), 'route', url(location.href), 'popstate'))
  listen(window, 'hashchange', () => push(now(), 'route', location.hash, 'hashchange'))

  const watched = new WeakSet()
  const observer = new MutationObserver(records => {
    const t = now()
    const announced = new Set()
    const relabeled = new Set()
    for (const r of records) {
      const host = r.target.nodeType === 1 ? r.target : r.target.parentElement
      if (r.type === 'attributes') {
        const value = r.target.getAttribute(r.attributeName)
        push(t, 'state', label(r.target), r.attributeName + (value === null ? ' removed' : '=' + clip(value, 20)))
        continue
      }
      const live = host?.closest(LIVE)
      if (live && !announced.has(live)) {
        announced.add(live)
        push(t, 'announce', (live.getAttribute('role') || 'live') + (live.id ? '#' + live.id : ''), '"' + hide(live.textContent) + '"')
      }
      const control = host?.closest(CONTROL)
      if (control && !live && !relabeled.has(control) && document.readyState !== 'loading') {
        relabeled.add(control)
        push(t, 'text', (control.getAttribute('role') || control.tagName.toLowerCase()) + (control.id ? '#' + control.id : ''), 'text "' + hide(control.innerText ?? control.textContent, true) + '"')
      }
      // A field's hint or error message (aria-describedby, aria-errormessage) is recorded against the field.
      const described = host && !live && document.readyState !== 'loading' && [...(host.getRootNode().querySelectorAll?.('[aria-describedby],[aria-errormessage]') ?? [])]
        .find(field => messageIds(field).some(id => host.closest('#' + CSS.escape(id))))
      if (described && !relabeled.has(described)) {
        relabeled.add(described)
        const id = messageIds(described).find(x => host.closest('#' + CSS.escape(x)))
        const box = host.getRootNode().getElementById?.(id)
        push(t, 'text', label(described), 'message "' + hide(box?.textContent ?? '', true) + '"')
      }
      if (r.type !== 'childList') continue
      for (const node of r.addedNodes) scan(node)
      if (document.readyState === 'loading') continue
      for (const [nodes, sign] of [[r.addedNodes, '+'], [r.removedNodes, '−']]) {
        for (const node of nodes) {
          if (node.nodeType === 1 && (ROWS.test(node.tagName) || ROLES.test(node.getAttribute('role') || ''))) push(t, 'tree', label(node), sign + ' in ' + label(host))
        }
      }
    }
  })
  function messageIds(field) {   // both relations can name the message; either may be absent
    return ((field.getAttribute('aria-describedby') || '') + ' ' + (field.getAttribute('aria-errormessage') || '')).split(/\s+/).filter(Boolean)
  }
  const config = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: STATE }
  function watch(root) { if (!watched.has(root)) { watched.add(root); observer.observe(root, config) } }
  function scan(node) {
    if (node.nodeType !== 1) return
    if (node.shadowRoot) { watch(node.shadowRoot); node.shadowRoot.querySelectorAll('*').forEach(scan) }
    node.querySelectorAll?.('*').forEach(el => { if (el.shadowRoot) scan(el) })
  }
  watch(document)
  const scanAll = () => document.documentElement && scan(document.documentElement)
  if (document.readyState === 'loading') listen(document, 'DOMContentLoaded', scanAll); else scanAll()
  cleanups.push(() => observer.disconnect())

  const types = PerformanceObserver.supportedEntryTypes || []
  const observe = (type, fn, extra) => {
    if (!types.includes(type)) return
    const po = new PerformanceObserver(list => list.getEntries().forEach(fn))
    po.observe({ type, buffered: false, ...extra })
    cleanups.push(() => po.disconnect())
  }
  observe('resource', e => {
    if (!/^(fetch|xmlhttprequest|beacon)$/.test(e.initiatorType)) return
    push(e.startTime - t0, 'network', url(e.name), e.initiatorType + (e.responseStatus ? ' ' + e.responseStatus : '') + ' done +' + Math.round(e.duration) + ' ms')
  })
  observe('mark', e => push(e.startTime - t0, 'mark', e.name, 'performance.mark'))
  const slow = new Map()
  observe('event', e => {
    if (!e.interactionId || e.duration < 100) return
    const seen = slow.get(e.interactionId)
    if (seen) { if (e.duration > seen.ms) { seen.ms = e.duration; seen.entry.detail = 'input to next paint ' + Math.round(e.duration) + ' ms (' + e.name + ')' } return }
    const entry = { t: Math.round(e.startTime - t0), kind: 'slow', target: 'interaction', detail: 'input to next paint ' + Math.round(e.duration) + ' ms (' + e.name + ')' }
    slow.set(e.interactionId, { ms: e.duration, entry })
    entries.push(entry)
  }, { durationThreshold: 100 })
  // Every layout shift is kept, including those within 500 ms of input that Core Web Vitals ignores:
  // a row that jumps right after a click is exactly the defect this skill looks for.
  observe('layout-shift', e => {
    if (e.value < 0.001) return
    const sources = (e.sources || []).filter(x => x.node && x.node.nodeType === 1).slice(0, 5).map(x => ({
      target: label(x.node),
      dx: Math.round(x.currentRect.x - x.previousRect.x), dy: Math.round(x.currentRect.y - x.previousRect.y),
      dw: Math.round(x.currentRect.width - x.previousRect.width), dh: Math.round(x.currentRect.height - x.previousRect.height)
    }))
    const moved = sources.map(x => x.target + ' ' + x.dx + ',' + x.dy + ' px').join('; ')
    entries.push({ t: Math.round(e.startTime - t0), kind: 'shift', target: sources[0]?.target ?? 'layout',
      detail: (e.hadRecentInput ? 'after input ' : 'unexpected ') + e.value.toFixed(3) + (moved ? ': ' + moved : ''),
      value: e.value, afterInput: e.hadRecentInput, sources })
  })

  window.flowTrace = {
    entries,
    mark(name) { push(now(), 'mark', String(name), 'note') },
    clear() { entries.length = 0 },
    stop() { stopped = true; cleanups.splice(0).forEach(fn => fn()) },
    summary(kinds) {
      return entries.slice().sort((a, b) => a.t - b.t)
        .filter(e => !kinds || kinds.includes(e.kind))
        .map(e => String(e.t).padStart(6) + ' ms  ' + e.kind.padEnd(9) + e.target + '  ' + e.detail).join('\n')
    }
  }
})()
