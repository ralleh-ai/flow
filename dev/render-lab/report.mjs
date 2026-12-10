import { escape } from './scene.mjs'

const ms = value => value < 0.1 ? '&lt;0.1 ms' : `${value.toFixed(1)} ms`
const findFastest = (results, eligible) => results.filter(result => !result.reason && eligible(result))
  .sort((a, b) => a.median - b.median)[0]

function winner(result, label, missing) {
  return `<div class="winner"><span>${label}</span><strong>${result ? ms(result.median) : 'Unavailable'}</strong><small>${escape(result?.name ?? missing)}</small></div>`
}

function experiment({ moment, results }, index, imageUrl) {
  const sketch = findFastest(results, result => result.type === 'Sketch PNG')
  const exact = findFastest(results, result => result.match)
  const vector = findFastest(results, result => result.format === 'svg')
  const maximum = Math.max(1, ...results.filter(result => !result.reason).map(result => result.median))
  const rows = results.map(result => `<tr>
    <th scope="row">${escape(result.name)}<small>${result.type}${result.match ? ' · baseline match' : ''}</small></th>
    ${result.reason ? `<td colspan="4" class="muted">${escape(result.reason)}</td>` : `
      <td class="with-bar"><span>${ms(result.median)}</span><div aria-hidden="true" class="bar"><i style="width:${100 * result.median / maximum}%"></i></div></td>
      <td>${ms(result.p95)}</td><td>${ms(result.firstMs)}</td>
      <td><a href="${imageUrl(result)}" download="${result.file}">${result.format.toUpperCase()}</a> <small>${(result.bytes / 1024).toFixed(1)} KiB</small></td>`}
  </tr>`).join('')
  const previews = results.filter(result => !result.reason && result.file)
  const initial = exact ?? sketch ?? vector ?? previews[0]
  return `<section class="experiment" id="${moment.id}" ${index ? 'hidden' : ''}>
    <div class="section-head"><h2>${moment.name}</h2><span>${moment.width} × ${moment.height}</span></div>
    <div class="winners">
      ${winner(sketch, 'Fastest chat sketch (PNG)', 'No PNG sketch renderer completed')}
      ${winner(exact, 'Fastest verified live preview', 'A matching browser baseline is required')}
      ${winner(vector, 'Vector sketch export (SVG)', 'No vector export completed')}
    </div>
    <div class="workspace">
      <div class="measurements"><h3>Measurements</h3><div class="table-wrap"><table>
        <thead><tr><th>Renderer</th><th>Median</th><th>P95</th><th>First render*</th><th>Output</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
      </div>
      <div class="preview"><h3>Inspect output</h3>${initial ? `
        <label>Renderer<select>${previews.map(result => `<option value="${result.file}" data-src="${imageUrl(result)}" ${result === initial ? 'selected' : ''}>${escape(result.name)}</option>`).join('')}</select></label>
        <div class="image"><img src="${imageUrl(initial)}" alt="${escape(moment.name)} preview"></div>
        <a class="open-image" href="${imageUrl(initial)}" download="${initial.file}">Download full image</a>` : '<p>No image was produced for this moment.</p>'}</div>
    </div>
  </section>`
}

export function report(data, images) {
  const imageUrl = result => `data:image/${result.format === 'svg' ? 'svg+xml' : 'png'};base64,${images.get(result.file).toString('base64')}`
  const jsonUrl = `data:application/json;base64,${Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64')}`
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flow Render Lab</title><style>
  :root{font:15px/1.5 "Segoe UI",system-ui,sans-serif;color:#172a25;background:#f0f3ed;--line:#cbd5ca;--muted:#52655d;--paper:#fbfcf8;--accent:#1e6652}
  *{box-sizing:border-box} body{margin:0} main{width:min(1420px,100%);margin:auto;padding:clamp(20px,4vw,62px)}
  h1,h2,h3,p{margin:0}h1{font-size:clamp(36px,5vw,64px);letter-spacing:-.055em;line-height:1.05}h2{font-size:25px;letter-spacing:-.03em}h3{font-size:17px}
  header{display:flex;gap:26px;align-items:end;justify-content:space-between;padding-bottom:26px;border-bottom:1px solid var(--line)}
  header p{margin-top:9px;color:var(--muted)}.run{font:12px/1.6 Consolas,monospace;color:var(--muted);text-align:right}
  nav{display:flex;gap:8px;flex-wrap:wrap;margin:24px 0}button,select{font:inherit;color:inherit;background:var(--paper);border:1px solid var(--line);border-radius:5px;padding:7px 12px}button{cursor:pointer}button[aria-pressed="true"]{background:#183f34;color:white;border-color:#183f34}
  a{color:var(--accent);text-underline-offset:3px}button:focus-visible,a:focus-visible,select:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
  .section-head{display:flex;align-items:baseline;gap:14px;margin:0 0 12px}.section-head span,.muted,small{color:var(--muted)}
  .winners{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);background:var(--paper);margin-bottom:20px}
  .winner{padding:16px 18px;display:grid;align-content:start;gap:1px}.winner+.winner{border-left:1px solid var(--line)}.winner strong{font-size:27px;letter-spacing:-.045em;color:var(--accent)}.winner span{font-weight:650}
  .workspace{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:20px}.measurements,.preview{min-width:0;background:var(--paper);border:1px solid var(--line);padding:16px}
  .table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;margin-top:10px;font-variant-numeric:tabular-nums;text-align:left}td,th{padding:9px 6px;border-top:1px solid var(--line);vertical-align:top}thead th{white-space:nowrap;font-size:12px;color:var(--muted)}tbody th{font-size:13px}td{font-size:13px}td:not(.muted){white-space:nowrap}th small{display:block;font-weight:400}.with-bar{min-width:70px}.bar{height:3px;background:#e8eee5;margin:4px 0}.bar i{display:block;min-width:1px;height:100%;background:#35896e}
  .preview label{display:flex;gap:8px;align-items:center;margin:10px 0;font-size:13px}.preview select{min-width:0;max-width:100%}.image{background:#e2e9df;display:grid;place-items:center;min-height:220px;padding:10px}.image img{display:block;width:100%;height:auto;max-height:520px;object-fit:contain}.open-image{display:inline-block;margin-top:9px}
  footer{margin-top:22px;color:var(--muted);max-width:82ch;font-size:13px}footer p+p{margin-top:7px}
  @media(max-width:1050px){.workspace{grid-template-columns:1fr}}@media(max-width:630px){header{align-items:start;flex-direction:column;gap:10px}.run{text-align:left}.winners{grid-template-columns:1fr}.winner+.winner{border-left:0;border-top:1px solid var(--line)}.winner{padding:9px 14px}}
</style></head><body><main>
  <header><div><h1>Flow Render Lab</h1><p>Compare the time and visual output for two named moments from Vector.</p></div>
  <div class="run">${escape(data.runtime)}<br>${data.samples} measured runs per renderer and moment</div></header>
  <nav aria-label="Prototype moment">${data.cases.map(({ moment }, index) => `<button type="button" aria-controls="${moment.id}" aria-pressed="${!index}">${moment.name}</button>`).join('')}</nav>
  ${data.cases.map((entry, index) => experiment(entry, index, imageUrl)).join('')}
  <footer><p>* First render measures desktop Shortcuts open and includes browser launch where applicable. Sharp level 6 runs first and incurs the shared renderer’s first-use cost. Cold browser methods start and close a process per sample. Reused Chromium keeps the process open between samples.</p><p>Timings include generation, capture and transfer back to Node. Dependency loading, artifact writes and chat upload are outside the timer. A live preview qualifies as verified when every measured PNG matches the Chromium idle baseline byte for byte. Sketches are independently drawn from the same moment.</p><p><a href="${jsonUrl}" download="results.json">Download timings and run details</a></p></footer>
</main><script>
  const moments = document.querySelectorAll('nav button');
  for (const button of moments) button.addEventListener('click', () => {
    for (const option of moments) {
      option.setAttribute('aria-pressed', String(option === button));
      document.getElementById(option.getAttribute('aria-controls')).hidden = option !== button;
    }
  });
  for (const select of document.querySelectorAll('.preview select')) select.addEventListener('change', () => {
    const preview = select.closest('.preview');
    const option = select.selectedOptions[0];
    preview.querySelector('img').src = option.dataset.src;
    const download = preview.querySelector('.open-image');
    download.href = option.dataset.src;
    download.download = option.value;
  });
</script></body></html>`
}
