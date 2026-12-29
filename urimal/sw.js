// 인터넷이 있으면 항상 새 파일을 쓰고, 없을 때만 저장해 둔 파일을 쓴다.
// 같은 주소의 다른 앱과 캐시 저장소를 함께 쓰므로 이 앱의 캐시만 지운다.
const CACHE = 'urimal-app-v411';
const CACHE_PREFIX = 'urimal-app-v';
const CORE = ['./', './manifest.webmanifest', './ys-install.js', './ys-qr.js', './qr.svg', './icons/icon-192.png', './icons/favicon-32.png',
  ...['cover','views','heroes','props','pets','foes','soils'].map(k => './art/'+k+'.webp')];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
    }
    return response;
  }).catch(async () => await caches.match(request, { ignoreSearch: true })
    ?? (request.mode === 'navigate' ? await caches.match('./') : undefined)
    ?? Response.error()));
});
