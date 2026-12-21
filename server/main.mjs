// Production: node server/main.mjs  (after npm run build). Serves the built app and /api on one port.
// SHIKHI_DEMO=1 turns on one-tap sample sign-in. SHIKHI_ADMIN_PHONES=017…,018… makes those phones Shikhi staff when they register.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.mjs'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.wasm': 'application/wasm' }
const app = createApp({ demo: process.env.SHIKHI_DEMO === '1', secure: process.env.SHIKHI_HTTPS === '1' })
setInterval(() => app.sweep().catch(console.error), 3600000).unref()

createServer(async (req, res) => {
  if (req.url.startsWith('/api/')) return app.handle(req, res)
  const file = normalize(join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname)))
  if (!file.startsWith(dist + sep) && file !== dist) { res.writeHead(403); return res.end() }
  try {
    const body = await readFile(file.endsWith(sep) || !extname(file) ? join(dist, 'index.html') : file)
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'text/html; charset=utf-8' }); res.end(body)
  } catch { res.writeHead(404); res.end('Not found') }
}).listen(Number(process.env.PORT ?? 8787), () => console.log(`Shikhi on http://localhost:${process.env.PORT ?? 8787}`))
