// Offline mode: networks drop often, so the app and the last account data the phone saw stay usable without one.
// Built files (hashed names, never change) and fonts: cache first. The page and /api/state: network first, cache when offline.
// Other /api calls (answer sheets, changes) are never cached: changes need the server, and sheets are private.
const SHELL = 'shikhi-shell-v2', STATE = 'shikhi-state' // STATE is deleted on sign-out (api.js)
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('shikhi-shell-') && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim())))

const fresh = async (req, name) => {
  try {
    const res = await fetch(req)
    if (res.ok) (await caches.open(name)).put(req, res.clone())
    return res
  } catch (e) {
    const hit = await caches.match(req, { cacheName: name }) ?? (req.mode === 'navigate' ? await caches.match('/', { cacheName: name }) : undefined)
    if (hit) return hit
    throw e
  }
}
const kept = async (req) => (await caches.match(req)) ?? fresh(req, SHELL)

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url)
  if (req.method !== 'GET') return
  if (url.origin === location.origin && url.pathname === '/api/state') return e.respondWith(fresh(req, STATE))
  if (url.origin === location.origin && url.pathname.startsWith('/api/')) return
  if (url.pathname === '/api-docs.html' || url.pathname === '/openapi.json') return // API docs: always from the network
  if (req.mode === 'navigate') return e.respondWith(fresh(new Request('/'), SHELL)) // one page app: every route is index.html
  if ((url.origin === location.origin && url.pathname.startsWith('/assets/')) || /fonts\.(googleapis|gstatic)\.com$/.test(url.host)) e.respondWith(kept(req))
})
