// Only immutable assets are cached. Analytics and navigation always use the network.
const STATIC_CACHE = "analytics-static-v2";
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(
    names.filter((name) => name.startsWith("analytics-") && name !== STATIC_CACHE)
      .map((name) => caches.delete(name))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin ||
    !url.pathname.startsWith("/_next/static/")) return;
  event.respondWith(caches.open(STATIC_CACHE).then(async (cache) => {
    const cached = await cache.match(event.request);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response.ok) {
      const keys = await cache.keys();
      if (keys.length >= 100) await cache.delete(keys[0]);
      await cache.put(event.request, response.clone());
    }
    return response;
  }));
});
