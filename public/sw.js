const CACHE_NAME = 'pokedex-v2';
const DATA_CACHE = 'pokedex-data-v1';
const OFFLINE_URL = '/offline.html';

// Essential resources to precache on install
const PRECACHE_URLS = [
  '/',
  '/offline.html',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

// Data files to cache in background after install
const DATA_URLS = [
  '/data/pokemon-list.json',
  '/data/pokemon-base.json',
  '/data/pokemon-extended.json',
  '/data/evolution-chains.json',
  '/data/pokemon-names-ko.json',
  '/data/pokemon-to-chain.json',
  '/data/type-damage-relations.json',
  '/data/type-matchups.json',
];

// Install: precache essential resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

// Activate: clean old caches, then background-cache data files
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      );
    }).then(() => {
      // Background-cache all data JSON files
      return caches.open(DATA_CACHE).then((cache) => {
        return Promise.allSettled(
          DATA_URLS.map((url) =>
            cache.match(url).then((existing) => {
              if (!existing) return cache.add(url);
            })
          )
        );
      });
    })
  );
  self.clients.claim();
});

// Listen for messages to trigger caching
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CACHE_POKEMON_PAGES') {
    // Cache a batch of Pokemon detail pages in background
    const urls = event.data.urls || [];
    caches.open(CACHE_NAME).then((cache) => {
      urls.forEach((url) => {
        cache.match(url).then((existing) => {
          if (!existing) {
            fetch(url).then((res) => {
              if (res.ok) cache.put(url, res);
            }).catch(() => {});
          }
        });
      });
    });
  }
});

// Fetch handler
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Skip non-GET and cross-origin requests (except fonts)
  if (event.request.method !== 'GET') return;
  if (
    url.origin !== self.location.origin &&
    !url.hostname.includes('fonts.googleapis.com') &&
    !url.hostname.includes('fonts.gstatic.com') &&
    !url.hostname.includes('raw.githubusercontent.com')
  ) return;

  // Navigation requests: network first, cache fallback, offline page
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return response;
        })
        .catch(() => {
          return caches.match(event.request).then((cached) => {
            return cached || caches.match(OFFLINE_URL);
          });
        })
    );
    return;
  }

  // Data JSON files: cache first (they rarely change)
  if (url.pathname.startsWith('/data/')) {
    event.respondWith(
      caches.open(DATA_CACHE).then((cache) => {
        return cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((response) => {
            if (response.ok) cache.put(event.request, response.clone());
            return response;
          });
        });
      })
    );
    return;
  }

  // Static assets (icons, fonts, images): cache first
  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/_next/static/') ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('raw.githubusercontent.com')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => cached);
      })
    );
    return;
  }

  // Next.js pages/API: network first, cache fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
