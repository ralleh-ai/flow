export const moments = [
  { id: 'shortcuts-open', name: 'Shortcuts open', width: 1240, height: 720, query: '?shortcuts=open', open: true },
  { id: 'light-mobile', name: 'Light mobile', width: 410, height: 800, query: '?theme=light', open: false },
]

export const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character])

export function sketch({ name, width, height, open }) {
  const dark = width > 500
  const [canvas, surface, panel, edge, ink, quiet, accent] = dark
    ? ['#0c1013', '#141b20', '#11171b', '#2d3a40', '#eef3ef', '#99aba8', '#ffbd82']
    : ['#eeeae1', '#fffdf7', '#f6f2e9', '#d6ccbd', '#251e18', '#665b52', '#963d10']
  const parts = []
  const box = (x, y, w, h, fill, stroke = fill, rx = 0) => parts.push(
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" rx="${rx}"/>`)
  const line = (x1, y1, x2, y2, color = edge) => parts.push(
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}"/>`)
  const circle = (cx, cy, r, fill, stroke = fill) => parts.push(
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}"/>`)
  const text = (x, y, label, size = 14, fill = ink, weight = 400) => parts.push(
    `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}">${escape(label)}</text>`)
  const x = dark ? 50 : 16
  const y = dark ? 49 : 18
  const w = width - x * 2
  box(0, 0, width, height, canvas)
  box(x, y, w, dark ? 622 : 764, surface, edge, 16)
  box(x + 22, y + 23, 44, 44, panel, edge, 10)
  text(x + 34, y + 53, 'V', 20, accent, 700)
  text(x + 80, y + 42, 'Vector', 25, ink, 700)
  text(x + 80, y + 62, 'Voice desk', 13, quiet)
  box(x + w - 125, y + 24, 103, 39, panel, open ? accent : edge, 7)
  text(x + w - 112, y + 48, 'Shortcuts', 14, open ? accent : ink, 700)
  line(x, y + 90, x + w, y + 90)

  const voiceX = x + 23
  const voiceY = y + 120
  text(voiceX, voiceY, 'Voice monitor', 16, ink, 700)
  const signalX = dark ? voiceX + 117 : width - 95
  const signalY = voiceY + (dark ? 135 : 40)
  for (const radius of (dark ? [92, 74, 49] : [31, 23, 15])) circle(signalX, signalY, radius, 'none', edge)
  line(signalX - (dark ? 95 : 33), signalY, signalX + (dark ? 95 : 33), signalY, accent)
  circle(signalX, signalY, 3, accent)
  text(voiceX, voiceY + (dark ? 244 : 29), 'Ready  ·  Mic muted', 13, accent)
  if (dark) line(x + 284, y + 90, x + 284, y + 621)

  const chatX = dark ? x + 308 : voiceX
  const chatY = dark ? voiceY : voiceY + 114
  const chatW = dark ? 492 : w - 46
  text(chatX, chatY, 'Press proof review', 16, ink, 700)
  text(chatX, chatY + 22, '14:00 / Northline Press', 12, quiet)
  box(chatX, chatY + 42, chatW, 61, panel, edge, 8)
  text(chatX + 13, chatY + 63, 'You · 10:14', 12, quiet)
  text(chatX + 13, chatY + 86, 'What do I need from Maya at two?')
  box(chatX, chatY + 116, chatW, 141, panel, edge, 8)
  text(chatX + 13, chatY + 140, 'Vector · 10:14', 12, quiet)
  text(chatX + 13, chatY + 164, "Get Maya's stock approval.", 15, accent, 700)
  text(chatX + 13, chatY + 190, '10 min   Compare cover proofs', 13)
  text(chatX + 13, chatY + 213, '10 min   Record the stock preference', 13)
  text(chatX + 13, chatY + 236, '  5 min   Get Maya’s sign-off', 13)
  box(chatX, chatY + (dark ? 433 : 271), chatW, 42, panel, edge, 8)
  text(chatX + 13, chatY + (dark ? 459 : 297), 'Ask about the proof…', 13, quiet)

  const railX = dark ? x + 844 : voiceX
  const railY = dark ? voiceY : chatY + 346
  text(railX, railY, 'Call prep', 16, ink, 700)
  text(railX, railY + 24, 'Proof review  2:00 PM  ·  1 / 3 done', 13, quiet)
  text(railX, railY + (dark ? 281 : 63), 'Call notes', 16, ink, 700)
  text(railX, railY + (dark ? 306 : 85), 'Maya prefers the warmer stock.', 13, quiet)
  text(railX, railY + (dark ? 386 : 120), 'Contacts', 16, ink, 700)
  text(railX, railY + (dark ? 412 : 142), 'Maya Chen  ·  Jordan Reyes', 13, quiet)
  if (open) {
    const popX = x + w - 294
    const popY = y + 77
    box(popX, popY, 272, 232, panel, accent, 10)
    text(popX + 17, popY + 29, 'Shortcuts', 16, ink, 700)
    const labels = ['Check my calendar', 'Summarize notes', 'Make a checklist']
    labels.forEach((label, index) => {
      const row = popY + 43 + index * 48
      box(popX + 14, row, 244, 39, surface, edge, 6)
      text(popX + 28, row + 24, label, 14)
    })
    text(popX + 114, popY + 212, '1 / 2', 12, quiet)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Segoe UI, sans-serif" role="img"><title>${escape(name)}</title>${parts.join('')}</svg>`
}
