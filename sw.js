/* Keeps a copy of the app on the phone so it opens without internet.
   It answers from that copy and fetches changes in the background: an update shows the next time the app is opened. */
const CACHE = "my-quran-app";
const FILES = ["./", "index.html", "manifest.webmanifest", "app.css", "app.js", "layout.js", "store.js", "import.js", "tajweed.js",
  "figtree.woff2", "nunito.woff2", "lora.woff2", "atkinson-400.woff2", "atkinson-700.woff2", "pdf.min.mjs", "pdf.worker.min.mjs", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "no-cache" }))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(u.href, { cache: "no-cache" }).then(async r => { if (r.ok && !r.redirected) await c.put(u.origin + u.pathname, r.clone()); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    return hit;
  })());
});
