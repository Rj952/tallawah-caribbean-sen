/* Tallawah offline cache. Caches the app's own static files only; it never sees student records (those live encrypted in localStorage). */
var CACHE = "tallawah-v4";
var FILES = ["./", "index.html", "manifest.webmanifest", "assets/icon.svg", "assets/css/tallawah.css",
  "assets/js/data/needs.js", "assets/js/data/goals.js", "assets/js/data/guide.js", "assets/js/data/countries.js", "assets/js/data/research.js", "assets/js/engine.js", "assets/js/app.js",
  "assets/fonts/gloock-400.woff2", "assets/fonts/atkinson-400-normal.woff2", "assets/fonts/atkinson-700-normal.woff2", "assets/fonts/atkinson-400-italic.woff2"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
/* Network first (always the newest version online); cached copy when offline. */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
    return res;
  }).catch(function () { return caches.match(e.request).then(function (hit) { return hit || caches.match("index.html"); }); }));
});
