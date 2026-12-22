const CACHE_PREFIX = 'cvc-execution-academy-'
const CACHE_NAME = `${CACHE_PREFIX}v1-0-1`
const BASE = self.registration.scope

const localUrl = path => new URL(path, BASE).href
const isLocal = url => new URL(url).origin === self.location.origin

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    const indexUrl = localUrl('index.html')
    const response = await fetch(indexUrl)
    if (!response.ok) throw new Error(`Impossible de précacher index.html : ${response.status}`)
    const html = await response.clone().text()
    await cache.put(indexUrl, response)
    const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]).filter(path => !path.startsWith('data:') && !path.startsWith('#')).map(path => localUrl(path)).filter(isLocal)
    const core = [BASE, localUrl('manifest.webmanifest'), localUrl('icon.svg'), localUrl('icon-192.png'), localUrl('icon-512.png'), ...assets, ...Array.from({ length: 6 }, (_, index) => localUrl(`schematics/CASE-0${index + 1}.svg`))]
    await Promise.all([...new Set(core)].map(url => cache.add(url)))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (!isLocal(url.href)) return
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME)
          await cache.put(localUrl('index.html'), response.clone())
        }
        return response
      } catch {
        return (await caches.match(localUrl('index.html'))) ?? Response.error()
      }
    })())
    return
  }
  event.respondWith((async () => {
    const cached = await caches.match(request)
    if (cached) return cached
    try {
      const response = await fetch(request)
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME)
        await cache.put(request, response.clone())
      }
      return response
    } catch {
      return cached ?? Response.error()
    }
  })())
})
