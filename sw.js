// Masram Gondi Learning - offline service worker
// Bump VERSION whenever any app file changes so devices pick up the update.
const VERSION = 'v17';
const CACHE = 'gondi-learn-' + VERSION;

// Needed for the app to start: if any of these fails to download, the install is retried later.
const CORE = [
  './', 'index.html', 'i18n.js', 'learn.js', 'cloud.js', 'story.js', 'firebase-config.js', 'theme.css', 'manifest.webmanifest',
  'gondi_dictionary_converted.json', 'MasaramGondi.ttf',
  'fonts/masaram-gondi-400.woff2', 'fonts/devanagari-400.woff2', 'fonts/devanagari-600.woff2',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'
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
      .then(keys => Promise.all(keys.filter(k => k.startsWith('gondi-learn-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network request that gives up after `ms` so a weak connection never blocks the app.
const timed = (req, ms) => new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('timeout')), ms);
  fetch(req).then(r => { clearTimeout(t); resolve(r); }, err => { clearTimeout(t); reject(err); });
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // Firebase etc. go straight to the network

  // Opening the app: fresh page when the network is quick, the saved page when offline or slow.
  if (req.mode === 'navigate') {
    e.respondWith(
      timed(req, 3000).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); }
        return res;
      }).catch(() => caches.match('index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // Everything else: saved copy first, then the network (and remember it).
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })).catch(() => new Response('Offline', { status: 503, statusText: 'Offline' }))
  );
});
