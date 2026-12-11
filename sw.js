const CACHE_NAME = 'sh-dash-pwa-v44941';

self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  const reqUrl = event.request.url || '';
  if (reqUrl.indexOf('script.google.com') !== -1 || reqUrl.indexOf('firebaseio.com') !== -1) {
    return;
  }
  event.respondWith(
    fetch(event.request, { cache: 'no-store' }).then(function (resp) {
      if (resp && resp.status === 200 && resp.type === 'basic') {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, clone).catch(function () {});
        });
      }
      return resp;
    }).catch(function () {
      return caches.match(event.request);
    })
  );
});
