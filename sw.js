const SWG_CACHE = "swg-pwa-v2";
const SWG_SHELL = [
  "./",
  "./index.html",
  "./admin.html",
  "./swg-formula.css",
  "./swg-formula.js",
  "./manifest.json",
  "./admin-manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./admin-icon-192.png",
  "./admin-icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SWG_CACHE)
      .then((cache) => cache.addAll(SWG_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SWG_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Only handle same-origin static files; never cache Firebase or external APIs
  if (url.origin !== self.location.origin) return;

  const isHtml = req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  if (isHtml) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SWG_CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(SWG_CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
