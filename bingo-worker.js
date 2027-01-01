const cacheName = 'bingo-buddy-shell-v1'
const home = new URL('/', self.location.origin).href

// Only cache the shell and static sample previews, never photos or game data.
const previews = new URL('/layouts-v181.js', home).href
async function loadPreviews() {
  const cache = await caches.open(cacheName)
  const saved = await cache.match(previews)
  if (saved) return saved
  const response = await fetch(previews)
  if (response.ok && response.headers.get('X-Bingo-App') === '1') {
    await cache.put(previews, response.clone()).catch(() => {})
  }
  return response
}
async function loadApp(firstLoad = false) {
  const response = await fetch(home, {cache:firstLoad ? 'force-cache' : 'no-cache', signal:AbortSignal.timeout(5000)})
  if (!response.ok || response.headers.get('X-Bingo-App') !== '1') throw Error('App unavailable')
  try {
    const cache = await caches.open(cacheName)
    const tag = response.headers.get('etag')
    const saved = tag && await cache.match(home)
    if (!saved || saved.headers.get('etag') !== tag) await cache.put(home, response.clone())
  } catch { /* Browsing can still continue when storage is full. */ }
  return response
}
self.addEventListener('install', event => {
  event.waitUntil(loadApp(true).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim())
  event.waitUntil(loadPreviews().catch(() => {}))
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method === 'GET' && request.url === previews) {
    event.respondWith(loadPreviews().catch(() => fetch(request)))
    return
  }
  if (request.mode !== 'navigate' || request.method !== 'GET' || request.url !== home) return
  event.respondWith(loadApp().catch(async () => {
    const saved = await (await caches.open(cacheName)).match(home)
    return saved || fetch(request)
  }))
})
