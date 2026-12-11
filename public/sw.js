// Offline: the whole book and the app are kept on the device, so it opens on a plane.
// Pages: network first, device copy when there is no network. Everything else: device copy first, refreshed behind.
const CACHE = 'tanya-v1'
const BOOK = ['./', 'cover.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'data/la.json', 'data/sy.json', 'data/it.json', 'data/ik.json', 'data/ka.json']

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE)
    await c.addAll(BOOK)
    const html = await (await c.match('./')).text()
    const assets = [...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)].map((m) => m[1])
    const fonts = [...html.matchAll(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))
    await c.addAll(assets)
    for (const f of fonts) {
      try {
        const r = await fetch(f); await c.put(f, r.clone())
        const files = [...(await r.text()).matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1])
        await Promise.all(files.map((u) => fetch(u).then((x) => c.put(u, x)).catch(() => {})))
      } catch { /* fonts are a nicety: the system font takes over */ }
    }
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k)
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url)
  if (req.method !== 'GET') return
  const mine = url.origin === self.location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)
  if (!mine && !font) return // cloud and AI calls always go to the network
  e.respondWith((async () => {
    const c = await caches.open(CACHE)
    if (req.mode === 'navigate') {
      try { const r = await fetch(req); if (r.ok) void c.put('./', r.clone()); return r } catch { return (await c.match('./')) ?? Response.error() }
    }
    const hit = await c.match(req, { ignoreSearch: mine, ignoreVary: true })
    const net = fetch(req).then((r) => { if (r.ok) void c.put(req, r.clone()); return r })
    if (hit) { net.catch(() => {}); return hit }
    return net
  })())
})
