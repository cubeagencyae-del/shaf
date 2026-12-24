/*
 * Works with no network. The app itself is stored whole when it is installed and always opens from there, at once.
 * A newer version is stored beside it and takes over the next time the app is opened from scratch.
 */
const VERSION = 'fd1fbe0c0424';
const FILES = ["./","assets/esm-B1C6Gi1W.js","assets/esm-BViCAAbE.js","assets/esm-BiHxKben.js","assets/esm-BsX5oWAI.js","assets/esm-DuxDuAKi.js","assets/index-CRhP6Tv-.css","assets/index-OYIQVr47.js","assets/web-C4rNQ6jU.js","assets/web-D-Rq_YUb.js","assets/web-TCqOXJ69.js","assets/web-hqTMd2jM.js","assets/web-tfWFiL4P.js","fonts/readex.woff2","d/index.bin","m/names.bin","d/similar.json","app.webmanifest","icons/icon-192.png"];
const APP = `shaf-app-${VERSION}`;
const DATA = 'shaf-mushaf-2';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((n) => n.startsWith('shaf-app-') && n !== APP).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return; // recitations are kept by the app itself
  if (url.pathname.endsWith('.ics')) return;
  if (request.mode === 'navigate') {
    e.respondWith(caches.match('./', { cacheName: APP }).then((hit) => hit || fetch(request)));
    return;
  }
  e.respondWith(
    caches.match(request, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(request).then((r) => {
          if (r.ok && /\/(m|d)\//.test(url.pathname)) {
            const copy = r.clone();
            e.waitUntil(caches.open(DATA).then((c) => c.put(request, copy)));
          }
          return r;
        }),
    ),
  );
});
