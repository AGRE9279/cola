// Garde l'appli dans le téléphone pour qu'elle s'ouvre sans réseau.
const V = 'cola-v2';
const FICHIERS = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icone.svg', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.includes('/rest/')) return;
  if (u.origin === location.origin) {
    // Réseau d'abord (mises à jour), copie gardée si pas de réseau
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  } else if (u.host.includes('fonts.') || u.host === 'cdnjs.cloudflare.com') {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(x => {
      const c = x.clone(); caches.open(V).then(k => k.put(e.request, c)); return x;
    })));
  }
});
