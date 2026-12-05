const cachePrefix = "lock-in-shell-";
const cacheName = `${cachePrefix}v2`;
const home = "/";
const appAssets = [
  "/manifest.webmanifest",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
  "/images/lock-in-approves.webp",
  "/images/lock-in-disappointed.webp",
];

async function saveAppShell(response) {
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
    throw new Error("Could not download the LOCK IN app shell.");
  }

  // Discover the fingerprinted assets in this deployment's HTML.
  const html = await response.clone().text();
  const buildAssets = Array.from(html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g), ([, url]) => url);
  const assets = [...new Set([...appAssets, ...buildAssets])];
  const cache = await caches.open(cacheName);
  const missing = (await Promise.all(assets.map(async (url) => (await cache.match(url)) ? null : url))).filter(Boolean);
  await cache.addAll(missing.map((url) => new Request(url, { cache: "reload" })));

  // Publish the HTML only after its assets are available offline.
  await cache.put(home, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil(fetch(home, { cache: "reload" }).then(saveAppShell));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate" && url.pathname === home) {
    const online = fetch(request);
    if (!url.search) {
      event.waitUntil(online.then((response) => saveAppShell(response.clone())).catch(() => {}));
    }
    event.respondWith((async () => {
      const response = await online.catch(() => null);
      if (response && response.status < 500) return response;
      return (await caches.match(home, { cacheName })) ?? response ?? Response.error();
    })());
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || appAssets.includes(url.pathname)) {
    event.respondWith((async () => (
      (await caches.match(request.url, { cacheName })) ?? fetch(request)
    ))());
  }
});
