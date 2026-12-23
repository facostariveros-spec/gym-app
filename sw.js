const CACHE_NAME = 'rutina-gym-v9-dashboard';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './health-data.js',
  './cardio.js',
  './dashboard-data.js',
  './cloud-sync.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first strategy: siempre trae la versión más reciente cuando hay
// internet, y solo cae a la caché (offline) si la red falla.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // La API del worker nunca se cachea: siempre datos frescos (y lleva el token).
  if (new URL(event.request.url).pathname.startsWith('/api/')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
