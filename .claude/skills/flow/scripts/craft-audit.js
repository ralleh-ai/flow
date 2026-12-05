/* Craft audit: measures the finish of a rendered web page. It is read-only and injected from outside the product.
 *   Playwright:  await page.addScriptTag({ path: '<skill>/scripts/craft-audit.js' }); await page.evaluate(() => flowCraft.table())
 *   DevTools:    paste into the console, then  flowCraft.table()
 * It returns findings for:
 *   - controls in one row that have different heights
 *   - stacked rows whose edges almost line up (off by 1 to 12 px)
 *   - browser validation bubbles
 *   - icon buttons with no name or no tooltip
 *   - targets under 24 px, or oversized buttons in list rows
 *   - fields labelled only by a placeholder
 *   - visible status text far from the controls it reports on
 *   - long lists with no paging
 *   - text that is cut off with no way to read it in full
 * It is geometry and markup only. Judge hierarchy, spacing rhythm and copy by eye, against references/craft.md.
 */
(() => {
  const FIELD = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]), select, textarea'
  const ACTION = 'button, [role=button], a[href], input[type=checkbox], input[type=radio], [role=switch], [role=tab], summary'
  const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && !el.closest('[hidden],[inert],[aria-hidden=true]') }
  const box = el => el.getBoundingClientRect()
  const name = el => {
    const id = el.id ? '#' + el.id : ''
    const text = (el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.getAttribute('placeholder') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 32)
    return el.tagName.toLowerCase() + id + (text ? ' "' + text + '"' : '')
  }
  const accessibleName = el => el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map(i => document.getElementById(i)?.textContent ?? '').join(' ').trim() || el.title || el.textContent.trim() || el.labels?.[0]?.textContent.trim() || ''
  const iconOnly = el => el.textContent.replace(/[\s​]/g, '').length <= 1 || (el.querySelector('svg,img,i,[class*=icon]') && el.textContent.trim().length <= 1)
  // A control's touch area: an input inside a label counts the label's box.
  const hitBox = el => { const label = el.matches('input') && el.closest('label'); return box(label && visible(label) ? label : el) }

  function audit() {
    const issues = []
    const add = (severity, check, target, evidence, fix) => issues.push({ severity, check, target, evidence, fix })
    // A field with its own drawn box (a wrapper with a border around a bare input) is measured by that box.
    // The frame of a field is its own box, or a wrapper that draws the box (border or shadow) around exactly one field.
    const drawsBox = el => { const s = getComputedStyle(el); return parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none' }
    const frameOf = el => { const p = el.parentElement; return p && p !== document.body && p.querySelectorAll(FIELD).length === 1 && drawsBox(p) && box(p).height <= 64 ? p : null }
    const frame = el => frameOf(el) ?? el
    const insideFrame = el => { const p = el.parentElement; const f = p && p.querySelector(FIELD); return Boolean(f && frameOf(f) === p) }
    const controls = [...new Set([...document.querySelectorAll(FIELD + ', button, [role=button], fieldset')].filter(visible)
      .filter(el => !(el.matches('button, [role=button]') && insideFrame(el)))
      .map(el => el.matches(FIELD) ? frame(el) : el))]
      .filter(el => !el.closest('li, tr, [role=row], [role=tooltip], [popover]') || el.matches(FIELD))

    // 1. Controls sharing a row have one height.
    const rows = []
    for (const el of controls) {
      const r = box(el), mid = r.top + r.height / 2
      if (r.height > 64) continue
      const row = rows.find(x => Math.abs(x.mid - mid) <= 4 && x.parent === rowParent(el))
      row ? row.items.push(el) : rows.push({ mid, parent: rowParent(el), items: [el] })
    }
    function rowParent(el) { let p = el.parentElement; while (p && p !== document.body && p.getBoundingClientRect().height <= 72) p = p.parentElement; return p }
    for (const row of rows) {
      if (row.items.length < 2) continue
      const heights = row.items.map(el => Math.round(box(el).height))
      if (Math.max(...heights) - Math.min(...heights) > 1)
        add('medium', 'row height', row.items.map(name).join(' · '), 'heights ' + heights.join(' / ') + ' px', 'Give every control in a row one height token (for example 40 px), including buttons, fields and segmented controls.')
    }
    // 2. Stacked rows: edges that almost line up read as a mistake.
    const sorted = rows.slice().sort((a, b) => a.mid - b.mid)
    for (let i = 0; i + 1 < sorted.length; i++) {
      const a = sorted[i], b = sorted[i + 1]
      const gap = Math.min(...b.items.map(el => box(el).top)) - Math.max(...a.items.map(el => box(el).bottom))
      if (gap < 0 || gap > 48) continue
      const edges = row => row.items.flatMap(el => { const r = box(el); return [r.left, r.right] })
      const ea = edges(a), eb = edges(b)
      const near = ea.flatMap(x => eb.filter(y => Math.abs(x - y) > 1.5 && Math.abs(x - y) <= 12 && !eb.some(z => Math.abs(x - z) <= 1.5)).map(y => [x, y]))
      if (near.length) add('medium', 'near-miss alignment', a.items.map(name).join(' · ') + '  ↕  ' + b.items.map(name).join(' · '),
        near.slice(0, 3).map(([x, y]) => Math.round(x) + ' vs ' + Math.round(y) + ' px').join(', '), 'Line the edges up exactly (shared widths, one grid), or offset them clearly. Edges 1–12 px apart look accidental.')
    }
    // 2b. Fields of the same kind share one height across the page.
    const fields = [...document.querySelectorAll(FIELD)].filter(visible).filter(el => !el.matches('textarea, select[multiple]')).map(frame)
    const fieldHeights = [...new Set(fields.map(el => Math.round(box(el).height)))]
    if (fieldHeights.length > 1 && Math.max(...fieldHeights) - Math.min(...fieldHeights) > 1)
      add('medium', 'field heights differ', fields.map(el => name(el) + ' ' + Math.round(box(el).height)).join(' · '), 'heights ' + fieldHeights.join(' / ') + ' px', 'Use one control height for every single-line field and button. Native search and text inputs render at different heights unless you set it.')
    // 3. Browser validation bubbles.
    for (const form of document.forms) {
      if (form.noValidate) continue
      const constrained = [...form.elements].filter(el => el.required || el.pattern || el.min || el.max || el.maxLength > 0 || /^(email|url|number|tel)$/.test(el.type))
      if (constrained.length) add('medium', 'browser validation', name(form), constrained.length + ' constrained field(s) and no novalidate',
        'Add novalidate and show messages inline under the field (aria-invalid, aria-describedby). Focus the first invalid field and keep what was typed.')
    }
    // 4. Icon buttons: a name, and a tooltip for sighted mouse and keyboard users.
    for (const el of [...document.querySelectorAll('button, [role=button], a[href]')].filter(visible).filter(iconOnly)) {
      if (!accessibleName(el)) { add('high', 'icon button without a name', name(el), 'no aria-label, aria-labelledby, title or text', 'Give it an aria-label that says what it does, such as "Delete Draft".'); continue }
      const tip = el.title || el.getAttribute('aria-describedby') || el.dataset.tip || el.dataset.tooltip || el.getAttribute('interestfor')
      if (!tip) add('low', 'icon button without a tooltip', name(el), 'no title, tooltip or description found', 'Show a tooltip on hover and keyboard focus that dismisses with Esc (WCAG 1.4.13), and mention its shortcut. A title attribute alone appears only after a mouse hover delay.')
      else if (el.title && !el.dataset.tip) add('low', 'title-only tooltip', name(el), 'title="' + el.title + '"', 'Title tooltips never appear on keyboard focus or touch. Use a real tooltip, and keep the accessible name.')
    }
    // 5. Target sizes.
    for (const el of [...document.querySelectorAll(ACTION)].filter(visible)) {
      const r = hitBox(el)
      const inline = el.matches('a') && getComputedStyle(el).display === 'inline'
      if (!inline && (r.width < 24 || r.height < 24)) add('high', 'small target', name(el), Math.round(r.width) + ' × ' + Math.round(r.height) + ' px', 'Make the target at least 24 × 24 px (WCAG 2.5.8); 32–44 px is comfortable.')
      if (el.closest('li, tr, [role=row]') && iconOnly(el) && (r.width > 40 || r.height > 40 || parseFloat(getComputedStyle(el).fontSize) > 20))
        add('low', 'oversized row action', name(el), Math.round(r.width) + ' × ' + Math.round(r.height) + ' px', 'Keep row actions quiet: about 32 px, with a 16 px icon in a muted color that strengthens on hover or focus.')
    }
    // 6. Placeholder-only labels in forms with several fields.
    for (const form of document.forms) {
      const fields = [...form.querySelectorAll(FIELD)].filter(visible)
      if (fields.length < 2) continue
      for (const el of fields) if (!el.labels?.length && !el.getAttribute('aria-labelledby') && el.placeholder) add('low', 'placeholder as label', name(el), 'the label disappears when typing starts', 'Use a visible label above or beside the field; keep the placeholder for an example.')
    }
    // 7. Visible status text far from every control.
    const actions = [...document.querySelectorAll(ACTION + ',' + FIELD)].filter(visible)
    for (const el of [...document.querySelectorAll('[role=status],[role=alert],[aria-live]')].filter(visible)) {
      const r = box(el)
      if (r.width <= 2 || r.height <= 2 || !el.textContent.trim()) continue
      const d = Math.min(...actions.map(a => { const q = box(a); return Math.hypot(Math.max(0, q.left - r.right, r.left - q.right), Math.max(0, q.top - r.bottom, r.top - q.bottom)) }))
      const below = r.top > innerHeight
      if (d > 240 || below) add('medium', 'feedback far from the action', name(el), below ? 'starts below the fold' : Math.round(d) + ' px from the nearest control',
        'Show results where the person is looking: at the field, at the row or beside the button. Keep a visually hidden live region for screen readers.')
    }
    // 8. Long lists without paging.
    for (const list of document.querySelectorAll('ul, ol, tbody, [role=list], [role=grid], [role=table]')) {
      const items = [...list.children].filter(visible)
      if (items.length <= 25) continue
      const paged = document.querySelector('nav[aria-label*=pag i], [aria-label*="next page" i], [aria-label*="load more" i], [aria-label*="show more" i]')
      if (!paged && box(list).height > innerHeight) add('low', 'long list without paging', name(list), items.length + ' visible items, ' + Math.round(box(list).height) + ' px tall',
        'Page it with a fixed page size so the region keeps its height, offer Load more with return position, or virtualize. Choose by task.')
    }
    // 9. Cut-off text with no way to read it.
    for (const el of [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.textContent.trim() && visible(e))) {
      if (box(el).width > 4 && el.scrollWidth - el.clientWidth > 1 && getComputedStyle(el).overflow !== 'visible' && !el.title && !el.closest('[data-tip]') && !el.hasAttribute('data-full'))
        add('low', 'cut-off text', name(el), 'shows ' + el.clientWidth + ' of ' + el.scrollWidth + ' px', 'Wrap it, or show the full text on hover and focus.')
    }
    const order = { high: 0, medium: 1, low: 2 }
    return issues.sort((a, b) => order[a.severity] - order[b.severity])
  }
  function table(issues = audit()) {
    if (!issues.length) return 'Craft audit: no findings. Now judge hierarchy, rhythm and copy by eye.'
    return ['| Severity | Check | Target | Evidence | Fix |', '| --- | --- | --- | --- | --- |',
      ...issues.map(i => `| ${i.severity} | ${i.check} | ${i.target.replace(/\|/g, '\\|')} | ${i.evidence} | ${i.fix} |`)].join('\n')
  }
  window.flowCraft = { audit, table }
})()
