/* =========================================================
   COZY MD VINYL — Lightweight Service Worker (sw.js)
   Caches app shell & custom PNG assets for instant PWA load
   ========================================================= */

const CACHE_NAME = 'cozy-md-vinyl-v3';
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './bright-vinyl.png',
  './sleek-tonearm.png',
  './vinyl-pink.png',
  './vinyl-mint.png',
  './vinyl-sunset.png',
  './vinyl-berry.png',
  './claw-clip.png',
  './1798658303867.png',
  './1798690935923.png',
  './1798658321358.png',
  './1798691636116.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL).catch((err) => {
        console.warn('[SW] Some assets failed to precache:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never cache external audio streams, YouTube embeds, or Audius API calls
  if (url.origin !== self.location.origin) {
    return;
  }

  // Network-first for HTML/JS/CSS so updates arrive promptly; cache fallback offline
  if (req.mode === 'navigate' || /\.(html|css|js|json)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for custom vinyl, tonearm, and claw-clip PNG assets
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
