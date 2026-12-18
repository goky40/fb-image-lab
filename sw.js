const PREFIX = `fb-image-lab:${self.registration.scope}:`;
const CACHE = PREFIX + '3.0.0';
const absolute = path => new URL(path, self.registration.scope).href;
const HOME = absolute('./');
const INDEX = absolute('./index.html');
const ASSETS = [HOME, INDEX, ...['manifest.json', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'apple-touch-icon.png'].map(absolute)];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(url => new Request(url, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  url.search = '';
  const key = url.href;
  if (request.method !== 'GET' || !ASSETS.includes(key)) return;
  if (request.mode === 'navigate' && (key === HOME || key === INDEX)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(key)));
  } else {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(key)).then(hit => hit || fetch(request)));
  }
});
