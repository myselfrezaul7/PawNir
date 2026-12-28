const CACHE_NAME = "pawnir-shell-v2";
const OFFLINE_URL = "/offline";
const SHELL_URLS = ["/", OFFLINE_URL, "/pawnir-logo.webp", "/favicon-32x32.png"];
const STATIC_ASSET_PATTERN = /\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(SHELL_URLS.map((url) => cache.add(new Request(url, { cache: "reload" })))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

function offlineFallback() {
  return new Response("Offline. Call 16358 for emergencies.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        void cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  event.waitUntil(network.then(() => undefined));
  if (cached) return cached;

  const fresh = await network;
  if (fresh) return fresh;
  if (request.mode === "navigate") {
    return (await cache.match(OFFLINE_URL)) || offlineFallback();
  }
  return new Response("", { status: 504, statusText: "Offline" });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;

  const isShellRoute = url.pathname === "/" || url.pathname === OFFLINE_URL;
  const isStaticAsset =
    request.destination === "image" ||
    request.destination === "font" ||
    STATIC_ASSET_PATTERN.test(url.pathname);

  if (isShellRoute || isStaticAsset) {
    event.respondWith(staleWhileRevalidate(request, event));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(OFFLINE_URL)) || offlineFallback();
      }),
    );
  }
});
