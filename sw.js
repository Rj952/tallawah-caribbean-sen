/* Retired. Tallawah is used online only and no longer keeps an offline copy.
   This worker removes any copy saved by an earlier version, then unregisters itself. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return /^tallawah-/.test(k); }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.registration.unregister(); }));
});
