// Hält die App offline verfügbar. Die Kennung setzt tools/build.mjs aus dem Inhalt, neue Fassung = neuer Speicher.
const PREFIX = 'wuerfelwerk-', CACHE = PREFIX + '9f9461d517';
const FILES = ['./', './index.html', './manifest.webmanifest', './andika-regular.woff2', './andika-bold.woff2', './icon-192.png', './icon-512.png', './icon-maskable.png', './apple-touch-icon.png', './bastelboegen.pdf'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // nur eigene alte Speicher löschen: unter derselben Adresse können andere Apps liegen
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Erst aus dem Speicher (schnell, offline), sonst aus dem Netz und dabei merken
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const home = e.request.mode === 'navigate' && await c.match('./');
      if (home) return home;
      throw err;
    }
  }));
});
