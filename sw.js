"use strict";
/*
 * Offline support. Network first, so the live site always wins when online; the cache is the fallback.
 * On install, the page and every script it loads are cached so PracticeWorld opens without a connection.
 */
const CACHE = "practiceworld-offline-v1";
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch("index.html", { cache: "no-cache" });
    const html = await page.clone().text();
    await cache.put("index.html", page);
    const scripts = [...html.matchAll(/src="(src\/[^"]+\.js)"/g)].map(m => m[1]);
    await cache.addAll(["./", "style.css", "manifest.webmanifest", "src/icons/icon-192.png", ...scripts]);
  })());
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
    return response;
  }).catch(async () => (await caches.match(request, { ignoreSearch: true })) || (request.mode === "navigate" ? caches.match("index.html") : Response.error())));
});
