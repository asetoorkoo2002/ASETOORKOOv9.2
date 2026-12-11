const CACHE = 'asetoorkoo-9.2-final-shell-v1';
const CORE = ['./','./index.html','./manifest.webmanifest','./messaging-center.js','./pwa-register.js','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => {
    if (res.ok && (req.destination === 'script' || req.destination === 'style' || req.destination === 'document' || req.destination === 'image')) {
      const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy));
    }
    return res;
  }).catch(() => caches.match('./index.html'))));
});