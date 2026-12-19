// Cache sederhana: halaman yang sudah dibuka bisa dimainkan lagi tanpa internet.
const C = 'aktivitas-kendaraan-v1';
const CORE = ['./', 'index.html', 'manifest.json', 'img/ikon-192.png', 'img/thumb/sampul.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') { // halaman utama: ambil versi terbaru dulu
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && (new URL(req.url).origin === location.origin || req.url.includes('fonts.g'))) {
      const cp = r.clone(); caches.open(C).then(c => c.put(req, cp));
    }
    return r;
  })));
});
