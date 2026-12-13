/* ============================================================
   Service Worker — Apicarnet (bêta)
   Cache-first pour les assets statiques.
   Notification de mise à jour quand une nouvelle version est dispo.

   ⚠️  À CHAQUE DÉPLOIEMENT : changer CACHE_VERSION ci-dessous
       pour invalider l'ancien cache et déclencher la mise à jour.
   ============================================================ */

const CACHE_VERSION = 'ruchers-vl-beta-v4.7.0';
const CACHE_PREFIX  = 'ruchers-vl-beta-';  // la bêta ne touche jamais aux caches de /app/

// Bibliothèques externes (versions figées dans leur adresse) : gardées d'une version à l'autre
const LIB_CACHE = 'ruchers-vl-beta-libs-v1';
const LIB_HOSTS = [
  'https://www.gstatic.com/firebasejs/',
  'https://cdnjs.cloudflare.com/ajax/libs/',
];

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './fonts/lexend.woff2',
  './fonts/bricolage-grotesque.woff2',
  './icons/logotype.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './js/demo.js',
  './js/firebase-init.js',
  './js/icons.js',
  './js/data.js',
  './js/ui.js',
  './js/journal.js',
  './js/grille.js',
  './js/sanitaire.js',
  './js/ruchers.js',
  './js/dashboard.js',
  './js/carte.js',
  './js/registre.js',
  './js/params-sync.js',
  './js/documents.js',
  './js/mouvements.js',
  './js/firebase-db.js',
  './js/app.js',
  './js/firebase-auth.js',
  './js/admin-conformite.js',
];

/* ---- Installation : mise en cache des assets ---- */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => console.log(`[SW] Cache ${CACHE_VERSION} créé`))
  );
  // Ne pas appeler skipWaiting() ici — on attend que l'utilisateur confirme
});

/* ---- Activation : nettoyage des anciens caches ---- */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_VERSION && k !== LIB_CACHE)
          .map(k => {
            console.log(`[SW] Suppression ancien cache : ${k}`);
            return caches.delete(k);
          })
      ))
      .then(() => self.clients.claim())
  );
});

/* ---- Fetch : cache-first pour les assets locaux ---- */
self.addEventListener('fetch', event => {
  const url = event.request.url;

  // Firebase, Leaflet et les polices : mis en cache au premier chargement,
  // pour que l'appli démarre aussi hors réseau (au rucher).
  if (event.request.method === 'GET' && LIB_HOSTS.some(h => url.startsWith(h))) {
    event.respondWith(
      caches.open(LIB_CACHE).then(cache =>
        cache.match(event.request).then(cached => {
          const network = fetch(event.request).then(response => {
            if (response && (response.ok || response.type === 'opaque')) cache.put(event.request, response.clone());
            return response;
          }).catch(() => cached);
          return cached || network;
        })
      )
    );
    return;
  }

  // Ne pas intercepter Firebase, Google APIs, CDN externes
  // (ces requêtes ont besoin d'aller sur le réseau)
  if (
    url.includes('firebase') ||
    url.includes('googleapis') ||
    url.includes('gstatic.com') ||
    url.includes('firebasestorage') ||
    url.includes('fonts.goog') ||
    url.includes('cdnjs.cloudflare') ||
    url.includes('openstreetmap') ||
    url.includes('tile.osm') ||
    event.request.method !== 'GET'
  ) {
    return; // laisse passer sans intercepter
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      // Cache-first : on retourne le cache si disponible
      if (cached) return cached;

      // Sinon on fetch et on met en cache
      return fetch(event.request)
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_VERSION)
              .then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => {
          // Hors ligne et pas en cache → réponse de fallback
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
    })
  );
});

/* ---- Message SKIP_WAITING : déclenché par le bouton "Mettre à jour" ---- */
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') {
    console.log('[SW] skipWaiting déclenché par l\'utilisateur');
    self.skipWaiting();
  }
});
