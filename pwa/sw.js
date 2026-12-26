// Service worker: lets the system open without internet.
// The build fills in __VERSION__ and __FILES__ (see vite.config.js).
// It only stores the app's own files and fonts. Database records are kept by
// src/offline/savedCopy.js, and database requests are never touched here.
const APP_CACHE = 'kb-app-__VERSION__'
const FONT_CACHE = 'kb-fonts'
const APP_FILES = __FILES__
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE)
    await cache.addAll(APP_FILES.map(url => new Request(url, { cache: 'reload' })))
    await saveFonts().catch(() => {}) // nice to have: the system font is used without them
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('kb-app-') && name !== APP_CACHE) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(fontFile(request))
  } else if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') event.respondWith(openPage(request))
    else if (APP_FILES.includes(url.pathname)) event.respondWith(appFile(request, url.pathname))
  }
})

// Newest version when there is internet, the stored one when there is none or it is too slow.
async function openPage(request) {
  const stored = await (await caches.open(APP_CACHE)).match('/index.html')
  try {
    const response = await fetch(request, stored ? { signal: AbortSignal.timeout(4000) } : undefined)
    return response.status >= 500 && stored ? stored : response
  } catch (err) {
    if (stored) return stored
    throw err
  }
}

async function appFile(request, path) {
  return (await (await caches.open(APP_CACHE)).match(path)) || fetch(request)
}

async function fontFile(request) {
  const cache = await caches.open(FONT_CACHE)
  const stored = await cache.match(request.url)
  if (stored) return stored
  const response = await fetch(request.url, { mode: 'cors', credentials: 'omit' })
  if (response.ok) await cache.put(request.url, response.clone())
  return response
}

// Stores the fonts index.html uses, Latin letters and the peso sign only.
async function saveFonts() {
  const page = await (await (await caches.open(APP_CACHE)).match('/index.html')).text()
  const link = page.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)
  if (!link) return
  const css = await (await fontFile(new Request(link[0].replace(/&amp;/g, '&')))).clone().text()
  const files = [...css.matchAll(/\/\* latin(?:-ext)? \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m => m[1])
  await Promise.all([...new Set(files)].map(url => fontFile(new Request(url))))
}
