import http from 'node:http'
import { watch } from 'node:fs'
import { copyFile, mkdir, readFile, realpath, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const template = fileURLToPath(new URL('../assets/workbench/', import.meta.url))
const types = new Map([
  ['index.html', 'text/html'], ['workbench.css', 'text/css'],
  ['state.mjs', 'text/javascript'], ['app.mjs', 'text/javascript']
])

async function sources(directory) {
  const root = await realpath(directory)
  const result = new Map()
  for (const name of types.keys()) {
    const file = await realpath(path.join(root, name))
    if (path.dirname(file) !== root || !(await stat(file)).isFile()) throw Error('Expected a workbench source: ' + name)
    result.set(name, file)
  }
  return result
}

async function createSketch(destination) {
  const files = await sources(template)
  await mkdir(destination) // Exclusive: never replace a working sketch.
  for (const [name, source] of files) await copyFile(source, path.join(destination, name))
}

async function exportSketch(directory, destination) {
  const files = await sources(directory)
  const get = name => readFile(files.get(name), 'utf8')
  const [html, css, model, app] = await Promise.all(['index.html', 'workbench.css', 'state.mjs', 'app.mjs'].map(get))
  const stateImport = "import * as scenes from './state.mjs'"
  const cssLink = '<link rel="stylesheet" href="workbench.css">'
  const appLink = '<script type="module" src="app.mjs"></script>'
  if (!app.includes(stateImport) || !html.includes(cssLink) || !html.includes(appLink)) {
    throw Error('Offline export expects the starter stylesheet, module tag and state import. Use serve for a custom module graph.')
  }
  const names = [...model.matchAll(/^export (?:async\s+)?(?:function\*?|const|let|class)\s+(\w+)/gm)].map(match => match[1])
  const inline = 'const scenes = (() => {\n' + model.replace(/^export /gm, '') + '\nreturn { ' + names.join(', ') + ' };\n})();'
  const js = app.replace(stateImport, () => inline).replace(/<\/script/gi, '<\\/script')
  const combined = html.replace(cssLink, () => '<style>\n' + css + '\n</style>')
    .replace(appLink, () => '<script type="module">\n' + js + '\n</script>')
  await writeFile(destination, combined, { flag:'wx' })
}

export async function startServer(directory, port = 0) {
  const files = await sources(directory)
  const clients = new Set()
  const server = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, 'http://127.0.0.1').pathname
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, {Allow:'GET, HEAD'}).end()
        return
      }
      if (pathname === '/__changes' && req.method === 'GET') {
        res.writeHead(200, {'Content-Type':'text/event-stream', 'Cache-Control':'no-store'})
        res.write(': connected\n\n')
        clients.add(res)
        res.on('close', () => clients.delete(res))
        return
      }
      const name = pathname === '/' ? 'index.html' : pathname.slice(1)
      if (!files.has(name)) { res.writeHead(404).end(); return }
      const actual = await realpath(files.get(name))
      if (actual !== files.get(name)) { res.writeHead(404).end(); return }
      let data = await readFile(actual, 'utf8')
      if (name === 'index.html') data = data.replace(/<html\b/i,'<html data-live="true"')
      res.writeHead(200, {'Content-Type':types.get(name) + '; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(req.method === 'HEAD' ? '' : data)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', resolve)
  })
  let timer
  const watcher = watch(directory, (_event, name) => {
    if (!types.has(String(name))) return
    clearTimeout(timer)
    timer = setTimeout(() => {
      for (const client of clients) client.write('data: reload\n\n')
    }, 100)
  })
  return {
    url: 'http://127.0.0.1:' + server.address().port + '/',
    close: async () => {
      watcher.close()
      clearTimeout(timer)
      for (const res of clients) res.end()
      await new Promise(resolve => {
        server.close(resolve)
        server.closeAllConnections()
      })
    }
  }
}

async function main(args) {
  const [command, ...rest] = args
  if (command === 'create' && rest.length === 1) {
    await createSketch(path.resolve(rest[0]))
    console.log('Editable sketch: ' + path.resolve(rest[0]))
  } else if (command === 'export' && rest.length === 2) {
    await exportSketch(path.resolve(rest[0]), path.resolve(rest[1]))
    console.log('Offline preview: ' + path.resolve(rest[1]))
  } else if (command === 'serve') {
    let directory = template
    let port = 0
    let dirSet = false
    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === '--port') {
        const value = rest[++i]
        if (!/^\d+$/.test(value ?? '') || Number(value) > 65535) throw Error('Use a port from 0 through 65535.')
        port = Number(value)
      } else if (!dirSet && !rest[i].startsWith('--')) {
        directory = path.resolve(rest[i])
        dirSet = true
      } else throw Error('Unexpected argument: ' + rest[i])
    }
    const server = await startServer(directory, port)
    console.log('Scene workbench: ' + server.url)
    const stop = () => { server.close().then(() => process.exit(0)) }
    process.once('SIGINT', stop)
    process.once('SIGTERM', stop)
  } else {
    throw Error('Use create <new-directory>, serve [directory] [--port N], or export <directory> <new.html>.')
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1 })
}
