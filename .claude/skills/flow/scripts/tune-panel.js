/* Tune panel: live sliders for feel constants in a prototype, so people judge timing by feel.
 * Declare constants as CSS custom properties prefixed --tune- on :root in the prototype, e.g.
 *   :root { --tune-coyote: 150ms; --tune-drag-threshold: 6px; --tune-settle: 200ms; --tune-shake: 6px }
 * and read them in code with  getComputedStyle(document.documentElement).getPropertyValue('--tune-coyote').
 * Inject from outside (Playwright addInitScript, a browser tool, or the DevTools console). It adds one
 * panel inside its own shadow root and changes only the --tune- properties. Alt+T hides or shows it.
 * "Copy CSS" copies the chosen values so they can be written back into the design.
 * Intended for prototypes outside the user's project, not for production pages.
 */
(() => {
  if (window.tunePanel) return   // injected twice: keep the first panel
  window.tunePanel = true
  function constants() {
    const found = new Map()
    for (const sheet of document.styleSheets) {
      let rules
      try { rules = sheet.cssRules } catch { continue }
      for (const rule of rules) {
        if (rule.selectorText !== ':root' || !rule.style) continue
        for (const name of rule.style) if (name.startsWith('--tune-')) found.set(name, rule.style.getPropertyValue(name).trim())
      }
    }
    return found
  }
  function build() {
    const values = constants()
    const host = document.createElement('div')
    host.setAttribute('data-tune-panel', '')
    const root = host.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>
      :host { all: initial; position: fixed; inset: auto 12px 12px auto; z-index: 2147483647; font: 12px/1.4 system-ui, sans-serif }
      section { background: #111c; color: #fff; padding: 10px 12px; border-radius: 8px; min-width: 240px; backdrop-filter: blur(6px) }
      label { display: grid; grid-template-columns: 1fr 64px; gap: 2px 8px; margin: 6px 0 }
      input { grid-column: 1 / -1; width: 100% }
      output { text-align: right; font-variant-numeric: tabular-nums }
      button { font: inherit; margin-top: 6px }
    </style><section role="region" aria-label="Tune panel"><strong>Tune</strong> <small>Alt+T</small><div></div><button type="button">Copy CSS</button></section>`
    const list = root.querySelector('div')
    if (!values.size) list.textContent = 'No --tune- properties on :root.'
    for (const [name, initial] of values) {
      const m = /^(-?[\d.]+)([a-z%]*)$/i.exec(initial)
      if (!m) continue
      const start = Number(m[1]), unit = m[2]
      const max = start === 0 ? (unit === 'ms' ? 1000 : 1) : Math.abs(start) * 4
      const step = unit === 'ms' ? 10 : max <= 2 ? 0.01 : 1
      const row = document.createElement('label')
      row.innerHTML = `<span></span><output></output><input type="range">`
      row.querySelector('span').textContent = name.slice(7)
      const input = row.querySelector('input'), out = row.querySelector('output')
      Object.assign(input, { min: Math.min(0, start), max, step, value: start })
      input.setAttribute('aria-label', name)
      const apply = () => { const v = input.value + unit; out.textContent = v; document.documentElement.style.setProperty(name, v) }
      input.addEventListener('input', apply)
      out.textContent = initial
      list.append(row)
    }
    root.querySelector('button').addEventListener('click', () => {
      const css = ':root {\n' + [...list.querySelectorAll('input')].map(i => `  ${i.getAttribute('aria-label')}: ${getComputedStyle(document.documentElement).getPropertyValue(i.getAttribute('aria-label')).trim()};`).join('\n') + '\n}'
      navigator.clipboard?.writeText(css).catch(() => {})
      console.log(css)
    })
    document.body.append(host)
    addEventListener('keydown', e => { if (e.altKey && e.code === 'KeyT') host.hidden = !host.hidden })
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', build); else build()
})()
