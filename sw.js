const SHELL_CACHE = 'ae-studio-shell-v27';
const RUNTIME_CACHE = 'ae-studio-runtime-v27';
const PDF_CACHE_PRESERVE = 'ae-exam-pdf-v1';
const MAX_RUNTIME_ENTRIES = 320;

const BASE = self.registration.scope;
const PRECACHE_URLS = [
  BASE,
  BASE + 'index.html',
  BASE + 'manifest.webmanifest',
  BASE + 'favicon.svg',
  BASE + 'mindmaps/overview-mindmap.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => undefined)),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE && k !== PDF_CACHE_PRESERVE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimCache(cacheName, maxItems) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxItems) {
    await Promise.all(keys.slice(0, keys.length - maxItems).map((k) => cache.delete(k)));
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(BASE + 'index.html', copy)).catch(() => undefined);
          return res;
        })
        .catch(() => caches.match(BASE + 'index.html').then((r) => r || caches.match(BASE))),
    );
    return;
  }

  const isCacheableAsset =
    /\.(?:js|css|woff2?|svg|png|json|pdf|webmanifest)$/i.test(url.pathname);
  if (!isCacheableAsset) return;

  const isMutableDataOrCircuit =
    /\.json$/i.test(url.pathname) || /\/circuits\/[^/]+\.svg$/i.test(url.pathname);

  if (isMutableDataOrCircuit) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        try {
          const res = await fetch(req, { cache: 'no-cache' });
          if (res && res.ok && res.status === 200) {
            cache.put(req, res.clone()).then(() => trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES));
          }
          return res;
        } catch {
          const exact = await cache.match(req);
          if (exact) return exact;
          return (await cache.match(url.origin + url.pathname)) || Response.error();
        }
      }),
    );
    return;
  }

  event.respondWith(
    caches.open(RUNTIME_CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      const netPromise = fetch(req)
        .then((res) => {
          if (res && res.ok && res.status === 200) {
            cache.put(req, res.clone()).then(() => trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES));
          }
          return res;
        })
        .catch(() => cached);
      return cached || netPromise;
    }),
  );
});
