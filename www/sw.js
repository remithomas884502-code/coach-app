/* Service worker : l'appli fonctionne hors ligne (les cartes ont besoin du réseau). */
const V = 'coach-v6';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/data.js', 'js/hero.js', 'js/game.js', 'js/app.js',
  'lib/leaflet/leaflet.js', 'lib/leaflet/leaflet.css',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2', 'fonts/barlow-condensed-latin-800-normal.woff2', 'fonts/fredoka-latin-600-normal.woff2', 'fonts/fredoka-latin-700-normal.woff2', 'lib/capacitor.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) {
    // tuiles de carte : réseau d'abord, copie en cache pour revoir ses parcours hors ligne
    if (u.hostname === 'tile.openstreetmap.org') e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V + '-tiles').then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  // fichiers de l'appli : réseau d'abord (mises à jour), cache si hors ligne
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
