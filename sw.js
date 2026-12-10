const APP_CACHE = "safety-cone-app-v1";
const TILE_CACHE = "safety-cone-tiles-v1";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "https://unpkg.com",
  "https://unpkg.com"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(APP_CACHE).then(cache => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  const url = event.request.url;

  // Cache-first strategy for Map Tiles (Esri Satellite & OpenTopoMap)
  if (url.includes("arcgisonline.com") || url.includes("opentopomap.org")) {
    event.respondWith(
      caches.open(TILE_CACHE).then(cache =>
        cache.match(event.request).then(cached => {
          if (cached) return cached;
          return fetch(event.request).then(networkRes => {
            if (networkRes && networkRes.status === 200) {
              cache.put(event.request, networkRes.clone());
            }
            return networkRes;
          }).catch(() => new Response("", { status: 404 }));
        })
      )
    );
    return;
  }

  // Cache-first with network fallback for app shell
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
