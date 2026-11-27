'use strict';
/* =========================================================
   Service worker – gør Mit Eventyr til en web-app, der virker offline.
   Appens egne filer: netværk først (så opdateringer kommer med det samme),
   og den gemte kopi bruges, når der ikke er internet.
   Skrifttyper fra Google: gemt kopi først (de ændrer sig ikke).
   Hæv VERSION, når filer tilføjes eller fjernes fra CORE.
   ========================================================= */

const VERSION = 'v2';
const CACHE = 'mit-eventyr-app-' + VERSION;
const FONT_CACHE = 'mit-eventyr-fonts';
const NET_TIMEOUT = 4000;
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/avatar.js', 'js/app.js', 'js/games.js', 'js/coloring.js', 'js/routine.js', 'js/transit.js', 'js/calm.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('mit-eventyr-app-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(networkFirst(req));
  else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(cacheFirst(req));
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(r => { clearTimeout(t); resolve(r); }, err => { clearTimeout(t); reject(err); });
  });
}

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await withTimeout(fetch(req), NET_TIMEOUT);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = (await cache.match(req, { ignoreSearch: true }))
      || (req.mode === 'navigate' ? await cache.match('index.html') : null);
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(FONT_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
  return res;
}
