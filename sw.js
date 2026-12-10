const CACHE = 'scottm-shell-v03-fixed';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS.map(
        url => new Request(url, {cache: 'reload'})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k =>
        k.startsWith('scottm-shell-') &&
        k !== CACHE &&
        k !== 'scottm-shell-v03'
      ).map(k => caches.delete(k)))
    ).then(async () => {
      const fresh = await caches.open(CACHE);
      const compatible = await caches.open('scottm-shell-v03');
      for (const request of await fresh.keys()) {
        await compatible.put(request, await fresh.match(request));
      }
      await self.clients.claim();
    })
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' ||
      new URL(e.request.url).origin !== self.location.origin) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.open(CACHE).then(c => c.match('./index.html'))
      )
    );
    return;
  }

  e.respondWith(
    caches.open(CACHE).then(async c =>
      await c.match(e.request) || fetch(e.request)
    )
  );
});
