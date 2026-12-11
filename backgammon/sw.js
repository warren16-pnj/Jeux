// Mettre à jour ce numéro à chaque nouvelle version du jeu.
const CACHE = 'backgammon-v6';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png','./icon-192.png','./icon-512.png', './engine.wasm', './wasm_exec.js', './engine-worker.js'];

// Installation : on télécharge des copies fraîches (sans passer par le cache du navigateur).
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // La page du jeu : réseau d'abord (toujours la dernière version), copie en mémoire si hors ligne.
  if (req.mode === 'navigate' || (url.origin === location.origin && url.pathname.endsWith('.html'))) {
    e.respondWith((async () => {
      try {
        // Si le réseau met plus de 4 secondes (mauvaise connexion), on ouvre la copie en mémoire.
        const res = await Promise.race([
          fetch(req, { cache: 'no-cache' }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('lent')), 4000))
        ]);
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); }
        return res;
      } catch (_) {
        return (await caches.match('./index.html', { ignoreSearch: true })) || fetch(req);
      }
    })());
    return;
  }
  // Le reste (icônes, polices) : copie en mémoire d'abord.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (url.origin === location.origin || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com')) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => Response.error()))
  );
});
